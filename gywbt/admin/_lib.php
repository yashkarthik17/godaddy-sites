<?php
// Shared by the portal's screens: storage, sign-in, form tokens, log. Nothing secret is in this folder: the repository is public.
if (!defined('GY_ADMIN')) { http_response_code(404); exit; }
require_once __DIR__ . '/../api/lib.php';

const IDLE = 1800;             // signed out after 30 minutes without a click
const WHOLE = 43200;           // and after 12 hours in any case
const DEVICE = 7776000;        // a browser that signed in before is known for 90 days
const PASS_MIN = 12;
const PASS_MAX = 72;           // bytes: password_hash() ignores the rest
const SETUP_LIFE = 86400;      // the setup file works for a day

function h($s) { return htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function cut($s, $n) { $s = preg_replace('/[^\x20-\x7E\x{A0}-\x{10FFFF}]+|[\x{202A}-\x{202E}\x{2066}-\x{2069}]/u', ' ', scrub($s)); return preg_match('/^.{0,' . $n . '}/us', $s, $m) && $m[0] !== $s ? $m[0] . "\u{2026}" : $s; }
function scrub($s) { $s = (string)$s; return preg_match('//u', $s) ? $s : (string)@iconv('UTF-8', 'UTF-8//IGNORE', $s); }
function str_post($k, $max = 200) { $v = $_POST[$k] ?? ''; return is_string($v) && strlen($v) <= $max ? $v : ''; }
function str_get($k) { $v = $_GET[$k] ?? ''; return is_string($v) && strlen($v) <= 80 ? $v : ''; }
function when($utc, $fmt = 'M j, Y, g:i a') {      // times are saved in UTC and shown in California time
  $t = is_int($utc) ? $utc : (preg_match('/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/', (string)$utc) ? strtotime("$utc UTC") : false);
  if ($t === false) return '';
  return (new DateTime("@$t"))->setTimezone(new DateTimeZone('America/Los_Angeles'))->format($fmt);
}

/* ---- files ---- */
function store($name) { return gy_dir() . '/' . $name; }
// A whole file is written beside the real one and then swapped in, so a crash leaves the old or the new, never half.
function put_file($path, $text) {
  $tmp = $path . '.' . bin2hex(random_bytes(6)) . '.tmp';
  $f = @fopen($tmp, 'xb');
  if (!$f) return false;
  $ok = fwrite($f, $text) === strlen($text) && fflush($f);
  if ($ok && function_exists('fsync')) @fsync($f);
  fclose($f);
  @chmod($tmp, 0600);
  if ($ok) for ($i = 0; $i < 20; $i++) { if (@rename($tmp, $path)) return true; usleep(20000); }   // Windows refuses while somebody reads
  @unlink($tmp);
  return false;
}
// Runs $fn while no other request can hold the same lock.
function locked($name, $fn) {
  $f = @fopen(store("admin-$name.lock"), 'c');
  if (!$f || !flock($f, LOCK_EX)) { stop(500, 'The data folder cannot be written to. Nothing was changed.'); }
  try { return $fn(); } finally { flock($f, LOCK_UN); fclose($f); }
}
function read_json($path) { $j = json_decode((string)@file_get_contents($path), true); return is_array($j) ? $j : []; }

/* ---- keys, account, log ---- */
function server_key() {
  static $k = null;
  if ($k === null) $k = (string)@file_get_contents(store('admin-key.txt'));
  if (strlen($k) !== 64) $k = locked('key', function () {
    $p = store('admin-key.txt'); $k = (string)@file_get_contents($p);
    if (strlen($k) === 64) return $k;
    $k = bin2hex(random_bytes(32));
    if (!put_file($p, $k)) stop(500, 'The data folder cannot be written to.');
    return $k;
  });
  return $k;
}
function mac($s) { return hash_hmac('sha256', $s, server_key()); }
function account() { $a = read_json(store('admin.json')); return isset($a['hash'], $a['epoch']) && is_string($a['hash']) ? $a : null; }

function place() {      // enough of the address to tell places apart, never all of it
  $ip = $_SERVER['REMOTE_ADDR'] ?? '';
  if (preg_match('/^(\d+\.\d+)\.\d+\.\d+$/', $ip, $m)) return $m[1] . '.x.x';
  $b = @inet_pton($ip);
  return $b === false || strlen($b) !== 16 ? '' : bin2hex(substr($b, 0, 2)) . ':' . bin2hex(substr($b, 2, 2)) . ':x';
}
function note($what) {
  $p = store('admin-log.txt');
  $f = @fopen($p, 'a');
  if (!$f) return;
  flock($f, LOCK_EX);
  fwrite($f, gmdate('Y-m-d H:i:s') . "\t" . place() . "\t" . preg_replace('/[\x00-\x1F\x7F]+/', ' ', $what) . "\n");
  fclose($f);
  @chmod($p, 0600);
}

/* ---- guessing limits ----
   Five tries in 15 minutes and 20 in a day from one place. Over 60 an hour from everywhere together, only browsers
   that have signed in before may still try, so a stranger cannot keep the owner out. The setup file always works:
   its tries are counted apart, and a new code starts a new count. */
function visitor() {
  $d = $_COOKIE['gydevice'] ?? '';
  if (is_string($d) && preg_match('/^[a-f0-9]{64}$/', $d)) {
    $k = hash('sha256', $d); $a = account();
    if ($a && isset($a['devices'][$k]) && $a['devices'][$k] > time()) return ['d:' . $k, true];
  }
  $ip = $_SERVER['REMOTE_ADDR'] ?? ''; $b = @inet_pton($ip);
  if ($b !== false && strlen($b) === 16) $ip = bin2hex(substr($b, 0, 8));      // one home usually has a whole /64
  return ['a:' . substr(mac("ip$ip"), 0, 24), false];
}
// Counts the try BEFORE the password is checked, so many tries at once cannot slip past. False: not allowed now.
function may_try($pot) {
  return locked('guard', function () use ($pot) {
    list($who, $known) = visitor();
    $now = time(); $p = store('admin-guard.json');
    $all = array_values(array_filter(read_json($p), function ($r) use ($now) { return is_array($r) && count($r) === 3 && $r[0] > $now - 86400; }));
    $near = $day = $hour = 0;
    foreach ($all as $r) if ($r[1] === $pot) {
      if ($r[0] > $now - 3600) $hour++;
      if ($r[2] !== $who) continue;
      $day++; if ($r[0] > $now - 900) $near++;
    }
    if ($near >= 5 || $day >= 20 || ($hour >= 60 && !$known)) return false;
    $all[] = [$now, $pot, $who];
    if (!put_file($p, json_encode($all))) stop(500, 'The data folder cannot be written to.');
    if ($near === 4 || $day === 19 || $hour === 59) note('Too many wrong tries: signing in is paused for a while' . ($hour === 59 ? ' for browsers that have not signed in before' : ' there'));
    return true;
  });
}
function forget_tries($pot) {
  locked('guard', function () use ($pot) {
    list($who) = visitor(); $p = store('admin-guard.json');
    put_file($p, json_encode(array_values(array_filter(read_json($p), function ($r) use ($who, $pot) { return is_array($r) && !($r[1] === $pot && $r[2] === $who); }))));
  });
}

/* ---- the one-time setup file ---- */
function setup_code() {      // '' when there is none, or it is too short or older than a day
  $p = store('admin-setup.txt');
  clearstatcache();
  if (!is_file($p) || filesize($p) > 500 || filemtime($p) < time() - SETUP_LIFE) return '';
  $c = trim(preg_replace('/^\xEF\xBB\xBF/', '', (string)@file_get_contents($p)));
  return strlen($c) >= PASS_MIN ? $c : '';
}
function setup_problem() {
  $p = store('admin-setup.txt');
  if (!is_file($p)) return '';
  if (filemtime($p) < time() - SETUP_LIFE) return 'admin-setup.txt is more than a day old, so it no longer works. Delete it and make a new one.';
  return setup_code() === '' ? 'The code in admin-setup.txt is too short. It needs 12 characters or more.' : '';
}
function password_problem($a, $b) {
  if ($a !== $b) return 'The two passwords are not the same.';
  if (!preg_match('/^.{' . PASS_MIN . ',}$/us', $a)) return 'The password needs 12 characters or more.';
  if (strlen($a) > PASS_MAX || strpos($a, "\0") !== false) return 'That password is too long. 72 plain characters is the most.';
  if (count(array_unique(str_split($a))) < 5) return 'That password is too easy to guess. Three or four unrelated words work well.';
  return '';
}

/* ---- requests ---- */
function is_local() { return preg_match('/^(localhost|127\.0\.0\.1)(:\d+)?$/', $_SERVER['HTTP_HOST'] ?? '') && in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true); }
function is_https() { return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https'; }
function security_headers() {
  header_remove('X-Powered-By');
  header("Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
  header('X-Frame-Options: DENY');
  header('X-Content-Type-Options: nosniff');
  header('Cache-Control: no-store, private');
  header('X-Robots-Tag: noindex, nofollow');
  header('Referrer-Policy: same-origin');
  header('Cross-Origin-Opener-Policy: same-origin');
}
function cookie($name, $value, $life) {
  setcookie($name, $value, ['expires' => $life ? time() + $life : 0, 'path' => '/admin/', 'secure' => !is_local() || is_https(), 'httponly' => true, 'samesite' => 'Strict']);
}
function go($to) { header('Location: ./' . $to, true, 303); exit; }
function same_site() {
  $o = $_SERVER['HTTP_ORIGIN'] ?? '';
  return $o === '' || parse_url($o, PHP_URL_HOST) === explode(':', $_SERVER['HTTP_HOST'] ?? '')[0];
}

/* ---- session ---- */
function session_begin() {
  $dir = store('admin-sessions');
  if (!is_dir($dir)) @mkdir($dir, 0700, true);
  foreach (['save_path' => $dir, 'save_handler' => 'files', 'use_strict_mode' => '1', 'use_only_cookies' => '1', 'use_trans_sid' => '0', 'gc_maxlifetime' => (string)WHOLE,
            'gc_probability' => '1', 'gc_divisor' => '20', 'cache_limiter' => ''] as $k => $v) @ini_set("session.$k", $v);
  session_name('gyadmin');
  session_set_cookie_params(['lifetime' => 0, 'path' => '/admin/', 'secure' => !is_local() || is_https(), 'httponly' => true, 'samesite' => 'Strict']);
  if (!@session_start()) stop(500, 'The data folder cannot be written to.');
}
function signed_in() {
  if (empty($_COOKIE['gyadmin'])) return false;      // no session file is made for strangers
  session_begin();
  $a = account(); $now = time(); $s = $_SESSION;
  if ($a && isset($s['epoch'], $s['start'], $s['seen'], $s['token']) && $s['epoch'] === $a['epoch'] && $s['start'] > $now - WHOLE && $s['seen'] > $now - IDLE) {
    $_SESSION['seen'] = $now;
    return true;
  }
  sign_out();
  return false;
}
function sign_out() {
  $_SESSION = [];
  if (session_status() === PHP_SESSION_ACTIVE) session_destroy();
  cookie('gyadmin', '', -86400);
}
function sign_in($epoch) {
  if (session_status() !== PHP_SESSION_ACTIVE) session_begin();
  session_regenerate_id(true);
  $_SESSION = ['epoch' => $epoch, 'start' => time(), 'seen' => time(), 'token' => bin2hex(random_bytes(32))];
}
function remember_device() {
  $d = bin2hex(random_bytes(32));
  locked('account', function () use ($d) {
    $a = account(); if (!$a) return;
    $list = array_filter($a['devices'] ?? [], function ($t) { return $t > time(); });
    $list[hash('sha256', $d)] = time() + DEVICE;
    $a['devices'] = array_slice($list, -10, null, true);
    put_file(store('admin.json'), json_encode($a));
  });
  cookie('gydevice', $d, DEVICE);
}
// Every new password raises the epoch, which ends all sessions, and forgets the known browsers.
function save_password($hash) {
  $epoch = bin2hex(random_bytes(12));
  return put_file(store('admin.json'), json_encode(['hash' => $hash, 'epoch' => $epoch, 'changed' => gmdate('Y-m-d H:i:s'), 'devices' => new stdClass()])) ? $epoch : false;
}

// Form tokens. Before sign-in there is no session, so the token is tied to a cookie instead.
function door_token() {
  $c = $_COOKIE['gydoor'] ?? '';
  if (!is_string($c) || !preg_match('/^[a-f0-9]{32}$/', $c)) { $c = bin2hex(random_bytes(16)); cookie('gydoor', $c, 0); $_COOKIE['gydoor'] = $c; }
  return mac("door$c");
}
function token_ok($in) {
  $t = str_post('token');
  if ($in) $want = $_SESSION['token'];
  else { $c = $_COOKIE['gydoor'] ?? ''; $want = is_string($c) && preg_match('/^[a-f0-9]{32}$/', $c) ? mac("door$c") : ''; }
  return $want !== '' && same_site() && hash_equals($want, $t);
}
function token_field($in = true) { return '<input type="hidden" name="token" value="' . h($in ? $_SESSION['token'] : door_token()) . '" />'; }

function flash($text, $bad = false) { $_SESSION['flash'][] = [$text, $bad]; }
// Opens a small form whose only job is one button or a few hidden values.
function form($do, $hidden = [], $class = '') {
  $s = '<form method="post" action="./"' . ($class ? ' class="' . h($class) . '"' : '') . '>' . token_field() . '<input type="hidden" name="do" value="' . h($do) . '" />';
  foreach ($hidden as $k => $v) $s .= '<input type="hidden" name="' . h($k) . '" value="' . h($v) . '" />';
  return $s;
}

/* ---- the page around every screen ---- */
function ver($f) { return h($f . '?v=' . substr(md5_file(__DIR__ . "/$f"), 0, 8)); }
function top($title, $at = '') {
  $in = $at !== '';
  echo '<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="robots" content="noindex, nofollow" />',
    '<title>', h($title), ' | GYWBT portal</title><link rel="icon" type="image/png" href="../assets/favicon.png" /><link rel="stylesheet" href="../fonts.css?v=1" /><link rel="stylesheet" href="', ver('admin.css'), '" />',
    '<script src="', ver('admin.js'), '" defer></script></head><body class="', $in ? 'in' : 'out', '">';
  if ($in) {
    echo '<a class="skip" href="#main">Skip to the page</a><header class="side"><a class="brand" href="./">Glad You Were Born Today<span>Website portal</span></a><nav aria-label="Portal">';
    foreach (['overview' => 'Overview', 'people' => 'People', 'pages' => 'Pages', 'settings' => 'Settings'] as $k => $l)
      echo '<a href="./?p=', $k, '"', $k === $at ? ' aria-current="page"' : '', '>', $l, '</a>';
    echo '</nav><div class="side__end"><a href="../" target="_blank" rel="noopener">Open the website</a>', form('signout'), '<button class="quiet">Sign out</button></form></div></header>';
  }
  echo '<main id="main" tabindex="-1">';
  if ($in && !empty($_SESSION['flash'])) {
    foreach ($_SESSION['flash'] as $f) echo '<p class="say', $f[1] ? ' say--bad" role="alert"' : '" role="status"', '>', h($f[0]), '</p>';
    unset($_SESSION['flash']);
  }
}
function bottom() { echo '</main></body></html>'; }
function stop($code, $text) {
  while (ob_get_level()) ob_end_clean();
  http_response_code($code);
  echo '<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>GYWBT portal</title><link rel="stylesheet" href="../fonts.css?v=1" /><link rel="stylesheet" href="admin.css" /></head><body class="out"><main><h1>That did not work</h1><p>', h($text), '</p><p><a href="./">Back to the portal</a></p></main></body></html>';
  exit;
}

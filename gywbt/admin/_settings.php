<?php
// Alerts, password, store status, health check, log.
if (!defined('GY_ADMIN')) { http_response_code(404); exit; }

function settings_post($do) {
  if ($do === 'notify') {
    $to = trim(str_post('to')); $p = store('notify.txt');
    if ($to !== '' && !filter_var($to, FILTER_VALIDATE_EMAIL)) { flash('That is not an email address. Nothing was changed.', true); go('?p=settings'); }
    if (!put_file($p, $to)) stop(500, 'The address could not be saved.');
    note($to === '' ? 'Turned alert emails off' : 'Changed the address for alert emails');
    flash($to === '' ? 'Alert emails are off.' : 'Alerts now go to ' . $to . '.');
  }
  if ($do === 'password') {
    $a = account(); $new = str_post('new', 400);
    if ($bad = password_problem($new, str_post('again', 400))) { flash($bad . ' Your password was not changed.', true); go('?p=settings#password'); }
    if (!may_try('login') || !password_verify(str_post('old', 400), $a['hash'])) { usleep(400000); flash('That did not work. Check your current password, or wait 15 minutes if you have tried several times.', true); go('?p=settings#password'); }
    $hash = password_hash($new, PASSWORD_DEFAULT);
    $epoch = locked('account', function () use ($hash) { return save_password($hash); });
    if (!$epoch) stop(500, 'The password could not be saved. The old one still works.');
    forget_tries('login'); sign_in($epoch); remember_device();
    note('Changed the password'); flash('Your password is changed. Every other browser was signed out.');
  }
  go('?p=settings');
}

function store_status() {      // the same conditions as stripe_key() in api/checkout.php; the key itself is never shown
  $k = trim((string)@file_get_contents(store('stripe-secret.txt'))); $good = (bool)preg_match('/^(sk|rk)_[A-Za-z0-9_]+$/', $k);
  $c = read_json(__DIR__ . '/../api/catalog.json'); $on = 0; $soon = 0;
  foreach (is_array($c['products'] ?? null) ? $c['products'] : [] as $p) { if (($p['status'] ?? '') === 'on') $on++; if (($p['status'] ?? '') === 'soon') $soon++; }
  $test = strpos($k, '_test_') === 2;
  return [
    ['Stripe key', $good, $good ? ($test ? 'Saved. It is a TEST key: no real money moves.' : 'Saved. It is a live key.') : ($k === '' ? 'Missing: stripe-secret.txt in the data folder.' : 'The file is there, but its content is not a Stripe secret key.')],
    ['Shipping prices', !empty($c['shipping_rates']), empty($c['shipping_rates']) ? 'Missing: "shipping_rates" in api/catalog.json. Your developer adds the ids from Stripe.' : 'Set.'],
    ['Sales tax', !empty($c['automatic_tax']), empty($c['automatic_tax']) ? 'Missing: "automatic_tax" in api/catalog.json. It is switched on once Stripe Tax is set up with your California registration.' : 'Stripe adds it.'],
    ['Products for sale', $on > 0, "$on can be bought, $soon can only be reserved."],
    ['Payment connection', function_exists('curl_init'), function_exists('curl_init') ? 'The curl extension is on.' : 'The PHP curl extension is off. Turn it on in cPanel, Select PHP Version, Extensions.'],
    ['Opening switch', is_file(store('store-open.txt')), is_file(store('store-open.txt')) ? 'store-open.txt is in the data folder. Delete it to close the store.' : 'store-open.txt is not in the data folder. Creating it, as the last step, opens the store.'],
  ];
}
function health() {
  $d = gy_dir(); $real = realpath($d); $web = realpath($_SERVER['DOCUMENT_ROOT']);
  $sep = DIRECTORY_SEPARATOR; $out = $real && $web && strpos($real . $sep, $web . $sep) !== 0;
  $try = $d . '/admin-check.tmp'; $w = put_file($try, 'ok') && file_get_contents($try) === 'ok'; @unlink($try);
  $all = people(); $bad = count(array_filter($all, function ($e) { return $e['kind'] === 'other'; }));
  $old = count(array_filter($all, function ($e) { return $e['kind'] !== 'other' && $e['utc'] < gmdate('Y-m-d H:i:s', strtotime('-24 months')); }));
  $size = 0; $n = 0;
  if ($real) foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($real, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::LEAVES_ONLY, RecursiveIteratorIterator::CATCH_GET_CHILD) as $f) { $size += (int)@$f->getSize(); $n++; }
  $r = [
    ['Data folder can be written to', $w, $w ? 'Yes.' : 'No. Sign-ups and counts are being lost. In cPanel, File Manager, set the permissions of gywbt-data to 700.'],
    ['Data folder is outside the website', $out, $out ? 'Yes, so nobody can download it.' : 'No. Ask your developer to fix this now: customers\' emails could be downloaded.'],
    ['PHP version', PHP_VERSION_ID >= 70400, PHP_VERSION . (PHP_VERSION_ID >= 80000 ? '.' : '. It works, but it no longer gets security fixes. Choose 8.2 or newer in cPanel.')],
    ['curl extension', function_exists('curl_init'), function_exists('curl_init') ? 'On.' : 'Off. The store needs it.'],
    ['Sign-up file', !$bad, count($all) . ' entries' . ($bad ? ", $bad of them damaged. See People, Damaged rows." : ', all readable.')],
    ['Entries older than 24 months', !$old, $old ? "$old. The privacy page promises these are deleted: that happens by itself the next time somebody sends a form." : 'None.'],
    ['Disk use', $size < 200 * 1048576, ($size < 1048576 ? max(1, (int)round($size / 1024)) . ' KB' : round($size / 1048576, 1) . ' MB') . ' in ' . num($n) . ' files.'],
  ];
  if (is_file(store('admin-setup.txt'))) $r[] = ['Setup file', false, 'admin-setup.txt is still in the data folder. Delete it unless you are about to choose a new password.'];
  return $r;
}
function checks($rows, $good = 'OK', $bad = 'Look at this') {
  echo '<ul class="checks">';
  foreach ($rows as $r) echo '<li><span class="tag', $r[1] ? '' : ' tag--gold', '">', $r[1] ? $good : $bad, '</span><div><b>', h($r[0]), '</b><br />', h($r[2]), '</div></li>';
  echo '</ul>';
}

function settings_screen() {
  $a = account();
  top('Settings', 'settings');
  echo '<h1>Settings</h1><section class="card"><h2>Alert emails</h2><p>Crash requests and messages are also emailed to this address. Other sign-ups only appear under People.</p>', form('notify', [], 'stack'),
    '<label for="to">Send alerts to</label><input id="to" name="to" type="email" maxlength="200" autocomplete="email" value="', h(trim((string)@file_get_contents(store('notify.txt')))), '" /><p class="hint">Leave it empty to turn alerts off. They come from noreply@gywbt.com, so check your spam folder the first time.</p><button class="btn">Save the address</button></form></section>';
  $st = store_status(); $open = !in_array(false, array_column($st, 1), true); $k = array_column($st, 1, 0);
  $really = $k['Stripe key'] && $k['Shipping prices'] && $k['Sales tax'] && $k['Payment connection'] && $k['Opening switch'];
  echo '<section class="card"><h2>Store status</h2><p><b>', $really ? ($open ? 'The store is open: people can pay.' : 'The store is open, but nothing can be bought yet.') : 'The store is closed: people can reserve a cart, and nobody is charged.', '</b> This is shown for information and cannot be changed here.</p>'; checks($st, 'Ready', 'Missing');
  echo '</section><section class="card"><h2>Health check</h2>'; checks(health());
  echo '</section><section class="card" id="password"><h2>Change your password</h2><p>Last changed ', h(when($a['changed'] ?? '', 'M j, Y') ?: 'at an unknown date'), '. A new password signs out every other browser.</p>', form('password', [], 'stack'),
    '<input class="hide" type="text" name="user" value="GYWBT portal" autocomplete="username" tabindex="-1" aria-hidden="true" readonly /><label for="old">Current password</label><input id="old" name="old" type="password" autocomplete="current-password" required /><label for="new">New password, 12 characters or more</label><input id="new" name="new" type="password" autocomplete="new-password" minlength="12" maxlength="72" required /><label for="again">New password again</label><input id="again" name="again" type="password" autocomplete="new-password" minlength="12" maxlength="72" required /><button class="btn">Change the password</button></form></section>';
  $log = array_reverse(array_filter(explode("\n", tail(store('admin-log.txt'), 40000))));
  echo '<section class="card"><h2>What happened in this portal</h2><p>Sign-ins and changes, newest first, in California time. Only the first part of each internet address is kept.</p><table class="days"><thead><tr><th>When</th><th>What</th><th>From</th></tr></thead><tbody>';
  foreach (array_slice($log, 0, 100) as $l) { $l = explode("\t", $l, 3); if (count($l) === 3 && when($l[0]) !== '') echo '<tr><td>', h(when($l[0])), '</td><td>', h($l[2]), '</td><td>', h($l[1]), '</td></tr>'; }
  echo '</tbody></table></section>';
  bottom();
}
function tail($p, $n) { $f = @fopen($p, 'rb'); if (!$f) return ''; $s = fstat($f)['size']; fseek($f, max(0, $s - $n)); $t = stream_get_contents($f); fclose($f); return scrub($t); }

<?php
// Overview: adds up the site's own daily totals (events-YYYY-MM.json, days in UTC).
if (!defined('GY_ADMIN')) { http_response_code(404); exit; }

const CREW = ['Garnet', 'Amethyst', 'Aquamarine', 'Diamond', 'Emerald', 'Alexandrite', 'Ruby', 'Peridot', 'Sapphire', 'Opal', 'Topaz', 'Turquoise', 'Starry'];
const METRICS = [      // key => [name, explanation, events]
  'visits' => ['Page visits', 'Each time any page was opened. One person can open many pages.', ['view']],
  'opens' => ['Envelope opens', 'Taps on the envelope on the front page.', ['envelope_open']],
  'plays' => ['Song plays', 'Times our song was started, on any page or the radio.', ['song_play']],
  'sends' => ['Songs sent', 'Taps on share, copy link, text or email. We cannot see whether it was really sent.', ['send_share', 'send_copy', 'send_sms', 'send_email']],
  'signups' => ['Sign-ups', 'Emails left for the song, the store or the plush, reserved carts included.', ['signup_store', 'signup_song', 'signup_plush']],
  'crash' => ['Crash requests', 'Party requests that were sent.', ['signup_booking']],
];
function day($back) { return gmdate('Y-m-d', strtotime(gmdate('Y-m-d') . " -$back days UTC")); }

// Calls $fn(day, event, page, item, count) for every total between two days.
function events($from, $to, $fn) {
  for ($m = strtotime(substr($from, 0, 7) . '-01 UTC'); gmdate('Y-m', $m) <= substr($to, 0, 7); $m = strtotime('+1 month', $m)) {
    $f = @fopen(store('events-' . gmdate('Y-m', $m) . '.json'), 'rb');
    if (!$f) continue;
    flock($f, LOCK_SH); $all = json_decode(stream_get_contents($f), true); fclose($f);
    if (!is_array($all)) continue;
    foreach ($all as $k => $n) {
      $k = explode('|', (string)$k);
      if (count($k) === 4 && is_int($n) && $n > 0 && $k[0] >= $from && $k[0] <= $to && preg_match('/^\d{4}-\d\d-\d\d$/', $k[0])) $fn($k[0], $k[1], scrub($k[2]), scrub($k[3]), min($n, 1000000000));
    }
  }
}
function first_day() {
  $first = '';
  foreach (glob(gy_dir() . '/events-????-??.json') ?: [] as $p) {
    foreach (read_json($p) as $k => $n) { $d = substr((string)$k, 0, 10); if (preg_match('/^\d{4}-\d\d-\d\d$/', $d) && ($first === '' || $d < $first)) $first = $d; }
    if ($first !== '') break;
  }
  return $first;
}
function num($n) { return number_format($n); }
function bar($n, $max) { return '<svg class="hbar" width="100%" height="12" aria-hidden="true">' . ($n ? '<rect x="-4" width="' . max(1.5, round($n / max(1, $max) * 100, 2)) . '%" height="12" rx="4" />' : '') . '</svg>'; }
// A table whose first number column is drawn as a bar too. Rows: [name, small text, number, more numbers...]
function bars($head, $rows, $empty) {
  if (!$rows) { echo '<p class="none">', h($empty), '</p>'; return; }
  $max = max(array_column($rows, 2));
  echo '<table class="bars"><thead><tr>'; foreach ($head as $i => $c) echo '<th', $i ? ' class="n"' : '', '>', h($c), '</th>'; echo '</tr></thead><tbody>';
  foreach ($rows as $r) {
    echo '<tr><td>', h($r[0]), $r[1] !== '' ? ' <small>' . h($r[1]) . '</small>' : '', bar($r[2], $max), '</td>';
    foreach (array_slice($r, 2) as $n) echo '<td class="n">', $n === null ? '' : (is_int($n) ? num($n) : h($n)), '</td>';
    echo '</tr>';
  }
  echo '</tbody></table>';
}
function page_name($p) {
  static $n = ['/' => 'Front page', '/index.html' => 'Front page', '/song.html' => 'The song', '/story.html' => 'Kids\' story', '/adult/' => 'Grown-ups\' story', '/adult/index.html' => 'Grown-ups\' story', '/crashers.html' => 'The Crashers', '/adult/crew.html' => 'The crew', '/adult/about.html' => 'What We Do',
    '/world.html' => 'The World', '/store.html' => 'The store', '/product.html' => 'Product page', '/cart.html' => 'Cart', '/hire.html' => 'Request a crash', '/radio.html' => 'Birthday Carols radio', '/cards.html' => 'Card Studio', '/games.html' => 'Games', '/series.html' => 'The series', '/mission.html' => 'Our mission',
    '/contact.html' => 'Contact', '/privacy.html' => 'Privacy', '/terms.html' => 'Terms', '/other' => 'Unknown address'];
  return $n[$p] ?? trim(ucfirst(str_replace(['/', '.html', '-'], [' ', '', ' '], $p)));
}
function delta($now, $was, $full) {
  if (!$full) return '<span class="delta">No full earlier period yet</span>';
  if (!$was) return '<span class="delta">0 in the period before</span>';
  $p = (int)round(($now - $was) / $was * 100);
  return '<span class="delta">' . ($p > 0 ? "Up $p%" : ($p < 0 ? 'Down ' . -$p . '%' : 'Same')) . ', from ' . num($was) . '</span>';
}
function nice_top($m) { if ($m <= 4) return 4; $e = pow(10, floor(log10($m))); foreach ([1, 2, 4, 5, 8, 10] as $s) if ($s * $e >= $m) return (int)($s * $e); return (int)(10 * $e); }

function chart($name, $days) {      // one line, drawn on the server; admin.js adds the pointer read-out
  $v = array_values($days); $keys = array_keys($days); $n = count($v); $top = nice_top(max($v)); $pts = [];
  foreach ($v as $i => $y) $pts[] = round($n > 1 ? $i / ($n - 1) * 1000 : 0, 2) . ',' . round(200 - $y / $top * 200, 2);
  $d = function ($k) { return gmdate('M j', strtotime("$k UTC")); };
  $hi = array_keys($v, max($v))[0];
  $alt = "$name for each day from {$d($keys[0])} to {$d($keys[$n - 1])}. " . (max($v) ? "The highest day was {$d($keys[$hi])} with " . num($v[$hi]) . '.' : 'Every day was 0.') . ' All numbers are in the table below.';
  echo '<div class="chart"><div class="chart__y" aria-hidden="true"><span>', num($top), '</span><span>', num($top / 2), '</span><span>0</span></div><div class="chart__plot"><svg viewBox="0 0 1000 200" preserveAspectRatio="none" role="img" aria-label="', h($alt), '"><g class="grid"><line x1="0" x2="1000" y1="0" y2="0" /><line x1="0" x2="1000" y1="100" y2="100" /><line x1="0" x2="1000" y1="200" y2="200" /></g>',
    '<path class="area" d="M0,200 L', implode(' L', $pts), ' L1000,200 Z" /><path class="line" d="M', implode(' L', $pts), '" /></svg></div><div class="chart__x" aria-hidden="true"><span>', $d($keys[0]), '</span><span>', $d($keys[(int)(($n - 1) / 2)]), '</span><span>', $d($keys[$n - 1]), '</span></div></div>',
    '<details class="help"><summary>Every day as a table</summary><table class="days" data-top="', $top, '"><thead><tr><th>Day</th><th class="n">', h($name), '</th></tr></thead><tbody>';
  foreach ($days as $k => $y) echo '<tr><td>', $d($k), '</td><td class="n">', num($y), '</td></tr>';
  echo '</tbody></table></details>';
}

function overview_screen() {
  $days = in_array(str_get('days'), ['7', '30', '90'], true) ? (int)str_get('days') : 30;
  $m = isset(METRICS[str_get('m')]) ? str_get('m') : 'visits';
  $from = day($days - 1); $to = day(0); $before = day($days * 2 - 1); $first = first_day();
  $now = $was = array_fill_keys(array_keys(METRICS), 0); $by = $front = []; $sent = 0; $item = []; $pages = []; $line = [];
  for ($i = $days - 1; $i >= 0; $i--) $line[day($i)] = 0;
  $of = []; foreach (METRICS as $k => $x) foreach ($x[2] as $e) $of[$e] = $k;
  events($before, $to, function ($d, $e, $p, $i, $n) use ($from, $of, $m, &$now, &$was, &$by, &$front, &$item, &$pages, &$line) {
    $k = $of[$e] ?? '';
    if ($d < $from) { if ($k) $was[$k] += $n; return; }
    if ($k) { $now[$k] += $n; if ($k === $m) $line[$d] += $n; }
    $by[$e] = ($by[$e] ?? 0) + $n;
    if ($e === 'view') { $q = $p === '/index.html' ? '/' : ($p === '/adult/index.html' ? '/adult/' : $p); $pages[$q] = ($pages[$q] ?? 0) + $n; }
    $s = strpos($e, 'send_') === 0 && $e !== 'send_open' ? 'send' : $e;
    if ($i !== '') $item[$s][$i] = ($item[$s][$i] ?? 0) + $n;
  });
  $full = $first !== '' && $first <= $before; $got = function ($e) use ($by) { return $by[$e] ?? 0; };
  top('Overview', 'overview');
  echo '<h1>Overview</h1><nav class="tabs" aria-label="Period">';
  foreach ([7, 30, 90] as $x) echo "<a href=\"./?days=$x&amp;m=$m\"", $x === $days ? ' aria-current="true"' : '', ">Last $x days</a>";
  echo '</nav><p class="hint">The site counts events, not people: somebody who plays the song twice counts twice. No names, cookies or addresses are kept with these numbers. ',
    $first === '' ? '' : 'Counting began on ' . h(gmdate('M j, Y', strtotime("$first UTC"))) . '. Days change at midnight UTC, which is late afternoon in California, so today is not finished yet.', '</p>';
  if ($first === '') echo '<div class="empty"><p><b>Nothing has been counted yet.</b></p><p>The numbers start by themselves with the first visit to the new website. If the site is live and this stays empty for a day, look at Settings, Health check.</p></div>';
  echo '<div class="tiles">';
  foreach (METRICS as $k => $x) echo "<a href=\"./?days=$days&amp;m=$k\"", $k === $m ? ' aria-current="true"' : '', '><span class="tile__l">', $x[0], '</span><b>', num($now[$k]), '</b>', delta($now[$k], $was[$k], $full), '</a>';
  echo '</div><section class="card"><h2>', METRICS[$m][0], ' by day</h2><p>', METRICS[$m][1], '</p>'; chart(METRICS[$m][0], $line); echo '</section>';

  $f0 = $pages['/'] ?? 0; $goal = $now['sends'] + $now['signups'] + $now['crash']; $story = $got('story_end') + $got('story_skip');
  $per = function ($n) use ($f0) { return $f0 ? num((int)round($n / $f0 * 100)) : ''; };
  echo '<section class="card"><h2>From the front page to a yes</h2><p>The steps we hope a visitor takes. The last column says how often a step happened for every 100 visits to the front page. People can start in the middle, so a later step can be larger than the one before.</p>';
  bars(['Step', 'Times', 'Per 100'], $f0 + $goal + $story + $now['plays'] + $now['opens'] ? [
    ['Visit the front page', '', $f0, $per($f0)], ['Open the envelope', '', $got('envelope_open'), $per($got('envelope_open'))], ['Pick a story', '', $got('story_pick'), $per($got('story_pick'))],
    ['Finish or skip the story', num($got('story_end')) . ' finished, ' . num($got('story_skip')) . ' skipped', $story, $per($story)], ['Play the song', '', $now['plays'], $per($now['plays'])],
    ['Send it, sign up or request a crash', num($now['sends']) . ' sent, ' . num($now['signups']) . ' signed up, ' . num($now['crash']) . ' requested', $goal, $per($goal)]] : [], 'No steps have been counted in this period.');
  if ($got('skip_to_song')) echo '<p>', num($got('skip_to_song')), ' times somebody went straight to the song from the front page.</p>';
  echo '</section><div class="pair"><section class="card"><h2>Which story gets picked</h2>';
  $rows = [];
  foreach (['kids' => 'Kids', 'grown-ups' => 'Grown-ups'] as $k => $l) { $r = [$item['story_pick'][$k] ?? 0, $item['story_end'][$k] ?? 0, $item['story_skip'][$k] ?? 0]; if (array_sum($r)) $rows[] = [$l, '', $r[0], $r[1], $r[2]]; }
  bars(['Story', 'Picked', 'Finished', 'Skipped'], $rows, 'Nobody has picked a story in this period.');
  echo '</section><section class="card"><h2>Top pages</h2>';
  arsort($pages); $rows = []; foreach (array_slice($pages, 0, 10, true) as $p => $n) $rows[] = [cut(page_name((string)$p), 40), cut((string)$p, 60), $n];
  bars(['Page', 'Visits'], $rows, 'No pages have been opened in this period.');
  echo '</section></div><section class="card"><h2>Most wanted in the store</h2><p>"Asked" and "Reserved" are read from the entries under People, so deleted ones are not in here. "Added" counts taps on Add to cart.</p>';
  $cat = read_json(__DIR__ . '/../api/catalog.json'); $want = [];
  foreach (is_array($cat['products'] ?? null) ? $cat['products'] : [] as $p) if (is_string($p['name']['en'] ?? null)) $want[$p['name']['en']] = [0, 0, 0];
  $start = $from . ' 00:00:00';
  foreach (people() as $e) {
    if ($e['utc'] < $start) continue;
    if ($e['kind'] === 'signup' && isset($want[$e['item']])) $want[$e['item']][0]++;
    if ($e['kind'] === 'cart') foreach ($want as $name => $x) if (strpos($e['message'], ' x ' . $name) !== false) $want[$name][1]++;
  }
  foreach ($item['cart_add'] ?? [] as $i => $n) if (isset($want[$i])) $want[$i][2] += $n;
  $rows = []; foreach ($want as $name => $x) if (array_sum($x)) $rows[] = [$name, '', array_sum($x), $x[0], $x[1], $x[2]];
  usort($rows, function ($a, $b) { return $b[2] - $a[2]; });
  bars(['Product', 'Total', 'Asked', 'Reserved', 'Added'], $rows, 'No product has been asked for in this period.');
  if ($got('cart_add') + $got('checkout_start')) echo '<p>', num($got('cart_add')), ' times something was put in a cart, and ', num($got('checkout_start')), ' times somebody went on to pay. The portal does not see payments: look in Stripe for those.</p>';
  echo '</section><section class="card"><h2>Most wanted Crashers</h2><p>Picked in "Which Crasher is yours?", sent with the song, or put on a card.</p>';
  $rows = []; $rest = [0, 0, 0];
  foreach (['month_pick', 'send', 'card_download'] as $c => $e) foreach ($item[$e] ?? [] as $i => $n) { $i = (string)$i; if (!in_array($i, CREW, true)) { $rest[$c] += $e === 'send' ? 0 : $n; continue; } $rows[$i] = $rows[$i] ?? [0, 0, 0]; $rows[$i][$c] += $n; }
  if (array_sum($rest)) $rows['Other'] = $rest;
  $out = []; foreach ($rows as $k => $x) $out[] = [$k, '', array_sum($x), $x[0], $x[1], $x[2]];
  usort($out, function ($a, $b) { return $b[2] - $a[2]; });
  bars(['Crasher', 'Total', 'Picked', 'Sent', 'Cards'], $out, 'Nobody has picked a Crasher in this period.');
  echo '</section><section class="card"><h2>Google Analytics</h2><p>Google\'s own reports open in a separate window, and none of their numbers are shown here. They will be lower than the ones above: Google only runs on the grown-ups\' pages, and only for people who said yes.</p><p><a class="btn btn--line" href="https://analytics.google.com/" target="_blank" rel="noopener noreferrer">Open Google Analytics</a></p></section>';
  bottom();
}

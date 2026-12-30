<?php
// Email sign-ups, crash requests and contact messages -> ~/gywbt-data/signups.csv
require __DIR__ . '/lib.php';
gy_guard();
if (!empty($_POST['website'])) gy_out(true);               // hidden field: only bots fill it in
$email = trim((string)($_POST['email'] ?? ''));
$list = (string)($_POST['list'] ?? '');
if (strlen($email) > 200 || !filter_var($email, FILTER_VALIDATE_EMAIL)) gy_out(false, 422);
if (!in_array($list, ['store', 'song', 'plush', 'booking', 'contact'], true)) gy_out(false, 422);
if (($_POST['adult'] ?? '') !== '1') gy_out(false, 422);
$dir = gy_dir();

// At most 10 sends an hour from one address. Only a hash is kept, and it is dropped after the hour.
$rf = fopen("$dir/rate.json", 'c+');
if (!$rf || !flock($rf, LOCK_EX)) gy_out(false, 500);
$rate = json_decode(stream_get_contents($rf), true) ?: [];
$now = time();
$rate = array_filter($rate, function ($r) use ($now) { return $r[0] > $now - 3600; });
$k = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . gmdate('Y-m-d') . php_uname('n'));
$n = isset($rate[$k]) ? $rate[$k][1] + 1 : 1;
$rate[$k] = [isset($rate[$k]) ? $rate[$k][0] : $now, $n];
ftruncate($rf, 0); rewind($rf); fwrite($rf, json_encode($rate)); fclose($rf);
if ($n > 10) gy_out(false, 429);

$row = [gmdate('Y-m-d H:i:s'), $list, gy_clean($email, 200)];
foreach (['item' => 80, 'date' => 40, 'city' => 80, 'who' => 40, 'package' => 40, 'name' => 80, 'message' => 1500, 'lang' => 2, 'page' => 80] as $f => $max)
  $row[] = gy_clean($_POST[$f] ?? '', $max);
$path = "$dir/signups.csv";
$fh = fopen($path, 'c+');
if (!$fh || !flock($fh, LOCK_EX)) gy_out(false, 500);
// Retention, as the privacy page promises: rows older than 24 months are dropped at the next sign-up.
$cut = gmdate('Y-m-d H:i:s', strtotime('-24 months'));
$first = fgetcsv($fh, 0, ',', '"', ''); $second = fgetcsv($fh, 0, ',', '"', '');
if ($first && $second && $second[0] < $cut) {
  $keep = [$first, $second];
  while (($r = fgetcsv($fh, 0, ',', '"', '')) !== false) $keep[] = $r;
  ftruncate($fh, 0); rewind($fh);
  foreach ($keep as $i => $r) if ($i === 0 || $r[0] >= $cut) fputcsv($fh, $r, ',', '"', '');
}
fseek($fh, 0, SEEK_END);
if (fstat($fh)['size'] === 0) fputcsv($fh, ['utc', 'list', 'email', 'item', 'date', 'city', 'who', 'package', 'name', 'message', 'lang', 'page'], ',', '"', '');
$ok = fputcsv($fh, $row, ',', '"', '');
fclose($fh);
@chmod($path, 0600);
if ($ok === false) gy_out(false, 500);

// Optional: put an address in ~/gywbt-data/notify.txt to be told about crash requests and messages.
$to = trim((string)@file_get_contents("$dir/notify.txt"));
if ($to !== '' && in_array($list, ['booking', 'contact'], true) && filter_var($to, FILTER_VALIDATE_EMAIL))
  @mail($to, "gywbt.com: new $list", implode("\n", array_filter($row)), "From: noreply@gywbt.com");
gy_out(true);

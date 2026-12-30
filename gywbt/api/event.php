<?php
// Counts events per day, page and item. No cookies, no addresses, no visitor ids.
require __DIR__ . '/lib.php';
gy_guard();
$d = json_decode(file_get_contents('php://input', false, null, 0, 1000), true);
$e = is_array($d) && is_string($d['e'] ?? null) ? $d['e'] : '';
if (!preg_match('/^(view|envelope_open|skip_to_song|story_pick|story_skip|story_end|song_play|song_end|send_(open|share|copy|sms|email)|signup_(store|song|plush|booking|contact)|month_pick|cart_add|checkout_start|card_download)$/', $e)) gy_out(false, 422);
$p = is_string($d['p'] ?? null) && preg_match('#^/[a-z0-9/._-]{0,60}$#i', $d['p']) ? $d['p'] : '/other';
$i = is_string($d['i'] ?? null) && preg_match('/^[\p{L}0-9 ,.:&\'-]{0,40}$/u', $d['i']) ? $d['i'] : '';
$fh = fopen(gy_dir() . '/events-' . gmdate('Y-m') . '.json', 'c+');
if (!$fh || !flock($fh, LOCK_EX)) gy_out(false, 500);
$all = json_decode(stream_get_contents($fh), true) ?: [];
$key = gmdate('Y-m-d') . "|$e|$p|$i";
if (!isset($all[$key]) && count($all) > 20000) gy_out(false, 429);
$all[$key] = ($all[$key] ?? 0) + 1;
ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($all)); fclose($fh);
gy_out(true);

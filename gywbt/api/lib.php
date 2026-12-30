<?php
// Shared helpers. Data lives OUTSIDE the public web folder, in ~/gywbt-data.
// Nothing secret is in this file: the repository is public.
function gy_dir() {
  $d = getenv('GYWBT_DATA') ?: dirname($_SERVER['DOCUMENT_ROOT'], 2) . '/gywbt-data';
  if (!is_dir($d)) @mkdir($d, 0700, true);
  return $d;
}
function gy_out($ok, $code = 200) {
  http_response_code($code);
  header('Content-Type: application/json');
  header('Cache-Control: no-store');
  echo json_encode(['ok' => $ok]);
  exit;
}
function gy_guard() {
  if ($_SERVER['REQUEST_METHOD'] !== 'POST') gy_out(false, 405);
  $o = $_SERVER['HTTP_ORIGIN'] ?? '';
  if ($o !== '' && parse_url($o, PHP_URL_HOST) !== explode(':', $_SERVER['HTTP_HOST'])[0]) gy_out(false, 403);
}
// One line of plain text, cut to length; a leading = + - @ could run as a spreadsheet formula.
function gy_clean($s, $max) {
  if (!is_string($s)) return '';
  $s = trim(preg_replace('/[\x00-\x1F\x7F]+/', ' ', $s));
  $s = preg_match('/^.{0,' . $max . '}/us', $s, $m) ? $m[0] : '';
  return preg_match('/^[=+\-@]/', $s) ? "'" . $s : $s;
}

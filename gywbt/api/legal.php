<?php
// GET ?doc=privacy|terms&lang=en|es -> {"ok":true,"html":"..."} with the version published in /admin/,
// or {"ok":false} when nothing has been published: the page then keeps the text built into it.
define('GY_LEGAL', 1);
require __DIR__ . '/lib.php';
$doc = $_GET['doc'] ?? ''; $lang = $_GET['lang'] ?? 'en';
header('X-Content-Type-Options: nosniff');
if ($_SERVER['REQUEST_METHOD'] !== 'GET') gy_out(false, 405);
if (!in_array($doc, ['privacy', 'terms'], true) || !in_array($lang, ['en', 'es'], true) || !is_file(__DIR__ . '/../admin/_legal.php')) gy_out(false);
require __DIR__ . '/../admin/_legal.php';
$n = (int)legal_state($doc)['live'];
$v = $n > 0 ? legal_version($doc, $n) : null;
if (!$v || trim($v[$lang]) === '') gy_out(false);
header('Content-Type: application/json');
header('Cache-Control: no-cache');
echo json_encode(['ok' => true, 'html' => legal_html($doc, $lang, $v[$lang], $v['at'])], JSON_HEX_TAG | JSON_INVALID_UTF8_SUBSTITUTE);

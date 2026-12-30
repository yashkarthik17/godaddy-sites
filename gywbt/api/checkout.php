<?php
// The store's till.  GET ?status -> {"ok":true,"open":bool}
// POST {"items":[{"id":"starry-plush","opt":"","qty":2}],"lang":"en"} -> {"ok":true,"url":"https://checkout.stripe.com/..."}
// Names and prices come only from catalog.json. Card details are typed on Stripe's page, never here.
//
// The store is OPEN only when both files exist in ~/gywbt-data (outside the public folder and the repository):
//   stripe-secret.txt  the Stripe secret key, or better a restricted key that may only write Checkout Sessions
//   store-open.txt     any content
// Delete store-open.txt to close it again. Before opening, fill in catalog.json: "ship_to" (country codes),
// "shipping_rates" (Stripe shr_... ids, 5 at most) and "automatic_tax" (true once Stripe Tax is set up with the
// California registration). The store stays closed while either is missing. Then set each product's
// "status": "on" = can be bought, "soon" = reserve only, "free" = links elsewhere.
require __DIR__ . '/lib.php';

function out($data, $code = 200) {
  http_response_code($code);
  header('Content-Type: application/json');
  header('Cache-Control: no-store');
  echo json_encode($data, JSON_UNESCAPED_SLASHES);
  exit;
}
function fail($why, $code, $id = null) { out(['ok' => false, 'error' => $why] + ($id === null ? [] : ['id' => $id]), $code); }
function stripe_key() {
  $k = trim((string)@file_get_contents(gy_dir() . '/stripe-secret.txt'));
  if (!preg_match('/^(sk|rk)_[A-Za-z0-9_]+$/', $k) || !is_file(gy_dir() . '/store-open.txt')) return '';
  // Never sell with free shipping or no sales tax by accident: both must be set in catalog.json first.
  $c = json_decode((string)@file_get_contents(__DIR__ . '/catalog.json'), true);
  if (empty($c['shipping_rates']) || empty($c['automatic_tax'])) { error_log('gywbt store: stays closed, shipping_rates or automatic_tax is not set in catalog.json'); return ''; }
  if (!function_exists('curl_init')) { error_log('gywbt store: stays closed, the PHP curl extension is off'); return ''; }
  return $k;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['status'])) out(['ok' => true, 'open' => stripe_key() !== '']);
gy_guard();
$key = stripe_key();
if ($key === '') fail('closed', 409);

$cat = json_decode((string)file_get_contents(__DIR__ . '/catalog.json'), true);
if (!is_array($cat) || empty($cat['products'])) { error_log('gywbt store: catalog.json cannot be read'); fail('down', 500); }
$byId = array_column($cat['products'], null, 'id');
$max = (int)$cat['max_qty'];

$in = json_decode((string)file_get_contents('php://input', false, null, 0, 10000), true);
$es = is_array($in) && ($in['lang'] ?? '') === 'es';
$items = is_array($in) && is_array($in['items'] ?? null) ? $in['items'] : [];
if (!$items || count($items) > 40) fail('cart', 422);

$cart = [];      // "id|option" => quantity, so the same thing sent twice still meets the limit
foreach ($items as $i) {
  $id = is_array($i) && is_string($i['id'] ?? null) ? $i['id'] : '';
  $p = $byId[$id] ?? null;
  if (!$p) fail('cart', 422);
  if ($p['status'] !== 'on' || !is_int($p['price']) || $p['price'] < 1) fail('unavailable', 422, $id);
  $opt = $i['opt'] ?? '';
  $opts = array_column($p['options'], null, 'id');
  if (!is_string($opt) || ($opts ? !isset($opts[$opt]) : $opt !== '')) fail('cart', 422, $id);
  $q = $i['qty'] ?? null;
  $k = "$id|$opt";
  if (!is_int($q) || $q < 1 || $q > $max || ($cart[$k] ?? 0) + $q > $max) fail('quantity', 422, $id);
  $cart[$k] = ($cart[$k] ?? 0) + $q;
}

// At most 20 tries an hour from one address; only a hash is kept, the same way as the sign-up form.
$rf = fopen(gy_dir() . '/checkout-rate.json', 'c+');
if (!$rf || !flock($rf, LOCK_EX)) fail('down', 500);
$now = time();
$rate = array_filter(json_decode(stream_get_contents($rf), true) ?: [], function ($r) use ($now) { return $r[0] > $now - 3600; });
$who = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . gmdate('Y-m-d') . php_uname('n'));
$rate[$who] = [$rate[$who][0] ?? $now, ($rate[$who][1] ?? 0) + 1];
ftruncate($rf, 0); rewind($rf); fwrite($rf, json_encode($rate)); fclose($rf);
if ($rate[$who][1] > 20) fail('busy', 429);

$tax = !empty($cat['automatic_tax']);
$lines = [];
foreach ($cart as $k => $q) {
  list($id, $opt) = explode('|', $k);
  $p = $byId[$id];
  $name = $p['name'][$es ? 'es' : 'en'];
  foreach ($p['options'] as $o) if ($o['id'] === $opt) $name .= ' (' . $o[$es ? 'es' : 'en'] . ')';
  $price = ['currency' => $cat['currency'], 'unit_amount' => $p['price'],
            'product_data' => ['name' => $name, 'metadata' => ['id' => $id, 'option' => $opt === '' ? 'none' : $opt]]];
  if ($tax) $price['tax_behavior'] = 'exclusive';
  $lines[] = ['quantity' => $q, 'price_data' => $price];
}
// The address is fixed rather than taken from the request, so nobody can point the return links elsewhere.
$local = preg_match('/^(localhost|127\.0\.0\.1)(:\d+)?$/', $_SERVER['HTTP_HOST'] ?? '');
$site = $local ? 'http://' . $_SERVER['HTTP_HOST'] : 'https://gywbt.com';
$body = [
  'mode' => 'payment',
  'line_items' => $lines,
  'success_url' => "$site/order-thanks.html?session_id={CHECKOUT_SESSION_ID}" . ($es ? '&lang=es' : ''),
  'cancel_url' => "$site/cart.html" . ($es ? '?lang=es' : ''),
  'shipping_address_collection' => ['allowed_countries' => $cat['ship_to']],
  'locale' => $es ? 'es-419' : 'en',
];
foreach (array_slice($cat['shipping_rates'], 0, 5) as $r) $body['shipping_options'][] = ['shipping_rate' => $r];
if ($tax) $body['automatic_tax'] = ['enabled' => 'true'];

$ch = curl_init((getenv('GYWBT_STRIPE_API') ?: 'https://api.stripe.com') . '/v1/checkout/sessions');   // the variable is for tests only
curl_setopt_array($ch, [
  CURLOPT_POST => true, CURLOPT_POSTFIELDS => http_build_query($body), CURLOPT_RETURNTRANSFER => true,
  CURLOPT_CONNECTTIMEOUT => 8, CURLOPT_TIMEOUT => 20,
  CURLOPT_HTTPHEADER => ["Authorization: Bearer $key", 'Stripe-Version: 2026-12-16.endive'],
]);
$raw = curl_exec($ch);
$http = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
$r = is_string($raw) ? json_decode($raw, true) : null;
$url = is_array($r) && is_string($r['url'] ?? null) ? $r['url'] : '';
if ($http !== 200 || strpos($url, 'https://') !== 0) {
  // For the server's own log only: Stripe's message text can repeat part of the key.
  error_log("gywbt store: Stripe said $http, curl " . curl_errno($ch) . ', type ' . ($r['error']['type'] ?? '-') . ', code ' . ($r['error']['code'] ?? '-') . ', param ' . ($r['error']['param'] ?? '-'));
  fail('pay', 502);
}
out(['ok' => true, 'url' => $url]);

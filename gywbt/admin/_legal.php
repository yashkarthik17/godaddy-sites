<?php
// The legal pages: a tiny text format turned into HTML, and the published versions in ~/gywbt-data/legal.
// Used by the portal and by api/legal.php. Only the text is stored; the HTML is always made here, so nothing typed can become a tag.
//   ## Heading      ## Heading {#name} keeps a link like privacy.html#name working      ### Smaller heading
//   - list item     **bold**     [words](https://address)     > line of an address      an empty line starts a new paragraph
if (!defined('GY_ADMIN') && !defined('GY_LEGAL')) { http_response_code(404); exit; }

const LEGAL_MAX = 60000;
function legal_docs() {
  return ['privacy' => ['name' => 'Privacy', 'en' => 'Privacy', 'es' => 'Privacidad'],
          'terms' => ['name' => 'Terms of use', 'en' => 'Terms of use', 'es' => 'Términos de uso']];
}
function legal_esc($s) { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }

// http(s), tel:, mailto: and pages of this site. Everything else, javascript: included, is refused.
function legal_link($u) {
  if (preg_match('~^https?://[a-z0-9][a-z0-9.-]*(:\d+)?([/?#][^\s"\'<>\\\\`]*)?$~i', $u)) return true;
  if (preg_match('~^tel:\+?[0-9().-]{3,25}$~i', $u) || preg_match('~^mailto:[a-z0-9._%+-]+@[a-z0-9.-]+$~i', $u)) return true;
  return (bool)preg_match('~^(?!//)(/|#)?[a-z0-9_][a-z0-9_./=&%#?-]*$~i', $u) || $u === '/';
}
function legal_inline($s, $base, &$bad, $bold = true, $link = true) {
  $out = '';
  while (preg_match('/\*\*(?!\s)(.+?)\*\*|\[([^\[\]]{1,300})\]\(([^()\s]{1,500})\)/us', $s, $m, PREG_OFFSET_CAPTURE)) {
    $out .= legal_esc(substr($s, 0, $m[0][1]));
    $s = substr($s, $m[0][1] + strlen($m[0][0]));
    if (!isset($m[3])) $out .= $bold ? '<b>' . legal_inline($m[1][0], $base, $bad, false, $link) . '</b>' : legal_esc($m[0][0]);
    elseif (!$link) $out .= legal_esc($m[0][0]);
    elseif (!legal_link($m[3][0])) { $bad[] = $m[3][0]; $out .= legal_inline($m[2][0], $base, $bad, $bold, false); }
    else {
      $u = $m[3][0];
      if ($base !== '' && !preg_match('~^([a-z]+:|/|#)~i', $u)) $u = $base . $u;
      $out .= '<a href="' . legal_esc($u) . '">' . legal_inline($m[2][0], $base, $bad, $bold, false) . '</a>';
    }
  }
  return $out . legal_esc($s);
}
function legal_html($doc, $lang, $text, $at = null, $base = '', &$bad = []) {
  $bad = []; $blocks = []; $kind = ''; $lines = [];
  $flush = function () use (&$blocks, &$kind, &$lines, $base, &$bad) {
    if ($lines) {
      $in = []; foreach ($lines as $l) $in[] = legal_inline($l, $base, $bad);
      $blocks[] = $kind === 'ul' ? "<ul>\n<li>" . implode("</li>\n<li>", $in) . "</li>\n</ul>" : "<$kind>" . implode('<br />', $in) . "</$kind>";
    }
    $lines = [];
  };
  foreach (explode("\n", legal_tidy($text)) as $l) {
    $l = trim($l);
    if (preg_match('/^(##|###)\s+(.+?)(?:\s*\{#([a-z][a-z0-9-]{0,40})\})?$/u', $l, $m)) {
      $flush(); $t = strlen($m[1]) === 2 ? 'h2' : 'h3';
      $blocks[] = "<$t" . (empty($m[3]) ? '' : ' id="' . $m[3] . '"') . '>' . legal_inline($m[2], $base, $bad) . "</$t>";
      continue;
    }
    $k = 'p';
    if ($l === '') { $flush(); continue; }
    if (preg_match('/^[-*\x{2022}]\s+(.+)$/u', $l, $m)) { $k = 'ul'; $l = $m[1]; }
    elseif (preg_match('/^>\s*(.+)$/u', $l, $m)) { $k = 'address'; $l = $m[1]; }
    if ($k !== $kind) { $flush(); $kind = $k; }
    $lines[] = $l;
  }
  $flush();
  if ($at !== null) array_splice($blocks, $blocks && strpos($blocks[0], '<p>') === 0 ? 1 : 0, 0, ['<p class="when">' . legal_date($lang, $at) . '</p>']);
  return '<h1>' . legal_esc(legal_docs()[$doc][$lang]) . "</h1>\n" . implode("\n", $blocks);
}
function legal_date($lang, $at) {
  $d = (new DateTime("@$at"))->setTimezone(new DateTimeZone('America/Los_Angeles'));
  if ($lang === 'en') return 'Last updated ' . $d->format('F j, Y') . '.';
  $m = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  return 'Última actualización: ' . $d->format('j') . ' de ' . $m[$d->format('n') - 1] . ' de ' . $d->format('Y') . '.';
}
function legal_tidy($s) {
  $s = (string)$s;
  if (!preg_match('//u', $s)) $s = (string)@iconv('UTF-8', 'UTF-8//IGNORE', $s);
  $s = str_replace(["\r\n", "\r"], "\n", $s);
  return trim(preg_replace(['/\t/', '/[^\P{Cc}\n]+|[\x{202A}-\x{202E}\x{2066}-\x{2069}]/u', '/ +$/m', '/\n{3,}/'], [' ', '', '', "\n\n"], $s));
}

// The text that came with the site, read out of privacy.html / terms.html and written in the format above.
function legal_builtin($doc) {
  static $have = [];
  if (isset($have[$doc])) return $have[$doc];
  $page = (string)@file_get_contents(__DIR__ . "/../$doc.html");
  $r = ['en' => '', 'es' => ''];
  foreach (['en' => '~<main[^>]*id="page"[^>]*>(.*?)</main>~s', 'es' => '~<template id="es">(.*?)</template>~s'] as $lang => $re) {
    if (!preg_match($re, $page, $m)) continue;
    $src = preg_replace('/<!--.*?-->/s', '', $m[1]); $out = [];
    preg_match_all('~<(h1|h2|h3|p|ul|address)\b([^>]*)>(.*?)</\1>~s', $src, $all, PREG_SET_ORDER);
    foreach ($all as $b) {
      list(, $tag, $attr, $in) = $b;
      if ($tag === 'h1' || strpos($attr, 'class="when"') !== false) continue;
      if ($tag === 'ul') {
        preg_match_all('~<li[^>]*>(.*?)</li>~s', $in, $li);
        $out[] = '- ' . implode("\n- ", array_map('legal_plain', $li[1]));
      } elseif ($tag === 'address') $out[] = '> ' . implode("\n> ", explode("\n", legal_plain($in)));
      else $out[] = ($tag === 'p' ? '' : ($tag === 'h2' ? '## ' : '### ')) . legal_plain($in) . (preg_match('/\bid="([a-z0-9-]+)"/', $attr, $id) ? " {#{$id[1]}}" : '');
    }
    $r[$lang] = legal_tidy(implode("\n\n", $out));
  }
  return $have[$doc] = $r;
}
function legal_plain($s) {
  $s = trim(preg_replace('/\s+/', ' ', $s));
  $s = preg_replace(['~<br\s*/?>\s*~', '~</?(b|strong)>~', '~<a [^>]*href="([^"]*)"[^>]*>(.*?)</a>~'], ["\n", '**', '[$2]($1)'], $s);
  return html_entity_decode(strip_tags($s), ENT_QUOTES | ENT_HTML5, 'UTF-8');
}

/* ---- stored versions: <doc>.json lists them, <doc>-<number>.json holds one, and those never change ---- */
function legal_dir() { return gy_dir() . '/legal'; }
function legal_state($doc) {
  $s = json_decode((string)@file_get_contents(legal_dir() . "/$doc.json"), true);
  return (is_array($s) ? $s : []) + ['rev' => 0, 'live' => 0, 'draft' => null, 'versions' => []];
}
function legal_version($doc, $n) {      // number 0 is the text that came with the site
  if ($n === 0) return legal_builtin($doc) + ['at' => null];
  $v = json_decode((string)@file_get_contents(legal_dir() . "/$doc-" . (int)$n . '.json'), true);
  return is_array($v) && is_string($v['en'] ?? null) && is_string($v['es'] ?? null) && is_int($v['at'] ?? null) ? $v : null;
}

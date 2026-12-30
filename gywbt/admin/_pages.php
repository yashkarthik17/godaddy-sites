<?php
// Editing Privacy and Terms: draft, review, publish, history, compare, restore.
if (!defined('GY_ADMIN')) { http_response_code(404); exit; }
require_once __DIR__ . '/_legal.php';

const LANGS = ['en' => 'English', 'es' => 'Spanish'];
function doc_or_stop($d) { if (!isset(legal_docs()[$d])) stop(404, 'There is no such page.'); return $d; }
function legal_change($doc, $fn) {      // $fn gets the state by reference and returns a message for the caller
  if (!is_dir(legal_dir())) @mkdir(legal_dir(), 0700, true);
  return locked("legal-$doc", function () use ($doc, $fn) {
    $s = legal_state($doc); $was = $s;
    $r = $fn($s);
    if ($s !== $was) { $s['rev']++; if (!put_file(legal_dir() . "/$doc.json", json_encode($s, JSON_UNESCAPED_UNICODE))) stop(500, 'The change could not be saved. Your text was not published.'); }
    return $r;
  });
}
function legal_keep(&$s, $doc, $text, $kind) {      // adds one version file; version files are never changed afterwards
  $n = $s['versions'] ? max(array_column($s['versions'], 'n')) + 1 : 1;
  $v = ['en' => $text['en'], 'es' => $text['es'], 'at' => time(), 'kind' => $kind];
  if (!put_file(legal_dir() . "/$doc-$n.json", json_encode($v, JSON_UNESCAPED_UNICODE))) stop(500, 'The change could not be saved.');
  $s['versions'][] = ['n' => $n, 'at' => $v['at'], 'kind' => $kind];
  return $n;
}
function legal_now($doc, $s) { return legal_version($doc, (int)$s['live']) ?: legal_builtin($doc) + ['at' => null]; }
function same_text($a, $b) { return $a['en'] === $b['en'] && $a['es'] === $b['es']; }
function builtin_mark($doc) { $b = legal_builtin($doc); return md5($b['en'] . "\n" . $b['es']); }
function typed() { return ['en' => legal_tidy(str_post('en', LEGAL_MAX)), 'es' => legal_tidy(str_post('es', LEGAL_MAX))]; }

function legal_warnings($doc, $text, $live) {
  $w = [];
  foreach (LANGS as $l => $name) if ($text[$l] === '') $w[] = "The $name text is empty.";
  $e = $text['en'] !== $live['en']; $s = $text['es'] !== $live['es'];
  if ($e !== $s) $w[] = 'Only the ' . ($e ? 'English' : 'Spanish') . ' text was changed. Visitors who read ' . ($e ? 'Spanish' : 'English') . ' will still see the old rules. Change both, unless this is only a spelling fix.';
  foreach (LANGS as $l => $name) {
    legal_html($doc, $l, $text[$l], null, '', $bad);
    foreach (array_unique($bad) as $u) $w[] = "$name: the link to \"" . cut($u, 80) . '" is not allowed, so only its words are shown. Links can go to https:// addresses, pages of this site, tel: and mailto:.';
    preg_match_all('/\{#([a-z0-9-]+)\}/', $live[$l], $m);
    foreach ($m[1] as $id) if (strpos($text[$l], "{#$id}") === false) $w[] = "$name: {#$id} is gone. Links that jump to that heading will open the top of the page instead.";
  }
  return $w;
}

function pages_post($do) {
  if ($do === 'preview') {
    header('Content-Type: application/json');
    $doc = doc_or_stop(str_post('doc')); $lang = str_post('lang') === 'es' ? 'es' : 'en';
    echo json_encode(['html' => legal_html($doc, $lang, str_post('text', LEGAL_MAX), time(), '../', $bad), 'bad' => array_values(array_unique($bad))], JSON_HEX_TAG | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
  }
  $doc = doc_or_stop(str_post('doc')); $name = legal_docs()[$doc]['name']; $rev = (int)str_post('rev');
  if ($do === 'draft') {
    foreach (['en', 'es'] as $l) if (!is_string($_POST[$l] ?? null) || strlen($_POST[$l]) > LEGAL_MAX) { flash('The text is missing or too long (about 60,000 letters is the most). Nothing was saved.', true); go("?p=edit&doc=$doc"); }
    $t = typed();
    $r = legal_change($doc, function (&$s) use ($doc, $t, $rev) {
      $now = $s['draft'] ?: legal_now($doc, $s);
      if (same_text($now, $t)) return 'same';
      if ($s['rev'] !== $rev) {      // saved from another tab or by somebody else meanwhile: keep both
        $last = end($s['versions']); $v = $last ? legal_version($doc, $last['n']) : null;
        if ($s['draft'] && !($v && same_text($v, $s['draft']))) legal_keep($s, $doc, $s['draft'], 'draft');
        $s['draft'] = $t + ['at' => time()];
        return 'both';
      }
      $s['draft'] = same_text(legal_now($doc, $s), $t) ? null : $t + ['at' => time()];
      return 'saved';
    });
    if ($r !== 'same') note("Saved a draft of $name");
    if ($r === 'both') flash('This page was also changed somewhere else since you opened it. Your text is the draft now, and the other draft is kept under Earlier versions, so nothing was lost.', true);
    elseif (str_post('next') !== 'review') flash($r === 'same' ? 'Nothing had changed.' : 'Draft saved. Visitors do not see it yet.');
    go(str_post('next') === 'review' && $r !== 'both' ? "?p=review&doc=$doc" : "?p=edit&doc=$doc");
  }
  if ($do === 'publish') {
    $r = legal_change($doc, function (&$s) use ($doc, $rev) {
      if (!$s['draft']) return 'none';
      if ($s['rev'] !== $rev) return 'moved';
      if ($s['draft']['en'] === '' || $s['draft']['es'] === '') return 'empty';
      $s['live'] = legal_keep($s, $doc, $s['draft'], 'published');
      $s['draft'] = null; $s['base'] = builtin_mark($doc);
      return 'ok';
    });
    if ($r === 'ok') { note("Published a new version of $name"); flash("$name is published in both languages, with today's date."); go('?p=pages'); }
    flash($r === 'none' ? 'There is no draft to publish.' : ($r === 'empty' ? 'One language is empty, so nothing was published.' : 'The draft was changed after you opened this review. Please look at it again before publishing.'), true);
    go($r === 'moved' ? "?p=review&doc=$doc" : "?p=edit&doc=$doc");
  }
  if ($do === 'discard') {
    legal_change($doc, function (&$s) use ($doc) { if ($s['draft']) legal_keep($s, $doc, $s['draft'], 'draft'); $s['draft'] = null; });
    note("Put aside a draft of $name"); flash('The draft was put aside. You can still find it under Earlier versions.'); go('?p=pages');
  }
  if ($do === 'restore') {
    $n = (int)str_post('n');
    $r = legal_change($doc, function (&$s) use ($doc, $n) {
      $v = version_of($doc, $s, $n); if (!$v) return false;
      if ($s['draft'] && !same_text($s['draft'], $v)) legal_keep($s, $doc, $s['draft'], 'draft');
      $s['draft'] = same_text(legal_now($doc, $s), $v) ? null : ['en' => $v['en'], 'es' => $v['es'], 'at' => time()];
      return $s['draft'] ? 'draft' : 'same';
    });
    if (!$r) stop(404, 'There is no such version.');
    if ($r === 'same') { flash('That version is the same as the one visitors see now.'); go("?p=history&doc=$doc"); }
    note("Brought back an earlier version of $name as a draft");
    flash('The earlier version is now your draft. Check it, then publish it.'); go("?p=review&doc=$doc");
  }
}
function version_of($doc, $s, $n) { return $n === 0 || in_array($n, array_column($s['versions'], 'n'), true) ? legal_version($doc, $n) : null; }

function lawyer() { echo '<p class="hint">The wording must match what the website really does, in both languages, and a lawyer should check it. This portal cannot check either.</p>'; }

function pages_screen() {
  top('Pages', 'pages');
  echo '<h1>Pages</h1><p class="lead">Change the Privacy and Terms pages, in English and Spanish.</p>'; lawyer();
  foreach (legal_docs() as $doc => $d) {
    $s = legal_state($doc); $live = legal_now($doc, $s);
    echo '<section class="card"><h2>', $d['name'], '</h2><p>', $live['at'] ? 'Published here on ' . h(when($live['at'])) . '.' : 'Visitors see the text that came with the website. Nothing has been published here yet.', '</p>';
    if ($s['draft']) echo '<p><span class="tag tag--gold">Draft</span> Saved ', h(when($s['draft']['at'])), '. Visitors do not see it yet.</p>';
    if ($live['at'] && ($s['base'] ?? '') !== builtin_mark($doc))
      echo '<p class="say say--bad">A website update brought a newer built-in text than the one you started from. Visitors still see your published version. <a href="./?p=compare&amp;doc=', $doc, '&amp;a=0&amp;b=', (int)$s['live'], '">Compare the two</a> and add what is missing.</p>';
    echo '<div class="row"><a class="btn" href="./?p=edit&amp;doc=', $doc, '">', $s['draft'] ? 'Continue the draft' : 'Edit', '</a>', $s['draft'] ? "<a class=\"btn btn--line\" href=\"./?p=review&amp;doc=$doc\">Review and publish</a>" : '',
      '<a class="btn btn--line" href="./?p=history&amp;doc=', $doc, '">Earlier versions</a><a href="../', $doc, '.html" target="_blank" rel="noopener">See the page</a></div></section>';
  }
  bottom();
}

function edit_screen() {
  $doc = doc_or_stop(str_get('doc')); $d = legal_docs()[$doc]; $s = legal_state($doc); $t = $s['draft'] ?: legal_now($doc, $s);
  top('Edit ' . $d['name'], 'pages');
  echo '<p class="crumb"><a href="./?p=pages">Pages</a></p><h1>Edit ', $d['name'], '</h1>'; lawyer();
  echo '<details class="help"><summary>How to format the text</summary><dl class="facts"><div><dt>## Heading</dt><dd>A heading. Use ### for a smaller one.</dd></div><div><dt>- Item</dt><dd>One line of a list.</dd></div><div><dt>**words**</dt><dd>Bold words.</dd></div>',
    '<div><dt>[words](https://...)</dt><dd>A link. It can also go to a page such as contact.html, or to tel: or mailto: addresses. In the Spanish text, write contact.html?lang=es.</dd></div><div><dt>&gt; Line</dt><dd>One line of a postal address.</dd></div><div><dt>Empty line</dt><dd>Starts a new paragraph.</dd></div><div><dt>{#parents}</dt><dd>Lets other pages link to that heading. Leave it where it is.</dd></div></dl><p>The page title and the "last updated" date are added for you.</p></details>';
  if (!$t['en'] && !$t['es']) echo '<p class="say say--bad">The text of the page could not be read. Is ', $doc, '.html in the website folder?</p>';
  echo '<form method="post" action="./" id="editor" data-doc="', $doc, '" data-rev="', $s['rev'], '">', token_field(), '<input type="hidden" name="do" value="draft" /><input type="hidden" name="doc" value="', $doc, '" /><input type="hidden" name="rev" value="', $s['rev'], '" />';
  foreach (LANGS as $l => $name)
    echo '<section class="lang" data-lang="', $l, '"><h2>', $name, '</h2><div class="two"><div><label for="t-', $l, '">', $name, ' text</label><div class="tools" hidden></div><textarea id="t-', $l, '" name="', $l, '" lang="', $l, '" rows="28" maxlength="', LEGAL_MAX, '" spellcheck="true">', "\n", h($t[$l]),
      '</textarea></div><div><p class="label" id="p-', $l, '">How it will look</p><div class="page" role="region" aria-labelledby="p-', $l, '" tabindex="0" lang="', $l, '">', legal_html($doc, $l, $t[$l], time(), '../'), '</div><p class="say say--bad" role="status" hidden></p></div></div></section>';
  echo '<div class="save"><button class="btn" name="next" value="review">Review and publish</button><button class="btn btn--line" name="next" value="">Save as draft</button></div></form>';
  if ($s['draft']) echo form('discard', ['doc' => $doc]), '<button class="quiet">Put this draft aside</button></form>';
  bottom();
}

/* Compares line by line: [' ' same, '-' removed, '+' added, text] */
function diff($a, $b) {
  $a = $a === '' ? [] : explode("\n", $a); $b = $b === '' ? [] : explode("\n", $b); $pre = []; $post = [];
  while ($a && $b && $a[0] === $b[0]) { $pre[] = [' ', array_shift($a)]; array_shift($b); }
  while ($a && $b && end($a) === end($b)) { array_unshift($post, [' ', array_pop($a)]); array_pop($b); }
  $n = count($a); $m = count($b); $mid = [];
  if ($n * $m > 1000000) { foreach ($a as $l) $mid[] = ['-', $l]; foreach ($b as $l) $mid[] = ['+', $l]; return array_merge($pre, $mid, $post); }
  $t = array_fill(0, $n + 1, array_fill(0, $m + 1, 0));
  for ($i = $n - 1; $i >= 0; $i--) for ($j = $m - 1; $j >= 0; $j--) $t[$i][$j] = $a[$i] === $b[$j] ? $t[$i + 1][$j + 1] + 1 : max($t[$i + 1][$j], $t[$i][$j + 1]);
  for ($i = $j = 0; $i < $n || $j < $m;) {
    if ($i < $n && $j < $m && $a[$i] === $b[$j]) { $mid[] = [' ', $a[$i++]]; $j++; }
    elseif ($i < $n && ($j >= $m || $t[$i + 1][$j] >= $t[$i][$j + 1])) $mid[] = ['-', $a[$i++]];
    else $mid[] = ['+', $b[$j++]];
  }
  return array_merge($pre, $mid, $post);
}
function show_diff($old, $new) {
  foreach (LANGS as $l => $name) {
    echo '<h2>', $name, '</h2>';
    if ($old[$l] === $new[$l]) { echo '<p>No changes.</p>'; continue; }
    echo '<ul class="diff" lang="', $l, '">'; $skip = false;
    foreach (diff($old[$l], $new[$l]) as $r) {
      if ($r[0] === ' ') { if (!$skip) echo '<li class="gap">...</li>'; $skip = true; continue; }
      $skip = false; if (trim($r[1]) === '') continue;
      echo $r[0] === '-' ? '<li class="del"><b lang="en">Removed</b> <del>' : '<li class="add"><b lang="en">Added</b> <ins>', h($r[1]), $r[0] === '-' ? '</del></li>' : '</ins></li>';
    }
    echo '</ul>';
  }
}
function review_screen() {
  $doc = doc_or_stop(str_get('doc')); $d = legal_docs()[$doc]; $s = legal_state($doc);
  if (!$s['draft']) { flash('Nothing has been changed, so there is nothing to publish.'); go("?p=edit&doc=$doc"); }
  $live = legal_now($doc, $s);
  top('Review ' . $d['name'], 'pages');
  echo '<p class="crumb"><a href="./?p=pages">Pages</a></p><h1>Review ', $d['name'], '</h1><p>This is what changes for visitors when you publish.</p>';
  foreach (legal_warnings($doc, $s['draft'], $live) as $w) echo '<p class="say say--bad">', h($w), '</p>';
  show_diff($live, $s['draft']);
  echo '<h2>How it will look</h2>';
  foreach (LANGS as $l => $name) echo '<details class="help"><summary>', $name, ' page</summary><div class="page" lang="', $l, '">', legal_html($doc, $l, $s['draft'][$l], time(), '../'), '</div></details>';
  lawyer();
  echo form('publish', ['doc' => $doc, 'rev' => $s['rev']], 'row'), '<button class="btn">Publish now</button><a class="btn btn--line" href="./?p=edit&amp;doc=', $doc, '">Keep editing</a></form><p class="hint">Both languages are published together and get today\'s date.</p>';
  bottom();
}
function version_name($s, $n) {
  if ($n === 0) return 'The text that came with the website';
  foreach ($s['versions'] as $v) if ($v['n'] === $n) return ($v['kind'] === 'draft' ? 'Draft put aside ' : 'Published ') . when($v['at']);
  return '';
}
function history_screen() {
  $doc = doc_or_stop(str_get('doc')); $d = legal_docs()[$doc]; $s = legal_state($doc);
  top('Earlier versions', 'pages');
  echo '<p class="crumb"><a href="./?p=pages">Pages</a></p><h1>Earlier versions of ', $d['name'], '</h1><p>Nothing here is ever deleted. Bringing a version back makes it your draft: visitors see it only after you publish.</p><ul class="plain">';
  foreach (array_merge(array_reverse(array_column($s['versions'], 'n')), [0]) as $n) {
    $live = $n === (int)$s['live'];
    echo '<li><b>', h(version_name($s, $n)), '</b>', $live ? ' <span class="tag">Visitors see this</span>' : '', '<div class="row">',
      $live ? '' : "<a class=\"btn btn--line\" href=\"./?p=compare&amp;doc=$doc&amp;a=" . (int)$s['live'] . "&amp;b=$n\">Compare with the current page</a>",
      $live && !$s['draft'] ? '' : form('restore', ['doc' => $doc, 'n' => $n]) . '<button class="btn btn--line">Bring this back as a draft</button></form>', '</div></li>';
  }
  echo '</ul>'; bottom();
}
function compare_screen() {
  $doc = doc_or_stop(str_get('doc')); $s = legal_state($doc); $a = (int)str_get('a'); $b = (int)str_get('b');
  $x = version_of($doc, $s, $a); $y = version_of($doc, $s, $b);
  if (!$x || !$y) stop(404, 'There is no such version.');
  top('Compare', 'pages');
  echo '<p class="crumb"><a href="./?p=history&amp;doc=', $doc, '">Earlier versions</a></p><h1>Compare</h1><dl class="facts"><div><dt>From</dt><dd>', h(version_name($s, $a)), '</dd></div><div><dt>To</dt><dd>', h(version_name($s, $b)), '</dd></div></dl>';
  show_diff($x, $y);
  echo '<div class="row">', form('restore', ['doc' => $doc, 'n' => $b]), '<button class="btn btn--line">Bring the "To" version back as a draft</button></form></div>';
  bottom();
}

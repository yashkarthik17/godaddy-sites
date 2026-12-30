<?php
// Sign-ups, cart reservations, crash requests and messages: reading, handled marks, export and deletion.
if (!defined('GY_ADMIN')) { http_response_code(404); exit; }

const COLS = ['utc', 'list', 'email', 'item', 'date', 'city', 'who', 'package', 'name', 'message', 'lang', 'page'];
const KINDS = ['signup' => 'Sign-ups', 'cart' => 'Cart reservations', 'crash' => 'Crash requests', 'message' => 'Messages', 'other' => 'Damaged rows'];
const KIND1 = ['signup' => 'Sign-up', 'cart' => 'Cart reservation', 'crash' => 'Crash request', 'message' => 'Message', 'other' => 'Damaged row'];

/* api/signup.php adds rows to signups.csv under a lock on that file. Swapping the file for a new one would lose a row that
   is waiting for the lock, so the file is rewritten in place, with the new content first saved in signups-recover.csv.
   If that copy is found here, a rewrite was cut short and is finished from it. */
function csv_rows($f) { rewind($f); $r = []; while (($c = fgetcsv($f, 0, ',', '"', '')) !== false) if ($c !== [null]) $r[] = $c; return $r; }
function csv_text($rows) { $m = fopen('php://temp', 'w+b'); foreach ($rows as $r) fputcsv($m, $r, ',', '"', ''); rewind($m); $t = stream_get_contents($m); fclose($m); return $t; }
function csv_write($f, $rows) {
  $t = csv_text($rows); $j = store('signups-recover.csv');
  if (!put_file($j, $t)) return false;
  rewind($f);
  if (fwrite($f, $t) !== strlen($t) || !ftruncate($f, strlen($t)) || !fflush($f)) return false;
  @unlink($j);
  return true;
}
// $change gets every row (header included) and returns the rows to keep, or null to leave the file alone.
function csv_open($change = null) {
  $p = store('signups.csv'); $j = store('signups-recover.csv');
  if (!is_file($p)) return [];
  $f = @fopen($p, 'r+b');
  if (!$f || !flock($f, $change || is_file($j) ? LOCK_EX : LOCK_SH)) stop(500, 'The sign-up file cannot be opened. Nothing was changed.');
  $rows = csv_rows($f);
  clearstatcache();
  if (is_file($j) && flock($f, LOCK_EX)) {
    $rows = csv_rows($f);      // read again: another request may have been finishing its own rewrite
    clearstatcache();
    if (is_file($j)) {
      $g = fopen($j, 'rb'); $good = csv_rows($g); fclose($g);
      $since = gmdate('Y-m-d H:i:s', filemtime($j)); $have = [];
      foreach ($good as $r) $have[implode("\x1f", $r)] = 1;
      foreach ($rows as $r) if (count($r) === count(COLS) && $r[0] >= $since && preg_match('/^\d{4}-/', $r[0]) && !isset($have[implode("\x1f", $r)])) $good[] = $r;
      $rows = $good;
      if (!csv_write($f, $rows)) stop(500, 'The sign-up file could not be repaired.');
      note('Finished a change to the sign-up file that had been cut short');
    }
  }
  if ($change) {
    $new = $change($rows);
    if ($new !== null) { if (!csv_write($f, $new)) stop(500, 'The change could not be saved. Please try again.'); $rows = $new; }
  }
  fclose($f);
  return $rows;
}

// signup.php puts a ' before = + - @ so a spreadsheet does not run it as a formula
function plain_mail($s) { return strtolower(trim(preg_replace("/^'(?=[=+\-@])/", '', scrub($s)))); }
function people($rows = null) {
  $out = []; $seen = [];
  foreach ($rows === null ? csv_open() : $rows as $i => $c) {
    if ($i === 0 && $c[0] === 'utc') continue;
    $key = implode("\x1f", $c); $n = $seen[$key] = ($seen[$key] ?? 0) + 1;
    $e = array_combine(COLS, array_slice(array_pad(array_map('scrub', $c), 12, ''), 0, 12));
    $l = $e['list'];
    $e['kind'] = count($c) !== 12 || !in_array($l, ['store', 'song', 'plush', 'booking', 'contact'], true) || when($e['utc']) === '' ? 'other'
      : ($l === 'booking' ? 'crash' : ($l === 'contact' ? 'message' : (strpos($e['message'], 'Cart, not paid') === 0 || preg_match('/^Cart \$/', $e['item']) ? 'cart' : 'signup')));
    $e['id'] = substr(mac("row$key#$n"), 0, 32); $e['row'] = $i; $e['mail'] = plain_mail($e['email']); $e['all'] = scrub(implode(' ', $c));
    $out[$e['id']] = $e;
  }
  return $out;
}
function handled() { return array_filter(read_json(store('admin-handled.json')), 'is_int'); }
function set_handled($ids, $on) {      // marks are kept apart from the sign-up file, under a code that holds no personal details
  locked('handled', function () use ($ids, $on) {
    $h = handled();
    foreach ($ids as $i) if ($on) $h[$i] = time(); else unset($h[$i]);
    if (!put_file(store('admin-handled.json'), json_encode($h ?: new stdClass()))) stop(500, 'The mark could not be saved.');
  });
}
function same_mail($all, $e) { return $e['mail'] === '' ? [$e['id'] => $e] : array_filter($all, function ($x) use ($e) { return $x['mail'] === $e['mail']; }); }

function people_filter() {
  $k = str_get('kind'); $s = str_get('state');
  return [isset(KINDS[$k]) ? $k : '', in_array($s, ['open', 'done'], true) ? $s : ''];
}
function people_query($kind, $state, $more = '') { return './?p=people' . ($kind ? "&kind=$kind" : '') . ($state ? "&state=$state" : '') . $more; }
function people_find($all, $kind, $state, $done) {
  $q = $_SESSION['q'] ?? '';
  return array_filter($all, function ($e) use ($kind, $state, $done, $q) {
    return ($kind === '' || $e['kind'] === $kind) && ($state === '' || ($state === 'done') === isset($done[$e['id']]))
      && ($q === '' || preg_match('/' . preg_quote($q, '/') . '/iu', $e['all']));
  });
}
function back_people() { list($k, $s) = [str_post('kind'), str_post('state')]; return substr(people_query(isset(KINDS[$k]) ? $k : '', in_array($s, ['open', 'done'], true) ? $s : ''), 2); }

function people_post($do) {
  if ($do === 'search') { $_SESSION['q'] = trim(cut(str_post('q', 400), 100)); go(back_people()); }      // kept in the session, so no email ends up in the web server's own log
  if ($do === 'export') {
    $kind = str_post('kind'); $state = str_post('state'); $done = handled();
    $rows = people_find(people(), isset(KINDS[$kind]) ? $kind : '', in_array($state, ['open', 'done'], true) ? $state : '', $done);
    $safe = function ($v) { return preg_match('/^\s*[=+\-@|%]/u', $v) ? "'" . $v : $v; };      // rows written by hand may lack the guard
    $t = [array_merge(COLS, ['type', 'handled_utc'])];
    foreach ($rows as $e) {
      $r = []; foreach (COLS as $c) $r[] = $safe($e[$c]);
      $r[] = KIND1[$e['kind']]; $r[] = isset($done[$e['id']]) ? gmdate('Y-m-d H:i:s', $done[$e['id']]) : '';
      $t[] = $r;
    }
    note('Downloaded ' . count($rows) . ' entries as a spreadsheet');
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="gywbt-people-' . gmdate('Y-m-d') . '.csv"');
    echo "\xEF\xBB\xBF", csv_text($t);      // the mark makes Excel read accents correctly
    exit;
  }
  $id = str_post('id'); $all = people();
  if (!isset($all[$id])) { flash('That entry is no longer there.', true); go('?p=people'); }
  if ($do === 'mark') {
    $on = str_post('on') === '1';
    set_handled([$id], $on); note(($on ? 'Marked as handled: ' : 'Marked as not handled: ') . strtolower(KIND1[$all[$id]['kind']]));
    flash($on ? 'Marked as handled.' : 'Back in the to-do list.');
    go(str_post('from') === 'entry' ? "?p=entry&id=$id" : back_people());
  }
  if ($do === 'delete') {
    $every = str_post('every') === '1'; $gone = [];
    csv_open(function ($rows) use ($id, $every, &$gone) {
      $now = people($rows);
      if (!isset($now[$id])) return null;
      $gone = $every ? same_mail($now, $now[$id]) : [$id => $now[$id]];
      foreach ($gone as $g) unset($rows[$g['row']]);
      return array_values($rows);
    });
    if (!$gone) { flash('That entry is no longer there.', true); go('?p=people'); }
    // Identical rows are told apart by their order, so marks are matched again after a deletion.
    locked('handled', function () { put_file(store('admin-handled.json'), json_encode(array_intersect_key(handled(), people()) ?: new stdClass())); });
    note($every ? 'Deleted every entry of one person: ' . count($gone) : 'Deleted one entry: ' . strtolower(KIND1[$all[$id]['kind']]));
    unset($_SESSION['q']);
    flash(count($gone) === 1 ? 'One entry was deleted.' : count($gone) . ' entries were deleted.');
    go('?p=people');
  }
}

function details($e) {
  $p = [];
  if ($e['kind'] === 'other') return [cut($e['all'], 200)];
  if ($e['kind'] === 'cart') return [cut(preg_replace('/^Cart, not paid: /', '', $e['message']) ?: $e['item'], 300)];
  foreach (['name' => '', 'item' => '', 'package' => '', 'date' => 'Birthday ', 'city' => '', 'who' => 'For: '] as $k => $l) if ($e[$k] !== '') $p[] = $l . cut($e[$k], 80);
  if ($e['message'] !== '') $p[] = cut($e['message'], 160);
  return $p;
}
function mark_form($e, $done, $kind, $state, $from = '') {
  $on = isset($done[$e['id']]);
  return form('mark', ['id' => $e['id'], 'on' => $on ? '0' : '1', 'kind' => $kind, 'state' => $state, 'from' => $from]) . '<button class="btn btn--line">' . ($on ? 'Not handled yet' : 'Mark as handled') . '</button></form>';
}

function people_screen() {
  list($kind, $state) = people_filter();
  $all = people(); $done = handled(); $q = $_SESSION['q'] ?? '';
  $n = array_fill_keys(array_keys(KINDS), 0); foreach ($all as $e) $n[$e['kind']]++;
  $rows = array_reverse(people_find($all, $kind, $state, $done), true);
  uasort($rows, function ($a, $b) { return strcmp($b['utc'], $a['utc']); });
  $per = 50; $last = max(1, (int)ceil(count($rows) / $per)); $pg = min($last, max(1, (int)str_get('n')));
  top('People', 'people');
  echo '<h1>People</h1><p class="lead">Everyone who left an email on the site. These are real people\'s details: use them only for what they asked.</p><nav class="tabs" aria-label="Kind of entry">';
  echo '<a href="', h(people_query('', $state)), '"', $kind === '' ? ' aria-current="true"' : '', '>All <span>', count($all), '</span></a>';
  foreach (KINDS as $k => $l) if ($k !== 'other' || $n[$k]) echo '<a href="', h(people_query($k, $state)), '"', $kind === $k ? ' aria-current="true"' : '', '>', $l, ' <span>', $n[$k], '</span></a>';
  echo '</nav><div class="bar">', form('search', ['kind' => $kind, 'state' => $state], 'find'), '<label for="q">Search</label><input id="q" name="q" type="search" maxlength="100" value="', h($q), '" /><button class="btn btn--line">Search</button></form>',
    '<nav class="tabs tabs--small" aria-label="Handled or not">';
  foreach (['' => 'Everything', 'open' => 'To do', 'done' => 'Handled'] as $s => $l) echo '<a href="', h(people_query($kind, $s)), '"', $state === $s ? ' aria-current="true"' : '', '>', $l, '</a>';
  echo '</nav>', $rows ? form('export', ['kind' => $kind, 'state' => $state]) . '<button class="btn btn--line">Download this list (CSV)</button></form>' : '', '</div>';
  if ($q !== '') echo '<p>', count($rows), ' found for <b>', h($q), '</b>. ', form('search', ['kind' => $kind, 'state' => $state, 'q' => ''], 'inline'), '<button class="quiet">Clear the search</button></form></p>';
  if (!$rows) {
    echo '<div class="empty"><p><b>', $all ? 'Nothing matches.' : 'Nobody has signed up yet.', '</b></p><p>', $all ? 'Try another list, or clear the search.' : 'As soon as somebody leaves an email, reserves a cart, asks for a crash or writes a message, it appears here.', '</p></div>';
    bottom(); return;
  }
  if ($kind === 'other') echo '<p class="say say--bad">These lines in the sign-up file are not complete, or were added by hand. Open one to see what is in it.</p>';
  echo '<table class="list"><thead><tr><th>When</th><th>Email</th><th>What</th><th>Details</th><th><span class="hide">Actions</span></th></tr></thead><tbody>';
  foreach (array_slice($rows, ($pg - 1) * $per, $per, true) as $e) {
    $is = isset($done[$e['id']]);
    echo '<tr', $is ? ' class="is-done"' : '', '><td>', h(when($e['utc'], 'M j, Y') ?: 'No date'), '</td><td class="mail">', h(cut($e['email'], 90)) ?: 'No email', '</td><td>', KIND1[$e['kind']], $is ? ' <span class="tag">Handled</span>' : '',
      '</td><td>', implode('<br />', array_map('h', details($e))), '</td><td><div class="acts"><a class="btn btn--line" href="./?p=entry&amp;id=', $e['id'], '">Open<span class="hide"> the entry of ', h(cut($e['email'], 60)), '</span></a>', mark_form($e, $done, $kind, $state), '</div></td></tr>';
  }
  echo '</tbody></table>';
  if ($last > 1) {
    echo '<nav class="pager" aria-label="Pages">', $pg > 1 ? '<a href="' . h(people_query($kind, $state, '&n=' . ($pg - 1))) . '">Newer</a>' : '', '<span>Page ', $pg, ' of ', $last, '</span>',
      $pg < $last ? '<a href="' . h(people_query($kind, $state, '&n=' . ($pg + 1))) . '">Older</a>' : '', '</nav>';
  }
  bottom();
}

function entry_or_gone() { $all = people(); $id = str_get('id'); if (!isset($all[$id])) { flash('That entry is no longer there.', true); go('?p=people'); } return [$all, $all[$id]]; }
function entry_screen() {
  list($all, $e) = entry_or_gone(); $done = handled();
  $same = same_mail($all, $e);
  top(KIND1[$e['kind']], 'people');
  echo '<p class="crumb"><a href="./?p=people">People</a></p><h1>', KIND1[$e['kind']], '</h1><dl class="facts">';
  $labels = ['utc' => 'When', 'email' => 'Email', 'name' => 'Name', 'item' => 'About', 'date' => 'Birthday', 'city' => 'City or ZIP', 'who' => 'For', 'package' => 'Package', 'message' => 'Message', 'lang' => 'Language', 'page' => 'Sent from'];
  if ($e['kind'] === 'other') echo '<div><dt>The whole line</dt><dd>', h(cut($e['all'], 4000)), '</dd></div>';
  else foreach ($labels as $k => $l) if ($e[$k] !== '')
    echo '<div><dt>', $l, '</dt><dd>', h($k === 'utc' ? when($e[$k]) . ' (California time)' : ($k === 'lang' ? ($e[$k] === 'es' ? 'Spanish' : 'English') : cut($e[$k], 2000))), '</dd></div>';
  echo '<div><dt>Status</dt><dd>', isset($done[$e['id']]) ? 'Handled on ' . h(when($done[$e['id']], 'M j, Y')) : 'Not handled yet', '</dd></div></dl><div class="row">', mark_form($e, $done, '', '', 'entry'), '<a class="btn btn--line" href="./?p=delete&amp;id=', $e['id'], '">Delete this entry</a></div>';
  if ($e['mail'] !== '') echo '<h2>If this person asks you to delete their details</h2><p>There ', count($same) === 1 ? 'is 1 entry' : 'are ' . count($same) . ' entries', ' with this email address. <a href="./?p=delete&amp;every=1&amp;id=', $e['id'], '">Delete every entry for this address</a></p>';
  bottom();
}
function delete_screen() {
  list($all, $e) = entry_or_gone(); $every = str_get('every') === '1';
  $gone = $every ? same_mail($all, $e) : [$e['id'] => $e];
  $near = $every && $e['mail'] !== '' ? array_filter(array_diff_key($all, $gone), function ($x) use ($e) { return stripos($x['all'], $e['mail']) !== false; }) : [];
  top('Delete', 'people');
  echo '<h1>Delete ', count($gone) === 1 ? 'this entry' : 'these ' . count($gone) . ' entries', '?</h1><p>This cannot be undone.</p><ul class="plain">';
  foreach (array_slice($gone, 0, 100) as $x) echo '<li><b>', h(cut($x['email'], 90) ?: 'No email'), '</b><br />', KIND1[$x['kind']], h(when($x['utc'], 'M j, Y') ? ', ' . when($x['utc'], 'M j, Y') : ''), '<br />', h(cut(implode(', ', details($x)), 160)), '</li>';
  echo '</ul>';
  if (count($gone) > 100) echo '<p>And ', count($gone) - 100, ' more.</p>';
  if ($near) {
    echo '<p class="say say--bad">The same address is also mentioned inside ', count($near), ' other ', count($near) === 1 ? 'entry' : 'entries', '. ', count($near) === 1 ? 'It is' : 'They are', ' not deleted by this button. Please look at each one: ';
    foreach (array_slice($near, 0, 20) as $x) echo '<a href="./?p=entry&amp;id=', $x['id'], '">', KIND1[$x['kind']], ', ', h(when($x['utc'], 'M j, Y') ?: 'no date'), '</a> ';
    echo '</p>';
  }
  echo '<p>Copies can also be in other places the portal cannot reach: alert emails you received, lists you downloaded, and backups in cPanel.</p>',
    form('delete', ['id' => $e['id'], 'every' => $every ? '1' : '0'], 'row'), '<button class="btn btn--bad">Yes, delete ', count($gone) === 1 ? 'it' : 'all ' . count($gone), '</button><a class="btn btn--line" href="./?p=entry&amp;id=', $e['id'], '">No, keep ', count($gone) === 1 ? 'it' : 'them', '</a></form>';
  bottom();
}

<?php
// The owner's portal: https://gywbt.com/admin/   Data is kept in ~/gywbt-data, outside the website.
// First use, or a forgotten password: in cPanel's File Manager create ~/gywbt-data/admin-setup.txt with a code of your own
// (12 characters or more), open /admin/, type the code and choose a password. The file is deleted when it has been used.
define('GY_ADMIN', 1);
ini_set('display_errors', '0');
umask(0077);
require __DIR__ . '/_lib.php';
security_headers();
if (!is_https() && !is_local()) stop(403, 'Please open this page with https:// in front of the address.');
if (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD', 'POST'], true)) stop(405, 'That is not possible here.');
foreach (['_people', '_stats', '_pages', '_settings'] as $f) require __DIR__ . "/$f.php";

$in = signed_in();
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $do = str_post('do');
  if (!$in && !in_array($do, ['login', 'setup'], true)) stop(403, 'You were signed out because nothing was clicked for a while. Please sign in again. Text you were editing is offered back when you reopen the editor in this browser.');
  if (!token_ok($in)) stop(403, 'This form is out of date, so nothing was changed. Go back to the portal and try again.');
  if ($in) {
    if ($do === 'signout') { note('Signed out'); sign_out(); go(''); }
    if (in_array($do, ['search', 'export', 'mark', 'delete'], true)) people_post($do);
    if (in_array($do, ['preview', 'draft', 'publish', 'discard', 'restore'], true)) pages_post($do);
    if (in_array($do, ['notify', 'password'], true)) settings_post($do);
    if ($do === 'login' || $do === 'setup') go('');
    stop(400, 'That is not possible here.');
  }
  $do === 'login' ? login() : setup();
}
if (!$in) { door(str_get('p') === 'setup'); exit; }
$screens = ['' => 'overview_screen', 'overview' => 'overview_screen', 'people' => 'people_screen', 'entry' => 'entry_screen', 'delete' => 'delete_screen', 'pages' => 'pages_screen', 'edit' => 'edit_screen',
  'review' => 'review_screen', 'history' => 'history_screen', 'compare' => 'compare_screen', 'settings' => 'settings_screen'];
$p = str_get('p');
if (!isset($screens[$p])) stop(404, 'There is no such page.');
$screens[$p]();

function login() {
  $a = account(); $pass = str_post('password', 400);
  // The same words, whatever was wrong, and no hint that signing in is paused.
  $no = function () { usleep(400000); http_response_code(401); door(false, 'That did not work. Check the password, or wait 15 minutes if you have tried several times.'); exit; };
  if (!$a || !may_try('login')) $no();
  if (!password_verify($pass, $a['hash'])) { note('A sign-in failed'); $no(); }
  if (password_needs_rehash($a['hash'], PASSWORD_DEFAULT)) locked('account', function () use ($a, $pass) { $b = account(); if ($b && $b['hash'] === $a['hash']) { $b['hash'] = password_hash($pass, PASSWORD_DEFAULT); put_file(store('admin.json'), json_encode($b)); } });
  forget_tries('login'); sign_in($a['epoch']); remember_device(); note('Signed in');
  go('');
}
function setup() {
  $new = str_post('new', 400);
  $no = function ($t) { usleep(400000); http_response_code(401); door(true, $t); exit; };
  $wrong = 'That did not work. Check the code in admin-setup.txt. After five wrong tries, put a new code in the file.';
  if ($bad = password_problem($new, str_post('again', 400))) $no($bad);
  $file = store('admin-setup.txt'); $code = setup_code(); $typed = trim(str_post('code', 400));
  if ($code === '' || !may_try('setup' . substr(mac($code . filemtime($file)), 0, 12))) $no($wrong);
  if (!hash_equals(mac($code), mac($typed))) { note('A setup code was wrong'); $no($wrong); }
  if (hash_equals($code, $new)) $no('Please choose a password that is not the same as the code.');
  $hash = password_hash($new, PASSWORD_DEFAULT);
  $epoch = locked('account', function () use ($hash, $code, $file) {
    if (setup_code() !== $code) return false;                    // somebody else has just used it
    if (!@unlink($file)) stop(500, 'admin-setup.txt could not be deleted, so the password was not set. Check the permissions of the data folder in cPanel.');
    return save_password($hash);
  });
  if (!$epoch) $no($wrong);
  @unlink(store('admin-guard.json'));
  sign_in($epoch); remember_device(); note('Chose a new password with the setup file');
  flash('Your password is set, and the setup file is gone. Next time, sign in with the password.');
  go('');
}
function door($setup, $error = '') {
  $a = account(); $code = setup_code(); $setup = $setup || !$a;
  $bad = $error ? '<p class="say say--bad" role="alert">' . h($error) . '</p>' : '';
  $user = '<input class="hide" type="text" name="user" value="GYWBT portal" autocomplete="username" tabindex="-1" aria-hidden="true" readonly />';
  $form = '<form method="post" action="./" class="stack">' . token_field(false);
  top($setup ? 'Set a password' : 'Sign in');
  echo '<p class="brand">Glad You Were Born Today<span>Website portal</span></p>';
  if (!$setup) {
    echo '<h1>Sign in</h1>', $bad, $form, '<input type="hidden" name="do" value="login" />', $user, '<label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required autofocus /><button class="btn">Sign in</button></form><p><a href="./?p=setup">Forgot the password?</a></p>';
  } elseif ($code !== '') {
    echo '<h1>Choose a password</h1>', $bad, $form, '<input type="hidden" name="do" value="setup" />', $user, '<label for="code">The code you put in admin-setup.txt</label><input id="code" name="code" type="password" autocomplete="off" required /><label for="new">New password, 12 characters or more</label><input id="new" name="new" type="password" autocomplete="new-password" minlength="12" maxlength="72" required /><label for="again">New password again</label><input id="again" name="again" type="password" autocomplete="new-password" minlength="12" maxlength="72" required /><button class="btn">Set the password</button></form>';
  } else {
    echo '<h1>', $a ? 'Choose a new password' : 'Set up the portal', '</h1>', $bad, ($p = setup_problem()) ? '<p class="say say--bad">' . h($p) . '</p>' : '',
      '<p>This proves that you own the website\'s hosting account.</p><ol><li>Sign in to GoDaddy, open cPanel, then File Manager.</li><li>Open the folder <b>gywbt-data</b>. It is beside public_html, not inside it.</li><li>Create a file called <b>admin-setup.txt</b>. Edit it, type a code of your own with 12 characters or more, and save.</li><li>Come back here within a day and reload this page.</li></ol><p><a class="btn" href="./?p=setup">I have made the file</a></p>';
  }
  if ($setup && $a) echo '<p><a href="./">Back to sign in</a></p>';
  bottom();
}

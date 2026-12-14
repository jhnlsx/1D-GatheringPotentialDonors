<?php
require_once __DIR__ . '/../includes/bootstrap.php';
$user = require_role('patient');
$pageTitle = 'Account Settings';
$error = null;
$success = flash('success');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $currentPassword = (string)($_POST['current_password'] ?? '');
    $newPassword = (string)($_POST['new_password'] ?? '');
    $confirmPassword = (string)($_POST['confirm_password'] ?? '');

    if ($currentPassword === '' || $newPassword === '' || $confirmPassword === '') {
        $error = 'Please complete all password fields.';
    } elseif (strlen($newPassword) < 10) {
        $error = 'Your new password must be at least 10 characters long.';
    } elseif (!hash_equals($newPassword, $confirmPassword)) {
        $error = 'The new password and confirmation do not match.';
    } elseif (hash_equals($currentPassword, $newPassword)) {
        $error = 'Choose a new password that is different from your current password.';
    } else {
        $stmt = $pdo->prepare('SELECT password_hash FROM users WHERE id = ? LIMIT 1');
        $stmt->execute([$user['id']]);
        $account = $stmt->fetch();

        if (!$account || !password_verify($currentPassword, $account['password_hash'])) {
            $error = 'Your current password is incorrect.';
        } else {
            $newHash = password_hash($newPassword, PASSWORD_DEFAULT);
            $update = $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?');
            $update->execute([$newHash, $user['id']]);
            session_regenerate_id(true);
            flash('success', 'Your password has been changed successfully.');
            redirect('settings.php');
        }
    }
}
require __DIR__ . '/../includes/header.php';
?>
<section class="panel form">
  <h1>Account Settings</h1>
  <p class="muted">Update your account password. Use a password that is difficult for others to guess.</p>
  <?php if ($success): ?><div class="alert"><?= e($success) ?></div><?php endif; ?>
  <?php if ($error): ?><div class="alert error"><?= e($error) ?></div><?php endif; ?>
  <form method="post" autocomplete="off">
    <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
    <div class="field">
      <label for="current_password">Current password</label>
      <input id="current_password" type="password" name="current_password" required autocomplete="current-password">
    </div>
    <div class="field">
      <label for="new_password">New password</label>
      <input id="new_password" type="password" name="new_password" minlength="10" required autocomplete="new-password">
      <small class="muted">At least 10 characters.</small>
    </div>
    <div class="field">
      <label for="confirm_password">Confirm new password</label>
      <input id="confirm_password" type="password" name="confirm_password" minlength="10" required autocomplete="new-password">
    </div>
    <button class="button" type="submit">Change Password</button>
  </form>
  <p class="small"><a href="../dashboard.php">Back to dashboard</a></p>
</section>
<?php require __DIR__ . '/../includes/footer.php'; ?>

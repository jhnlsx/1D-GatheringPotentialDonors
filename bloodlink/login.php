<?php
require_once __DIR__ . '/includes/bootstrap.php';
$pageTitle = 'Log In';
$error = null;
$success = flash('success');
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $email = filter_var(trim((string)($_POST['email'] ?? '')), FILTER_VALIDATE_EMAIL);
    $password = (string)($_POST['password'] ?? '');
    if ($email && $password !== '') {
        $stmt = $pdo->prepare('SELECT id,full_name,email,password_hash,role,status FROM users WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        $user = $stmt->fetch();
        if ($user && $user['status'] === 'active' && password_verify($password,$user['password_hash'])) {
            session_regenerate_id(true);
            unset($user['password_hash']);
            $_SESSION['user'] = $user;
            redirect('dashboard.php');
        }
    }
    $error = 'Invalid email or password, or the account is not active.';
}
require __DIR__ . '/includes/header.php';
?>
<section class="panel form"><h1>Welcome back</h1><p class="muted">Log in to your BloodLink account.</p>
<?php if($success): ?><div class="alert"><?= e($success) ?></div><?php endif; ?>
<?php if($error): ?><div class="alert error"><?= e($error) ?></div><?php endif; ?>
<form method="post"><input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
<div class="field"><label for="email">Email address</label><input id="email" type="email" name="email" required autocomplete="username"></div>
<div class="field"><label for="password">Password</label><input id="password" type="password" name="password" required autocomplete="current-password"></div>
<button class="button" type="submit">Log in</button></form>
<p class="small">New donor? <a href="register.php">Create an account</a></p></section>
<?php require __DIR__ . '/includes/footer.php'; ?>

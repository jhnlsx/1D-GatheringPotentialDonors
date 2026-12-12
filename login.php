<?php
declare(strict_types=1);
session_start();
require_once __DIR__ . '/includes/db.php';
$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = strtolower(trim($_POST['email'] ?? ''));
    $password = $_POST['password'] ?? '';
    if (filter_var($email,FILTER_VALIDATE_EMAIL) && $password !== '') {
        $stmt=$pdo->prepare('SELECT id,full_name,password_hash,role,status FROM users WHERE email=? LIMIT 1');
        $stmt->execute([$email]); $user=$stmt->fetch();
        if ($user && $user['status']==='active' && password_verify($password,$user['password_hash'])) {
            session_regenerate_id(true); $_SESSION['user_id']=(int)$user['id']; $_SESSION['user_name']=$user['full_name']; $_SESSION['role']=$user['role'];
            header('Location: dashboard.php'); exit;
        }
    }
    $error='Invalid email or password, or the account is not active.';
}
?>
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sign in</title><link rel="stylesheet" href="assets/css/app.css"></head><body><div class="auth-shell"><aside class="auth-aside"><a class="brand" href="index.php"><span class="brand-mark">♥</span><span>Potential Blood<strong>Donor Gathering System</strong></span></a><div><span class="eyebrow" style="color:#ffe0e3">WELCOME BACK</span><h1>Stay connected to the donor community.</h1><p>Sign in to manage your account and coordination information.</p></div><small>Keep your account credentials private.</small></aside><main class="auth-main"><section class="auth-card"><span class="eyebrow">ACCOUNT ACCESS</span><h2>Welcome back</h2><p class="muted">Sign in using your registered email and password.</p><?php if($error): ?><div class="alert"><?= htmlspecialchars($error,ENT_QUOTES,'UTF-8') ?></div><?php endif; ?><form method="post" action="login.php"><div class="field"><label for="email">Email address</label><input id="email" type="email" name="email" autocomplete="username" required value="<?= htmlspecialchars($_POST['email']??'',ENT_QUOTES,'UTF-8') ?>"></div><div class="field"><label for="password">Password</label><input id="password" type="password" name="password" autocomplete="current-password" required></div><button class="button button-primary form-button" type="submit">Sign in →</button></form><p class="auth-foot">New to the platform? <a href="register.php">Create an account</a></p><p class="auth-foot"><a href="index.php">← Back to home</a></p></section></main></div></body></html>
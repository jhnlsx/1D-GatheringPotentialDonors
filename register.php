<?php
declare(strict_types=1);
session_start();
require_once __DIR__ . '/includes/db.php';
$error = '';
$role = $_GET['role'] ?? $_POST['role'] ?? 'donor';
if (!in_array($role, ['donor','requester'], true)) $role = 'donor';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = trim($_POST['full_name'] ?? '');
    $email = strtolower(trim($_POST['email'] ?? ''));
    $phone = trim($_POST['phone'] ?? '');
    $password = $_POST['password'] ?? '';
    $confirm = $_POST['confirm_password'] ?? '';
    if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $phone === '') $error = 'Please complete all required fields with valid information.';
    elseif (strlen($password) < 8) $error = 'Password must be at least 8 characters.';
    elseif ($password !== $confirm) $error = 'The passwords do not match.';
    else {
        try {
            $stmt = $pdo->prepare('INSERT INTO users (full_name,email,phone,password_hash,role) VALUES (?,?,?,?,?)');
            $stmt->execute([$name,$email,$phone,password_hash($password,PASSWORD_DEFAULT),$role]);
            session_regenerate_id(true); $_SESSION['user_id']=(int)$pdo->lastInsertId(); $_SESSION['user_name']=$name; $_SESSION['role']=$role;
            header('Location: dashboard.php'); exit;
        } catch (PDOException $e) {
            $error = $e->getCode()==='23000' ? 'That email address is already registered.' : 'Registration could not be completed. Please try again.';
        }
    }
}
?>
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Create account</title><link rel="stylesheet" href="assets/css/app.css"></head><body><div class="auth-shell"><aside class="auth-aside"><a class="brand" href="index.php"><span class="brand-mark">♥</span><span>Potential Blood<strong>Donor Gathering System</strong></span></a><div><span class="eyebrow" style="color:#ffe0e3">JOIN THE COMMUNITY</span><h1>One registration can help make a connection.</h1><p>Keep your contact information accurate so coordination can happen responsibly.</p></div><small>Medical eligibility is assessed by authorized personnel.</small></aside><main class="auth-main"><section class="auth-card"><span class="eyebrow">CREATE YOUR ACCOUNT</span><h2>Get started</h2><p class="muted">Enter your details to create an account.</p><?php if($error): ?><div class="alert"><?= htmlspecialchars($error,ENT_QUOTES,'UTF-8') ?></div><?php endif; ?><form method="post" action="register.php" novalidate><input type="hidden" name="role" value="<?= htmlspecialchars($role,ENT_QUOTES,'UTF-8') ?>"><div class="field"><label for="full_name">Full name</label><input id="full_name" name="full_name" autocomplete="name" maxlength="120" required value="<?= htmlspecialchars($_POST['full_name']??'',ENT_QUOTES,'UTF-8') ?>"></div><div class="field"><label for="email">Email address</label><input id="email" type="email" name="email" autocomplete="email" required value="<?= htmlspecialchars($_POST['email']??'',ENT_QUOTES,'UTF-8') ?>"></div><div class="field"><label for="phone">Contact number</label><input id="phone" name="phone" autocomplete="tel" maxlength="30" required value="<?= htmlspecialchars($_POST['phone']??'',ENT_QUOTES,'UTF-8') ?>"></div><div class="field"><label for="password">Password (at least 8 characters)</label><input id="password" type="password" name="password" autocomplete="new-password" minlength="8" required></div><div class="field"><label for="confirm_password">Confirm password</label><input id="confirm_password" type="password" name="confirm_password" autocomplete="new-password" required></div><button class="button button-primary form-button" type="submit">Create account →</button></form><p class="auth-foot">Already registered? <a href="login.php">Sign in</a></p></section></main></div></body></html>
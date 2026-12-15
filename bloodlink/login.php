<?php
require_once __DIR__ . '/includes/bootstrap.php';

$pageTitle = 'Login';
$error = null;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();

    $role = (string)($_POST['role'] ?? '');
    $email = filter_var(trim((string)($_POST['email'] ?? '')), FILTER_VALIDATE_EMAIL);
    $password = (string)($_POST['password'] ?? '');

    if (!$email || $password === '' || !in_array($role, ['patient', 'donor', 'admin'], true)) {
        $error = 'Please enter your account type, email, and password.';
    } else {
        $stmt = $pdo->prepare('SELECT id, full_name, contact_number, email, password_hash, role, status FROM users WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        $account = $stmt->fetch();

        if ($account && $account['status'] === 'active' && $account['role'] === $role && password_verify($password, $account['password_hash'])) {
            session_regenerate_id(true);
            unset($account['password_hash']);
            $_SESSION['user'] = $account;

            $pdo->prepare('INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)')
                ->execute([$account['id'], 'user_login', 'Successful login']);

            if ($role === 'admin') {
                redirect(APP_BASE_URL . '/admin/dashboard.php');
            }
            redirect(APP_BASE_URL . '/dashboard.php');
        }

        $error = 'The account details are incorrect, or the account is not active.';
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#c51e2b">
    <title>GPBD | Login</title>
    <link rel="stylesheet" href="../login.css">
</head>
<body>
    <header class="header">
        <a href="index.php" class="logo">GPBD</a>
        <span class="header-text">Gathering Potential Blood Donors</span>
    </header>

    <main class="login-container">
        <section class="login-card">
            <div class="login-heading">
                <div class="logo-icon">G</div>
                <h1>Welcome Back!</h1>
                <p>Login to your GPBD account</p>
            </div>

            <?php if ($error): ?>
                <p class="message" role="alert" style="color:#c51e2b"><?= e($error) ?></p>
            <?php endif; ?>

            <?php if ($notice = flash('success')): ?>
                <p class="message" role="status" style="color:#198754"><?= e($notice) ?></p>
            <?php endif; ?>

            <form method="post" action="login.php">
                <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">

                <div class="form-group">
                    <label for="role">Login As</label>
                    <select id="role" name="role" required>
                        <option value="">Select your account type</option>
                        <option value="patient">Patient</option>
                        <option value="donor">Donor</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>

                <div class="form-group">
                    <label for="email">Email Address</label>
                    <input type="email" id="email" name="email" placeholder="Enter your email" autocomplete="username" required value="<?= e($_POST['email'] ?? '') ?>">
                </div>

                <div class="form-group">
                    <label for="password">Password</label>
                    <input type="password" id="password" name="password" placeholder="Enter your password" autocomplete="current-password" required>
                </div>

                <div class="form-options">
                    <span class="remember">Secure account login</span>
                    <a href="../fpassword.html">Forgot Password?</a>
                </div>

                <button type="submit" class="login-btn">Login to Account</button>
            </form>

            <div class="register-link">
                Don't have an account?
                <a href="register.php">Create Account</a>
            </div>

            <a href="index.php" class="back-home">← Back to Home</a>
        </section>

        <section class="login-info">
            <span class="info-label">GPBD SYSTEM</span>
            <h2>Connecting Donors.<br>Saving Lives.</h2>
            <p>A platform that connects potential blood donors with patients who need blood assistance.</p>
            <div class="info-line"></div>
            <p class="info-bottom">Together, we can make a difference.</p>
        </section>
    </main>

    <footer>© <span id="currentYear"><?= date('Y') ?></span> GPBD. All Rights Reserved.</footer>
</body>
</html>

<?php
declare(strict_types=1);
require_once __DIR__ . '/../includes/api.php';

$action = $_GET['action'] ?? '';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['success' => false, 'message' => 'Method not allowed.'], 405);
}
require_csrf();
$data = request_data();

if ($action === 'request') {
    $email = strtolower(trim((string)($data['email'] ?? '')));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        json_response(['success' => false, 'message' => 'Enter a valid email address.'], 422);
    }

    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ? AND status = 'active' LIMIT 1");
    $stmt->execute([$email]);
    $account = $stmt->fetch();
    $accountType = 'user';

    if (!$account) {
        $stmt = $pdo->prepare("SELECT id FROM administrators WHERE email = ? AND status = 'active' LIMIT 1");
        $stmt->execute([$email]);
        $account = $stmt->fetch();
        $accountType = 'admin';
    }

    if ($account) {
        $recent = $pdo->prepare(
            "SELECT COUNT(*) FROM password_resets
             WHERE account_type = ? AND account_id = ?
               AND created_at > DATE_SUB(NOW(), INTERVAL 15 MINUTE)"
        );
        $recent->execute([$accountType, $account['id']]);

        if ((int)$recent->fetchColumn() < 3) {
            $token = bin2hex(random_bytes(32));
            $tokenHash = hash('sha256', $token);
            $expiresAt = date('Y-m-d H:i:s', time() + 1800);

            $insert = $pdo->prepare(
                "INSERT INTO password_resets (account_type, account_id, token_hash, expires_at)
                 VALUES (?, ?, ?, ?)"
            );
            $insert->execute([$accountType, $account['id'], $tokenHash, $expiresAt]);

            $appUrl = rtrim((string)(getenv('APP_URL') ?: ''), '/');
            $mailFrom = trim((string)(getenv('MAIL_FROM') ?: ''));

            if ($appUrl !== '' && filter_var($mailFrom, FILTER_VALIDATE_EMAIL)) {
                $resetUrl = $appUrl . '/reset-password.html?token=' . urlencode($token);
                $subject = 'BloodLink password reset';
                $message = "A password reset was requested for your BloodLink account.\n\n"
                    . "Use this one-time link within 30 minutes:\n" . $resetUrl
                    . "\n\nIf you did not request this, you can ignore this email.";
                $headers = "From: BloodLink <{$mailFrom}>\r\n"
                    . "Content-Type: text/plain; charset=UTF-8\r\n";

                if (!mail($email, $subject, $message, $headers)) {
                    $delete = $pdo->prepare("DELETE FROM password_resets WHERE token_hash = ?");
                    $delete->execute([$tokenHash]);
                    error_log('BloodLink password reset email could not be sent. Configure PHP mail/SMTP.');
                }
            } else {
                $delete = $pdo->prepare("DELETE FROM password_resets WHERE token_hash = ?");
                $delete->execute([$tokenHash]);
                error_log('BloodLink password reset is unavailable until APP_URL and MAIL_FROM are configured.');
            }
        }
    }

    // The same response is returned whether or not an account exists.
    json_response([
        'success' => true,
        'message' => 'If an active account matches that email address and email delivery is configured, a password reset link will be sent.'
    ], 202);
}

if ($action === 'reset') {
    $token = trim((string)($data['token'] ?? ''));
    $password = (string)($data['password'] ?? '');
    $confirm = (string)($data['confirm_password'] ?? '');

    if (!preg_match('/^[a-f0-9]{64}$/', $token) ||
        strlen($password) < 10 || $password !== $confirm) {
        json_response(['success' => false, 'message' => 'The reset link or new password is invalid. Use a password of at least 10 characters and make sure both fields match.'], 422);
    }

    $tokenHash = hash('sha256', $token);
    $stmt = $pdo->prepare(
        "SELECT id, account_type, account_id
         FROM password_resets
         WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW()
         LIMIT 1"
    );
    $stmt->execute([$tokenHash]);
    $reset = $stmt->fetch();

    if (!$reset) {
        json_response(['success' => false, 'message' => 'This password reset link is invalid or has expired. Request a new one.'], 410);
    }

    try {
        $pdo->beginTransaction();
        $newHash = password_hash($password, PASSWORD_DEFAULT);

        if ($reset['account_type'] === 'admin') {
            $update = $pdo->prepare("UPDATE administrators SET password_hash = ? WHERE id = ?");
        } else {
            $update = $pdo->prepare("UPDATE users SET password_hash = ? WHERE id = ?");
        }
        $update->execute([$newHash, $reset['account_id']]);

        $mark = $pdo->prepare("UPDATE password_resets SET used_at = NOW() WHERE id = ?");
        $mark->execute([$reset['id']]);

        $invalidate = $pdo->prepare(
            "UPDATE password_resets SET used_at = NOW()
             WHERE account_type = ? AND account_id = ? AND used_at IS NULL"
        );
        $invalidate->execute([$reset['account_type'], $reset['account_id']]);

        record_activity($pdo, $reset['account_type'], (int)$reset['account_id'],
            'password_reset_completed', $reset['account_type'], (int)$reset['account_id']);
        $pdo->commit();

        json_response(['success' => true, 'message' => 'Your password has been reset. You can now log in.']);
    } catch (Throwable $exception) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        error_log('BloodLink password reset error: ' . $exception->getMessage());
        json_response(['success' => false, 'message' => 'The password could not be reset. Please request a new link.'], 500);
    }
}

json_response(['success' => false, 'message' => 'Unknown password reset action.'], 404);

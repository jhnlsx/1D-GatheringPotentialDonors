<?php
declare(strict_types=1);
require_once __DIR__ . '/../includes/api.php';

$account = require_account($pdo);
$action = $_GET['action'] ?? '';

if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'profile') {
    if ($account['account_type'] === 'admin') {
        $stmt = $pdo->prepare("SELECT id, full_name, email, status FROM administrators WHERE id = ?");
    } else {
        $stmt = $pdo->prepare("SELECT id, full_name, email, phone, role, status FROM users WHERE id = ?");
    }
    $stmt->execute([$account['account_id']]);
    json_response(['success' => true, 'profile' => $stmt->fetch()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $action === 'profile') {
    require_csrf();
    $data = request_data();
    $name = trim((string)($data['full_name'] ?? ''));

    if ($name === '' || mb_strlen($name) > 150) {
        json_response(['success' => false, 'message' => 'Enter a valid full name.'], 422);
    }

    if ($account['account_type'] === 'admin') {
        $email = strtolower(trim((string)($data['email'] ?? '')));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 190) {
            json_response(['success' => false, 'message' => 'Enter a valid email address.'], 422);
        }
        $duplicate = $pdo->prepare(
            "SELECT id FROM administrators WHERE email = ? AND id <> ?
             UNION SELECT id FROM users WHERE email = ? LIMIT 1"
        );
        $duplicate->execute([$email, $account['account_id'], $email]);
        if ($duplicate->fetch()) {
            json_response(['success' => false, 'message' => 'That email address is already in use.'], 409);
        }
        $stmt = $pdo->prepare("UPDATE administrators SET full_name = ?, email = ? WHERE id = ?");
        $stmt->execute([$name, $email, $account['account_id']]);
        record_activity($pdo, 'admin', $account['account_id'], 'admin_profile_updated', 'admin', $account['account_id']);
        json_response(['success' => true, 'message' => 'Administrator profile updated.']);
    }

    $phone = trim((string)($data['phone'] ?? ''));
    if ($phone === '' || mb_strlen($phone) > 30) {
        json_response(['success' => false, 'message' => 'Enter a valid contact number.'], 422);
    }
    $stmt = $pdo->prepare("UPDATE users SET full_name = ?, phone = ? WHERE id = ?");
    $stmt->execute([$name, $phone, $account['account_id']]);
    record_activity($pdo, 'user', $account['account_id'], 'account_profile_updated', 'user', $account['account_id']);
    json_response(['success' => true, 'message' => 'Your account profile has been updated.']);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $action === 'password') {
    require_csrf();
    $data = request_data();
    $current = (string)($data['current_password'] ?? '');
    $new = (string)($data['new_password'] ?? '');
    $confirm = (string)($data['confirm_password'] ?? '');

    if (strlen($new) < 10 || $new !== $confirm) {
        json_response(['success' => false, 'message' => 'Your new password must contain at least 10 characters and both new password fields must match.'], 422);
    }

    if ($account['account_type'] === 'admin') {
        $stmt = $pdo->prepare("SELECT password_hash FROM administrators WHERE id = ?");
    } else {
        $stmt = $pdo->prepare("SELECT password_hash FROM users WHERE id = ?");
    }
    $stmt->execute([$account['account_id']]);
    $hash = $stmt->fetchColumn();

    if (!$hash || !password_verify($current, $hash)) {
        json_response(['success' => false, 'message' => 'Your current password is incorrect.'], 403);
    }

    $newHash = password_hash($new, PASSWORD_DEFAULT);
    if ($account['account_type'] === 'admin') {
        $stmt = $pdo->prepare("UPDATE administrators SET password_hash = ? WHERE id = ?");
    } else {
        $stmt = $pdo->prepare("UPDATE users SET password_hash = ? WHERE id = ?");
    }
    $stmt->execute([$newHash, $account['account_id']]);

    record_activity($pdo, $account['account_type'], $account['account_id'], 'password_changed', $account['account_type'], $account['account_id']);
    json_response(['success' => true, 'message' => 'Your password has been changed successfully.']);
}

json_response(['success' => false, 'message' => 'Unknown account action.'], 404);

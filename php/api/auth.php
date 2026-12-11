<?php
declare(strict_types=1);
require_once __DIR__ . '/../includes/api.php';

$action = $_GET['action'] ?? '';
if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'csrf') {
    json_response(['success' => true, 'csrf_token' => csrf_token()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'me') {
    $account = require_account($pdo);
    json_response([
        'success' => true,
        'account' => [
            'id' => $account['account_id'],
            'name' => $account['full_name'],
            'email' => $account['email'],
            'phone' => $account['phone'] ?? null,
            'role' => $account['role'],
            'account_type' => $account['account_type'],
        ],
    ]);
}

require_method('POST');
require_csrf();
$data = request_data();

if ($action === 'register') {
    $name = trim((string)($data['full_name'] ?? ''));
    $email = strtolower(trim((string)($data['email'] ?? '')));
    $phone = trim((string)($data['phone'] ?? ''));
    $password = (string)($data['password'] ?? '');
    $confirm = (string)($data['confirm_password'] ?? '');
    $role = (string)($data['role'] ?? 'donor');
    $privacyConsent = (string)($data['privacy_consent'] ?? '');

    if ($name === '' || mb_strlen($name) > 150 ||
        !filter_var($email, FILTER_VALIDATE_EMAIL) ||
        mb_strlen($email) > 190 || $phone === '' || mb_strlen($phone) > 30) {
        json_response(['success' => false, 'message' => 'Please provide valid name, email, and contact number.'], 422);
    }

    if (!in_array($privacyConsent, ['1', 'true'], true)) {
        json_response(['success' => false, 'message' => 'Please review and accept the privacy notice before creating an account.'], 422);
    }

    if (!in_array($role, ['donor', 'user'], true)) {
        json_response(['success' => false, 'message' => 'Invalid account type.'], 422);
    }

    if (strlen($password) < 10 || $password !== $confirm) {
        json_response(['success' => false, 'message' => 'Use a password with at least 10 characters and make sure both password fields match.'], 422);
    }

    $bloodType = strtoupper(trim((string)($data['blood_type'] ?? '')));
    $address = trim((string)($data['address'] ?? ''));
    $municipality = trim((string)($data['municipality'] ?? ''));
    $province = trim((string)($data['province'] ?? 'Occidental Mindoro'));

    if ($role === 'donor' &&
        (!valid_blood_type($bloodType) || $address === '' || $municipality === '')) {
        json_response(['success' => false, 'message' => 'Donor registration requires a valid blood type, address, and municipality.'], 422);
    }

    $check = $pdo->prepare(
        "SELECT email FROM users WHERE email = ?
         UNION SELECT email FROM administrators WHERE email = ? LIMIT 1"
    );
    $check->execute([$email, $email]);
    if ($check->fetch()) {
        json_response(['success' => false, 'message' => 'An account with this email address already exists.'], 409);
    }

    try {
        $pdo->beginTransaction();

        $insert = $pdo->prepare(
            "INSERT INTO users (role, full_name, email, phone, password_hash, privacy_consent_at)
             VALUES (?, ?, ?, ?, ?, NOW())"
        );
        $insert->execute([$role, $name, $email, $phone, password_hash($password, PASSWORD_DEFAULT)]);
        $userId = (int)$pdo->lastInsertId();

        if ($role === 'donor') {
            $donor = $pdo->prepare(
                "INSERT INTO donors (user_id, blood_type, address, municipality, province)
                 VALUES (?, ?, ?, ?, ?)"
            );
            $donor->execute([$userId, $bloodType, $address, $municipality, $province]);
            $donorId = (int)$pdo->lastInsertId();

            $availability = $pdo->prepare(
                "INSERT INTO donor_availability (donor_id, status) VALUES (?, 'unavailable')"
            );
            $availability->execute([$donorId]);
        }

        record_activity($pdo, 'user', $userId, 'account_registered', 'user', $userId, 'New ' . $role . ' account registered.');
        $pdo->commit();

        json_response([
            'success' => true,
            'message' => 'Account created successfully. Please log in to continue.',
            'redirect' => '../login.html',
        ], 201);
    } catch (Throwable $exception) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        error_log('BloodLink registration error: ' . $exception->getMessage());
        json_response(['success' => false, 'message' => 'Registration could not be completed. Please try again.'], 500);
    }
}

if ($action === 'login') {
    $email = strtolower(trim((string)($data['email'] ?? '')));
    $password = (string)($data['password'] ?? '');

    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
        json_response(['success' => false, 'message' => 'Enter your email address and password.'], 422);
    }

    $stmt = $pdo->prepare(
        "SELECT id, role, full_name, email, password_hash, status
         FROM users WHERE email = ? LIMIT 1"
    );
    $stmt->execute([$email]);
    $account = $stmt->fetch();
    $type = 'user';

    if (!$account) {
        $stmt = $pdo->prepare(
            "SELECT id, full_name, email, password_hash, status
             FROM administrators WHERE email = ? LIMIT 1"
        );
        $stmt->execute([$email]);
        $account = $stmt->fetch();
        $type = 'admin';
    }

    if (!$account || $account['status'] !== 'active' ||
        !password_verify($password, $account['password_hash'])) {
        json_response(['success' => false, 'message' => 'The email address or password is incorrect.'], 401);
    }

    session_regenerate_id(true);
    $_SESSION = [
        'account_type' => $type,
        'account_id' => (int)$account['id'],
        'csrf_token' => bin2hex(random_bytes(32)),
    ];

    record_activity($pdo, $type, (int)$account['id'], 'login', $type,
        (int)$account['id'], 'Account signed in.');

    $role = $type === 'admin' ? 'admin' : $account['role'];
    $redirects = [
        'donor' => '../donor/dashboard.html',
        'user' => '../user/dashboard.html',
        'admin' => '../admin/dashboard.html',
    ];

    json_response([
        'success' => true,
        'message' => 'Login successful.',
        'role' => $role,
        'redirect' => $redirects[$role],
        'csrf_token' => $_SESSION['csrf_token'],
    ]);
}

if ($action === 'logout') {
    $account = require_account($pdo);
    record_activity($pdo, $account['account_type'], $account['account_id'],
        'logout', $account['account_type'], $account['account_id'], 'Account signed out.');
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'],
            $params['domain'] ?? '', $params['secure'], $params['httponly']);
    }
    session_destroy();
    json_response(['success' => true, 'message' => 'You have been logged out.', 'redirect' => '../login.html']);
}

json_response(['success' => false, 'message' => 'Unknown authentication action.'], 404);

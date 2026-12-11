<?php
declare(strict_types=1);

if (session_status() !== PHP_SESSION_ACTIVE) {
    $isHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    session_name('BLOODLINKSESSID');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    session_start();
}

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Cache-Control: no-store, private');

function json_response(array $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    require_once __DIR__ . '/../config/database.php';
} catch (Throwable $exception) {
    error_log('BloodLink database connection failed: ' . $exception->getMessage());
    json_response(['success' => false, 'message' => 'The service is temporarily unavailable.'], 503);
}

function request_data(): array
{
    $raw = file_get_contents('php://input');
    if ($raw !== false && trim($raw) !== '') {
        $decoded = json_decode($raw, true);
        if (is_array($decoded)) {
            return $decoded;
        }
    }
    return $_POST;
}

function require_method(string ...$methods): void
{
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if (!in_array($method, $methods, true)) {
        header('Allow: ' . implode(', ', $methods));
        json_response(['success' => false, 'message' => 'Method not allowed.'], 405);
    }
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function require_csrf(): void
{
    $provided = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if ($provided === '' || empty($_SESSION['csrf_token']) ||
        !hash_equals($_SESSION['csrf_token'], $provided)) {
        json_response(['success' => false, 'message' => 'Your session security token is invalid. Refresh the page and try again.'], 419);
    }
}

function require_account(PDO $pdo, array $allowedRoles = []): array
{
    $type = $_SESSION['account_type'] ?? null;
    $id = filter_var($_SESSION['account_id'] ?? null, FILTER_VALIDATE_INT);

    if (!$type || !$id || !in_array($type, ['user', 'admin'], true)) {
        json_response(['success' => false, 'message' => 'Please log in to continue.'], 401);
    }

    if ($type === 'admin') {
        $stmt = $pdo->prepare("SELECT id, full_name, email, status FROM administrators WHERE id = ? LIMIT 1");
        $stmt->execute([$id]);
        $account = $stmt->fetch();
        $role = 'admin';
    } else {
        $stmt = $pdo->prepare("SELECT id, role, full_name, email, phone, status FROM users WHERE id = ? LIMIT 1");
        $stmt->execute([$id]);
        $account = $stmt->fetch();
        $role = $account['role'] ?? '';
    }

    if (!$account || $account['status'] !== 'active') {
        $_SESSION = [];
        session_regenerate_id(true);
        json_response(['success' => false, 'message' => 'This account is unavailable. Please contact the system administrator.'], 403);
    }

    if ($allowedRoles && !in_array($role, $allowedRoles, true)) {
        json_response(['success' => false, 'message' => 'You do not have permission to access this resource.'], 403);
    }

    $account['account_type'] = $type;
    $account['account_id'] = (int)$id;
    $account['role'] = $role;
    return $account;
}

function record_activity(PDO $pdo, string $actorType, ?int $actorId, string $action,
                         ?string $entityType = null, ?int $entityId = null,
                         ?string $description = null): void
{
    $stmt = $pdo->prepare(
        "INSERT INTO activity_logs (actor_type, actor_id, action, entity_type, entity_id, description)
         VALUES (?, ?, ?, ?, ?, ?)"
    );
    $stmt->execute([$actorType, $actorId, $action, $entityType, $entityId, $description]);
}

function create_notification(PDO $pdo, string $recipientType, int $recipientId,
                             string $title, string $message): void
{
    $stmt = $pdo->prepare(
        "INSERT INTO notifications (recipient_type, recipient_id, title, message)
         VALUES (?, ?, ?, ?)"
    );
    $stmt->execute([$recipientType, $recipientId, $title, $message]);
}

function valid_blood_type(string $bloodType): bool
{
    return in_array($bloodType, ['A+','A-','B+','B-','AB+','AB-','O+','O-'], true);
}

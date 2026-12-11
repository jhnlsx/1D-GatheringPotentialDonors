<?php
declare(strict_types=1);
require_once __DIR__ . '/../includes/api.php';

$account = require_account($pdo);
$recipientType = $account['account_type'];
$recipientId = $account['account_id'];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $limit = filter_var($_GET['limit'] ?? 30, FILTER_VALIDATE_INT);
    $limit = max(1, min(100, $limit === false ? 30 : $limit));

    $stmt = $pdo->prepare(
        "SELECT id, title, message, is_read, created_at
         FROM notifications
         WHERE recipient_type = ? AND recipient_id = ?
         ORDER BY created_at DESC, id DESC
         LIMIT {$limit}"
    );
    $stmt->execute([$recipientType, $recipientId]);
    $items = $stmt->fetchAll();

    $count = $pdo->prepare(
        "SELECT COUNT(*) FROM notifications
         WHERE recipient_type = ? AND recipient_id = ? AND is_read = 0"
    );
    $count->execute([$recipientType, $recipientId]);

    json_response(['success' => true, 'unread_count' => (int)$count->fetchColumn(), 'notifications' => $items]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_GET['action'] ?? '') === 'read') {
    require_csrf();
    $data = request_data();
    $id = filter_var($data['id'] ?? null, FILTER_VALIDATE_INT);
    if (!$id) {
        json_response(['success' => false, 'message' => 'Invalid notification.'], 422);
    }

    $stmt = $pdo->prepare(
        "UPDATE notifications SET is_read = 1
         WHERE id = ? AND recipient_type = ? AND recipient_id = ?"
    );
    $stmt->execute([$id, $recipientType, $recipientId]);
    json_response(['success' => true, 'message' => 'Notification updated.']);
}

json_response(['success' => false, 'message' => 'Unknown notification action.'], 404);

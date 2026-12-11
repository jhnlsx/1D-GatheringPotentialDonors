<?php
declare(strict_types=1);
require_once __DIR__ . '/../includes/api.php';

require_account($pdo, ['admin']);

$page = max(1, (int)($_GET['page'] ?? 1));
$perPage = 30;
$offset = ($page - 1) * $perPage;

$total = (int)$pdo->query("SELECT COUNT(*) FROM activity_logs")->fetchColumn();
$stmt = $pdo->prepare(
    "SELECT id, actor_type, actor_id, action, entity_type, entity_id,
            description, created_at
     FROM activity_logs
     ORDER BY created_at DESC, id DESC
     LIMIT {$perPage} OFFSET {$offset}"
);
$stmt->execute();

json_response([
    'success' => true,
    'logs' => $stmt->fetchAll(),
    'pagination' => [
        'page' => $page,
        'per_page' => $perPage,
        'total' => $total,
        'pages' => (int)ceil($total / $perPage),
    ],
]);

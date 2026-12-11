<?php
declare(strict_types=1);
require_once __DIR__ . '/../includes/api.php';

require_account($pdo, ['admin']);
$requestId = filter_var($_GET['request_id'] ?? null, FILTER_VALIDATE_INT);
if (!$requestId) {
    json_response(['success' => false, 'message' => 'A valid blood request ID is required.'], 422);
}

$stmt = $pdo->prepare(
    "SELECT id, blood_type, municipality, status
     FROM blood_requests WHERE id = ? LIMIT 1"
);
$stmt->execute([$requestId]);
$request = $stmt->fetch();
if (!$request) {
    json_response(['success' => false, 'message' => 'Blood request not found.'], 404);
}

$stmt = $pdo->prepare(
    "SELECT d.id AS donor_id, u.full_name, u.phone,
            d.blood_type, d.municipality, d.province,
            a.status AS availability, a.last_confirmed_at
     FROM donors d
     INNER JOIN users u ON u.id = d.user_id AND u.status = 'active'
     INNER JOIN donor_availability a ON a.donor_id = d.id
     WHERE d.blood_type = ?
       AND d.municipality = ?
       AND a.status = 'available'
     ORDER BY a.last_confirmed_at DESC, u.full_name ASC"
);
$stmt->execute([$request['blood_type'], $request['municipality']]);

json_response([
    'success' => true,
    'request' => $request,
    'matching_potential_donors' => $stmt->fetchAll(),
    'notice' => 'This is a preliminary administrative coordination list only. Blood compatibility, donor eligibility, screening, and collection must be confirmed by qualified medical personnel.'
]);

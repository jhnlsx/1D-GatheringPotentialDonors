<?php
declare(strict_types=1);
require_once __DIR__ . '/../includes/api.php';

$account = require_account($pdo, ['donor']);
$action = $_GET['action'] ?? 'profile';

$donorStmt = $pdo->prepare("SELECT id FROM donors WHERE user_id = ? LIMIT 1");
$donorStmt->execute([$account['account_id']]);
$donorId = (int)$donorStmt->fetchColumn();
if (!$donorId) {
    json_response(['success' => false, 'message' => 'Donor profile was not found.'], 404);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'profile') {
    $stmt = $pdo->prepare(
        "SELECT u.full_name, u.email, u.phone, d.date_of_birth, d.blood_type,
                d.address, d.municipality, d.province,
                COALESCE(a.status, 'unavailable') AS availability,
                a.last_confirmed_at
         FROM users u
         INNER JOIN donors d ON d.user_id = u.id
         LEFT JOIN donor_availability a ON a.donor_id = d.id
         WHERE u.id = ?"
    );
    $stmt->execute([$account['account_id']]);
    json_response(['success' => true, 'profile' => $stmt->fetch()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'history') {
    // Create one database notification for each scheduled donation occurring within the next 3 days.
    $upcoming = $pdo->prepare(
        "SELECT id, donation_date, facility_name
         FROM donation_records
         WHERE donor_id = ? AND status = 'scheduled'
           AND donation_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 3 DAY)"
    );
    $upcoming->execute([$donorId]);
    foreach ($upcoming->fetchAll() as $reminder) {
        $needle = '%#' . $reminder['id'] . '%';
        $exists = $pdo->prepare(
            "SELECT id FROM notifications
             WHERE recipient_type = 'user' AND recipient_id = ?
               AND title = 'Upcoming donation reminder' AND message LIKE ?
             LIMIT 1"
        );
        $exists->execute([$account['account_id'], $needle]);
        if (!$exists->fetchColumn()) {
            create_notification(
                $pdo,
                'user',
                $account['account_id'],
                'Upcoming donation reminder',
                'Your scheduled donation record #' . $reminder['id'] . ' is dated ' .
                $reminder['donation_date'] . ' at ' . $reminder['facility_name'] . '. Please confirm details with the authorized facility.'
            );
        }
    }
    $stmt = $pdo->prepare(
        "SELECT id, donation_date, units_collected, facility_name, status, notes
         FROM donation_records WHERE donor_id = ?
         ORDER BY donation_date DESC, id DESC"
    );
    $stmt->execute([$donorId]);
    json_response(['success' => true, 'records' => $stmt->fetchAll()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $action === 'profile') {
    require_csrf();
    $data = request_data();
    $name = trim((string)($data['full_name'] ?? ''));
    $phone = trim((string)($data['phone'] ?? ''));
    $address = trim((string)($data['address'] ?? ''));
    $municipality = trim((string)($data['municipality'] ?? ''));
    $province = trim((string)($data['province'] ?? ''));

    if ($name === '' || $phone === '' || $address === '' || $municipality === '' ||
        mb_strlen($name) > 150 || mb_strlen($phone) > 30 ||
        mb_strlen($address) > 255 || mb_strlen($municipality) > 100 ||
        mb_strlen($province) > 100) {
        json_response(['success' => false, 'message' => 'Please complete the required profile fields.'], 422);
    }

    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare("UPDATE users SET full_name = ?, phone = ? WHERE id = ?");
        $stmt->execute([$name, $phone, $account['account_id']]);

        $stmt = $pdo->prepare(
            "UPDATE donors SET address = ?, municipality = ?, province = ? WHERE id = ?"
        );
        $stmt->execute([$address, $municipality, $province, $donorId]);

        record_activity($pdo, 'user', $account['account_id'], 'donor_profile_updated', 'donor', $donorId);
        $pdo->commit();
        json_response(['success' => true, 'message' => 'Your profile has been updated.']);
    } catch (Throwable $exception) {
        $pdo->rollBack();
        error_log('BloodLink donor profile error: ' . $exception->getMessage());
        json_response(['success' => false, 'message' => 'Profile update failed.'], 500);
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $action === 'availability') {
    require_csrf();
    $data = request_data();
    $status = (string)($data['status'] ?? '');
    $note = trim((string)($data['note'] ?? ''));

    if (!in_array($status, ['available','unavailable','temporarily_unavailable'], true) ||
        mb_strlen($note) > 255) {
        json_response(['success' => false, 'message' => 'Choose a valid availability status.'], 422);
    }

    $stmt = $pdo->prepare(
        "INSERT INTO donor_availability (donor_id, status, donor_note, last_confirmed_at)
         VALUES (?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE status = VALUES(status),
             donor_note = VALUES(donor_note), last_confirmed_at = NOW()"
    );
    $stmt->execute([$donorId, $status, $note !== '' ? $note : null]);

    record_activity($pdo, 'user', $account['account_id'], 'donor_availability_updated', 'donor', $donorId, $status);
    json_response(['success' => true, 'message' => 'Your availability has been updated.']);
}


if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'schedule-requests') {
    $stmt = $pdo->prepare(
        "SELECT id, preferred_date, preferred_facility, message, status,
                created_at, reviewed_at
         FROM donor_schedule_requests
         WHERE donor_id = ?
         ORDER BY created_at DESC, id DESC"
    );
    $stmt->execute([$donorId]);
    json_response(['success' => true, 'schedule_requests' => $stmt->fetchAll()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $action === 'schedule-request') {
    require_csrf();
    $data = request_data();
    $date = trim((string)($data['preferred_date'] ?? ''));
    $facility = trim((string)($data['preferred_facility'] ?? ''));
    $message = trim((string)($data['message'] ?? ''));
    $dateObject = DateTime::createFromFormat('Y-m-d', $date);

    if (!$dateObject || $dateObject->format('Y-m-d') !== $date ||
        $date < date('Y-m-d') || $date > date('Y-m-d', strtotime('+1 year')) ||
        $facility === '' || mb_strlen($facility) > 180 || mb_strlen($message) > 1000) {
        json_response(['success' => false, 'message' => 'Choose a valid future date and enter a facility name.'], 422);
    }

    $stmt = $pdo->prepare(
        "INSERT INTO donor_schedule_requests (donor_id, preferred_date, preferred_facility, message)
         VALUES (?, ?, ?, ?)"
    );
    $stmt->execute([$donorId, $date, $facility, $message !== '' ? $message : null]);
    $scheduleId = (int)$pdo->lastInsertId();

    $admins = $pdo->query("SELECT id FROM administrators WHERE status = 'active'")->fetchAll(PDO::FETCH_COLUMN);
    foreach ($admins as $adminId) {
        create_notification(
            $pdo,
            'admin',
            (int)$adminId,
            'New donor schedule request',
            $account['full_name'] . ' submitted donor schedule request #' . $scheduleId . '.'
        );
    }

    record_activity($pdo, 'user', $account['account_id'], 'donor_schedule_requested', 'donor_schedule_request', $scheduleId);
    json_response(['success' => true, 'message' => 'Your schedule request has been submitted for administrator review.'], 201);
}

json_response(['success' => false, 'message' => 'Unknown donor action.'], 404);

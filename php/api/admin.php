<?php
declare(strict_types=1);
require_once __DIR__ . '/../includes/api.php';

$admin = require_account($pdo, ['admin']);
$action = $_GET['action'] ?? 'dashboard';

if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'dashboard') {
    $stats = [];
    $stats['total_donors'] = (int)$pdo->query("SELECT COUNT(*) FROM donors")->fetchColumn();
    $stats['total_users'] = (int)$pdo->query("SELECT COUNT(*) FROM users WHERE role = 'user'")->fetchColumn();
    $stats['total_blood_requests'] = (int)$pdo->query("SELECT COUNT(*) FROM blood_requests")->fetchColumn();
    $stats['available_donors'] = (int)$pdo->query("SELECT COUNT(*) FROM donor_availability a INNER JOIN donors d ON d.id = a.donor_id INNER JOIN users u ON u.id = d.user_id AND u.status = 'active' WHERE a.status = 'available'")->fetchColumn();
    $stats['pending_requests'] = (int)$pdo->query("SELECT COUNT(*) FROM blood_requests WHERE status = 'pending'")->fetchColumn();
    $stats['fulfilled_requests'] = (int)$pdo->query("SELECT COUNT(*) FROM blood_requests WHERE status = 'fulfilled'")->fetchColumn();

    $bloodTypes = $pdo->query(
        "SELECT d.blood_type, COUNT(*) AS total
         FROM donors d
         INNER JOIN users u ON u.id = d.user_id AND u.status = 'active'
         GROUP BY d.blood_type ORDER BY d.blood_type"
    )->fetchAll();

    $recent = $pdo->query(
        "SELECT br.id, p.full_name AS patient_name, br.blood_type,
                br.units_requested, br.hospital_name, br.urgency,
                br.status, br.created_at
         FROM blood_requests br
         INNER JOIN patients p ON p.id = br.patient_id
         ORDER BY br.created_at DESC LIMIT 8"
    )->fetchAll();

    json_response(['success' => true, 'stats' => $stats, 'donors_by_blood_type' => $bloodTypes, 'recent_requests' => $recent]);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'donors') {
    $search = trim((string)($_GET['search'] ?? ''));
    $bloodType = strtoupper(trim((string)($_GET['blood_type'] ?? '')));
    $availability = trim((string)($_GET['availability'] ?? ''));
    $page = max(1, (int)($_GET['page'] ?? 1));
    $perPage = 15;
    $offset = ($page - 1) * $perPage;

    $where = ["u.status = 'active'"];
    $params = [];
    if ($search !== '') {
        $where[] = "(u.full_name LIKE ? OR u.email LIKE ? OR d.municipality LIKE ?)";
        $term = '%' . $search . '%';
        array_push($params, $term, $term, $term);
    }
    if (valid_blood_type($bloodType)) {
        $where[] = "d.blood_type = ?";
        $params[] = $bloodType;
    }
    if (in_array($availability, ['available','unavailable','temporarily_unavailable'], true)) {
        $where[] = "COALESCE(a.status, 'unavailable') = ?";
        $params[] = $availability;
    }
    $filterSql = implode(' AND ', $where);

    $count = $pdo->prepare(
        "SELECT COUNT(*) FROM donors d
         INNER JOIN users u ON u.id = d.user_id
         LEFT JOIN donor_availability a ON a.donor_id = d.id
         WHERE {$filterSql}"
    );
    $count->execute($params);
    $total = (int)$count->fetchColumn();

    $stmt = $pdo->prepare(
        "SELECT d.id AS donor_id, u.id AS user_id, u.full_name, u.email,
                u.phone, d.blood_type, d.municipality, d.province,
                COALESCE(a.status, 'unavailable') AS availability,
                a.last_confirmed_at
         FROM donors d
         INNER JOIN users u ON u.id = d.user_id
         LEFT JOIN donor_availability a ON a.donor_id = d.id
         WHERE {$filterSql}
         ORDER BY u.full_name ASC
         LIMIT {$perPage} OFFSET {$offset}"
    );
    $stmt->execute($params);
    json_response(['success' => true, 'donors' => $stmt->fetchAll(), 'pagination' => [
        'page' => $page, 'per_page' => $perPage, 'total' => $total,
        'pages' => (int)ceil($total / $perPage)
    ]]);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'users') {
    $search = trim((string)($_GET['search'] ?? ''));
    $page = max(1, (int)($_GET['page'] ?? 1));
    $perPage = 15;
    $offset = ($page - 1) * $perPage;
    $where = "role = 'user'";
    $params = [];
    if ($search !== '') {
        $where .= " AND (full_name LIKE ? OR email LIKE ?)";
        $term = '%' . $search . '%';
        $params = [$term, $term];
    }
    $count = $pdo->prepare("SELECT COUNT(*) FROM users WHERE {$where}");
    $count->execute($params);
    $total = (int)$count->fetchColumn();

    $stmt = $pdo->prepare(
        "SELECT id, full_name, email, phone, status, created_at
         FROM users WHERE {$where}
         ORDER BY created_at DESC LIMIT {$perPage} OFFSET {$offset}"
    );
    $stmt->execute($params);
    json_response(['success' => true, 'users' => $stmt->fetchAll(), 'pagination' => [
        'page' => $page, 'per_page' => $perPage, 'total' => $total,
        'pages' => (int)ceil($total / $perPage)
    ]]);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'requests') {
    $status = trim((string)($_GET['status'] ?? ''));
    $search = trim((string)($_GET['search'] ?? ''));
    $page = max(1, (int)($_GET['page'] ?? 1));
    $perPage = 15;
    $offset = ($page - 1) * $perPage;
    $where = ['1 = 1'];
    $params = [];

    if (in_array($status, ['pending','under_review','coordinating','fulfilled','rejected','cancelled'], true)) {
        $where[] = 'br.status = ?';
        $params[] = $status;
    }
    if ($search !== '') {
        $where[] = '(p.full_name LIKE ? OR br.hospital_name LIKE ? OR u.full_name LIKE ?)';
        $term = '%' . $search . '%';
        array_push($params, $term, $term, $term);
    }
    $filterSql = implode(' AND ', $where);

    $count = $pdo->prepare(
        "SELECT COUNT(*) FROM blood_requests br
         INNER JOIN patients p ON p.id = br.patient_id
         INNER JOIN users u ON u.id = br.requester_user_id
         WHERE {$filterSql}"
    );
    $count->execute($params);
    $total = (int)$count->fetchColumn();

    $stmt = $pdo->prepare(
        "SELECT br.id, br.blood_type, br.units_requested, br.hospital_name,
                br.municipality, br.urgency, br.status, br.created_at,
                p.full_name AS patient_name, p.contact_number,
                u.full_name AS requester_name, u.email AS requester_email
         FROM blood_requests br
         INNER JOIN patients p ON p.id = br.patient_id
         INNER JOIN users u ON u.id = br.requester_user_id
         WHERE {$filterSql}
         ORDER BY br.created_at DESC LIMIT {$perPage} OFFSET {$offset}"
    );
    $stmt->execute($params);
    json_response(['success' => true, 'requests' => $stmt->fetchAll(), 'pagination' => [
        'page' => $page, 'per_page' => $perPage, 'total' => $total,
        'pages' => (int)ceil($total / $perPage)
    ]]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $action === 'request-status') {
    require_csrf();
    $data = request_data();
    $id = filter_var($data['request_id'] ?? null, FILTER_VALIDATE_INT);
    $status = (string)($data['status'] ?? '');
    $allowed = ['under_review','coordinating','fulfilled','rejected','cancelled'];

    if (!$id || !in_array($status, $allowed, true)) {
        json_response(['success' => false, 'message' => 'Invalid request or status.'], 422);
    }

    $stmt = $pdo->prepare("SELECT requester_user_id FROM blood_requests WHERE id = ?");
    $stmt->execute([$id]);
    $requesterId = $stmt->fetchColumn();
    if (!$requesterId) {
        json_response(['success' => false, 'message' => 'Blood request not found.'], 404);
    }

    $stmt = $pdo->prepare(
        "UPDATE blood_requests
         SET status = ?, reviewed_by_admin_id = ?, reviewed_at = NOW()
         WHERE id = ?"
    );
    $stmt->execute([$status, $admin['account_id'], $id]);

    create_notification($pdo, 'user', (int)$requesterId,
        'Blood request status updated',
        'Your blood assistance request #' . $id . ' is now ' . str_replace('_', ' ', $status) . '.');

    record_activity($pdo, 'admin', $admin['account_id'], 'blood_request_status_updated', 'blood_request', $id, $status);
    json_response(['success' => true, 'message' => 'Blood request status updated.']);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $action === 'donor-availability') {
    require_csrf();
    $data = request_data();
    $donorId = filter_var($data['donor_id'] ?? null, FILTER_VALIDATE_INT);
    $status = (string)($data['status'] ?? '');
    if (!$donorId || !in_array($status, ['available','unavailable','temporarily_unavailable'], true)) {
        json_response(['success' => false, 'message' => 'Invalid donor or availability status.'], 422);
    }

    $check = $pdo->prepare("SELECT user_id FROM donors WHERE id = ?");
    $check->execute([$donorId]);
    $donorUserId = $check->fetchColumn();
    if (!$donorUserId) {
        json_response(['success' => false, 'message' => 'Donor not found.'], 404);
    }

    $stmt = $pdo->prepare(
        "INSERT INTO donor_availability (donor_id, status, last_confirmed_at)
         VALUES (?, ?, NOW())
         ON DUPLICATE KEY UPDATE status = VALUES(status), last_confirmed_at = NOW()"
    );
    $stmt->execute([$donorId, $status]);
    create_notification($pdo, 'user', (int)$donorUserId, 'Availability updated by administrator',
        'Your donor availability has been updated to ' . str_replace('_', ' ', $status) . '.');
    record_activity($pdo, 'admin', $admin['account_id'], 'donor_availability_changed', 'donor', $donorId, $status);
    json_response(['success' => true, 'message' => 'Donor availability updated.']);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $action === 'record-donation') {
    require_csrf();
    $data = request_data();
    $donorId = filter_var($data['donor_id'] ?? null, FILTER_VALIDATE_INT);
    $requestId = !empty($data['request_id']) ? filter_var($data['request_id'], FILTER_VALIDATE_INT) : null;
    $date = trim((string)($data['donation_date'] ?? ''));
    $units = filter_var($data['units_collected'] ?? 1, FILTER_VALIDATE_INT);
    $facility = trim((string)($data['facility_name'] ?? ''));
    $status = (string)($data['status'] ?? 'scheduled');

    $dateObj = DateTime::createFromFormat('Y-m-d', $date);
    if (!$donorId || !$dateObj || $dateObj->format('Y-m-d') !== $date ||
        $date > date('Y-m-d', strtotime('+1 year')) ||
        $units === false || $units < 1 || $units > 5 ||
        $facility === '' || mb_strlen($facility) > 180 ||
        !in_array($status, ['scheduled','completed','cancelled'], true)) {
        json_response(['success' => false, 'message' => 'Check the donation details and try again.'], 422);
    }

    $check = $pdo->prepare("SELECT user_id FROM donors WHERE id = ?");
    $check->execute([$donorId]);
    $donorUserId = $check->fetchColumn();
    if (!$donorUserId) {
        json_response(['success' => false, 'message' => 'Donor not found.'], 404);
    }

    if ($requestId !== null) {
        if ($requestId === false) {
            json_response(['success' => false, 'message' => 'Invalid related blood request ID.'], 422);
        }
        $requestCheck = $pdo->prepare("SELECT id FROM blood_requests WHERE id = ?");
        $requestCheck->execute([$requestId]);
        if (!$requestCheck->fetchColumn()) {
            json_response(['success' => false, 'message' => 'Related blood request was not found.'], 404);
        }
    }

    $stmt = $pdo->prepare(
        "INSERT INTO donation_records
         (donor_id, blood_request_id, recorded_by_admin_id, donation_date,
          units_collected, facility_name, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)"
    );
    $stmt->execute([$donorId, $requestId ?: null, $admin['account_id'], $date, $units, $facility, $status]);
    $recordId = (int)$pdo->lastInsertId();

    if ($status === 'completed') {
        $availability = $pdo->prepare(
            "UPDATE donor_availability SET status = 'unavailable', last_confirmed_at = NOW()
             WHERE donor_id = ?"
        );
        $availability->execute([$donorId]);
    }

    create_notification($pdo, 'user', (int)$donorUserId,
        'Donation record updated', 'A donation record has been added to your account.');
    record_activity($pdo, 'admin', $admin['account_id'], 'donation_record_created', 'donation_record', $recordId);
    json_response(['success' => true, 'message' => 'Donation record saved.', 'record_id' => $recordId], 201);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $action === 'user-status') {
    require_csrf();
    $data = request_data();
    $userId = filter_var($data['user_id'] ?? null, FILTER_VALIDATE_INT);
    $status = (string)($data['status'] ?? '');
    if (!$userId || !in_array($status, ['active','suspended'], true)) {
        json_response(['success' => false, 'message' => 'Invalid user or account status.'], 422);
    }

    $stmt = $pdo->prepare("UPDATE users SET status = ? WHERE id = ?");
    $stmt->execute([$status, $userId]);
    if ($stmt->rowCount() === 0) {
        $exists = $pdo->prepare("SELECT id FROM users WHERE id = ?");
        $exists->execute([$userId]);
        if (!$exists->fetchColumn()) {
            json_response(['success' => false, 'message' => 'User not found.'], 404);
        }
    }
    record_activity($pdo, 'admin', $admin['account_id'], 'user_status_changed', 'user', $userId, $status);
    json_response(['success' => true, 'message' => 'User account status updated.']);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'donations') {
    $stmt = $pdo->query(
        "SELECT dr.id, dr.donation_date, dr.units_collected, dr.facility_name,
                dr.status, dr.notes, u.full_name AS donor_name, d.blood_type,
                d.municipality, a.full_name AS recorded_by
         FROM donation_records dr
         INNER JOIN donors d ON d.id = dr.donor_id
         INNER JOIN users u ON u.id = d.user_id
         INNER JOIN administrators a ON a.id = dr.recorded_by_admin_id
         ORDER BY dr.donation_date DESC, dr.id DESC
         LIMIT 100"
    );
    json_response(['success' => true, 'donations' => $stmt->fetchAll()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'schedule-requests') {
    $stmt = $pdo->query(
        "SELECT sr.id, sr.preferred_date, sr.preferred_facility, sr.message,
                sr.status, sr.created_at, u.full_name AS donor_name,
                u.email, u.phone, d.blood_type, d.municipality
         FROM donor_schedule_requests sr
         INNER JOIN donors d ON d.id = sr.donor_id
         INNER JOIN users u ON u.id = d.user_id
         ORDER BY sr.created_at DESC, sr.id DESC
         LIMIT 100"
    );
    json_response(['success' => true, 'schedule_requests' => $stmt->fetchAll()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $action === 'schedule-status') {
    require_csrf();
    $data = request_data();
    $id = filter_var($data['schedule_request_id'] ?? null, FILTER_VALIDATE_INT);
    $status = (string)($data['status'] ?? '');
    if (!$id || !in_array($status, ['approved','declined','cancelled'], true)) {
        json_response(['success' => false, 'message' => 'Invalid schedule request or status.'], 422);
    }

    $stmt = $pdo->prepare(
        "SELECT u.id AS user_id
         FROM donor_schedule_requests sr
         INNER JOIN donors d ON d.id = sr.donor_id
         INNER JOIN users u ON u.id = d.user_id
         WHERE sr.id = ?"
    );
    $stmt->execute([$id]);
    $donor = $stmt->fetch();
    if (!$donor) {
        json_response(['success' => false, 'message' => 'Schedule request not found.'], 404);
    }

    $stmt = $pdo->prepare(
        "UPDATE donor_schedule_requests
         SET status = ?, reviewed_by_admin_id = ?, reviewed_at = NOW()
         WHERE id = ?"
    );
    $stmt->execute([$status, $admin['account_id'], $id]);

    create_notification(
        $pdo,
        'user',
        (int)$donor['user_id'],
        'Donor schedule request updated',
        'Your donor schedule request #' . $id . ' has been ' . $status . '.'
    );
    record_activity($pdo, 'admin', $admin['account_id'], 'donor_schedule_status_updated', 'donor_schedule_request', $id, $status);
    json_response(['success' => true, 'message' => 'Donor schedule request updated.']);
}

json_response(['success' => false, 'message' => 'Unknown administrator action.'], 404);

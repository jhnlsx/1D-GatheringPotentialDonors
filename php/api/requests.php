<?php
declare(strict_types=1);
require_once __DIR__ . '/../includes/api.php';

$action = $_GET['action'] ?? 'list';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $action === 'create') {
    require_csrf();
    $account = require_account($pdo, ['user']);
    $data = request_data();

    $patientName = trim((string)($data['patient_name'] ?? ''));
    $patientPhone = trim((string)($data['patient_phone'] ?? ''));
    $bloodType = strtoupper(trim((string)($data['blood_type'] ?? '')));
    $units = filter_var($data['units_requested'] ?? null, FILTER_VALIDATE_INT);
    $hospital = trim((string)($data['hospital_name'] ?? ''));
    $municipality = trim((string)($data['municipality'] ?? ''));
    $urgency = (string)($data['urgency'] ?? 'routine');
    $notes = trim((string)($data['notes'] ?? ''));

    if ($patientName === '' || mb_strlen($patientName) > 150 ||
        $patientPhone === '' || mb_strlen($patientPhone) > 30 ||
        !valid_blood_type($bloodType) ||
        $units === false || $units < 1 || $units > 20 ||
        $hospital === '' || mb_strlen($hospital) > 180 ||
        $municipality === '' || mb_strlen($municipality) > 100 ||
        !in_array($urgency, ['routine','urgent','emergency'], true) ||
        mb_strlen($notes) > 4000) {
        json_response(['success' => false, 'message' => 'Please check the required fields and try again.'], 422);
    }

    try {
        $pdo->beginTransaction();

        $patient = $pdo->prepare(
            "INSERT INTO patients (submitted_by_user_id, full_name, contact_number)
             VALUES (?, ?, ?)"
        );
        $patient->execute([$account['account_id'], $patientName, $patientPhone]);
        $patientId = (int)$pdo->lastInsertId();

        $request = $pdo->prepare(
            "INSERT INTO blood_requests
             (requester_user_id, patient_id, blood_type, units_requested,
              hospital_name, municipality, urgency, notes)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
        );
        $request->execute([
            $account['account_id'], $patientId, $bloodType, $units,
            $hospital, $municipality, $urgency, $notes !== '' ? $notes : null
        ]);
        $requestId = (int)$pdo->lastInsertId();

        create_notification($pdo, 'user', $account['account_id'],
            'Blood request received',
            'Your blood assistance request #' . $requestId . ' has been submitted and is pending review.');

        $admins = $pdo->query("SELECT id FROM administrators WHERE status = 'active'")->fetchAll(PDO::FETCH_COLUMN);
        foreach ($admins as $adminId) {
            create_notification(
                $pdo,
                'admin',
                (int)$adminId,
                'New blood assistance request',
                'A new blood assistance request #' . $requestId . ' requires review.'
            );
        }

        record_activity($pdo, 'user', $account['account_id'],
            'blood_request_submitted', 'blood_request', $requestId);
        $pdo->commit();

        json_response([
            'success' => true,
            'message' => 'Your blood assistance request has been submitted.',
            'request_id' => $requestId
        ], 201);
    } catch (Throwable $exception) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        error_log('BloodLink request creation error: ' . $exception->getMessage());
        json_response(['success' => false, 'message' => 'Your request could not be saved. Please try again.'], 500);
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'list') {
    $account = require_account($pdo, ['user']);
    $stmt = $pdo->prepare(
        "SELECT br.id, p.full_name AS patient_name, br.blood_type,
                br.units_requested, br.hospital_name, br.municipality,
                br.urgency, br.status, br.created_at, br.updated_at
         FROM blood_requests br
         INNER JOIN patients p ON p.id = br.patient_id
         WHERE br.requester_user_id = ?
         ORDER BY br.created_at DESC, br.id DESC"
    );
    $stmt->execute([$account['account_id']]);
    json_response(['success' => true, 'requests' => $stmt->fetchAll()]);
}

json_response(['success' => false, 'message' => 'Unknown request action.'], 404);

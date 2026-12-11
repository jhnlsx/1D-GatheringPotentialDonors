<?php
declare(strict_types=1);
require_once __DIR__ . '/../includes/api.php';

require_account($pdo, ['admin']);
$action = $_GET['action'] ?? 'requests';

if ($action === 'requests') {
    $stmt = $pdo->query(
        "SELECT DATE(created_at) AS request_date, status, urgency,
                blood_type, COUNT(*) AS request_count,
                SUM(units_requested) AS units_requested
         FROM blood_requests
         GROUP BY DATE(created_at), status, urgency, blood_type
         ORDER BY request_date DESC, status, blood_type"
    );
    $rows = $stmt->fetchAll();
    $filename = 'bloodlink-request-report-' . date('Ymd-His') . '.csv';

    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    $output = fopen('php://output', 'w');
    fwrite($output, "\xEF\xBB\xBF");
    fputcsv($output, ['Request Date', 'Status', 'Urgency', 'Requested Blood Type', 'Number of Requests', 'Total Units Requested']);
    foreach ($rows as $row) {
        $row = array_map(static function ($value): string {
            $value = (string)$value;
            return preg_match('/^[=+\-@\t\r]/', $value) ? "'" . $value : $value;
        }, $row);
        fputcsv($output, $row);
    }
    fclose($output);
    exit;
}

if ($action === 'donors') {
    $stmt = $pdo->query(
        "SELECT d.blood_type, d.municipality, d.province,
                COALESCE(a.status, 'unavailable') AS availability,
                COUNT(*) AS donor_count
         FROM donors d
         INNER JOIN users u ON u.id = d.user_id AND u.status = 'active'
         LEFT JOIN donor_availability a ON a.donor_id = d.id
         GROUP BY d.blood_type, d.municipality, d.province, COALESCE(a.status, 'unavailable')
         ORDER BY d.municipality, d.blood_type"
    );
    $rows = $stmt->fetchAll();
    $filename = 'bloodlink-donor-summary-' . date('Ymd-His') . '.csv';

    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    $output = fopen('php://output', 'w');
    fwrite($output, "\xEF\xBB\xBF");
    fputcsv($output, ['Blood Type', 'Municipality', 'Province', 'Availability', 'Donor Count']);
    foreach ($rows as $row) {
        $row = array_map(static function ($value): string {
            $value = (string)$value;
            return preg_match('/^[=+\-@\t\r]/', $value) ? "'" . $value : $value;
        }, $row);
        fputcsv($output, $row);
    }
    fclose($output);
    exit;
}

json_response(['success' => false, 'message' => 'Unknown report type.'], 404);

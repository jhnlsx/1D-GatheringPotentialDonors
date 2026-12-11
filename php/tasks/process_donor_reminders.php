<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit("Not found.\n");
}

require_once __DIR__ . '/../config/database.php';

$upcoming = $pdo->query(
    "SELECT dr.id AS record_id, dr.donation_date, dr.facility_name,
            d.user_id
     FROM donation_records dr
     INNER JOIN donors d ON d.id = dr.donor_id
     INNER JOIN users u ON u.id = d.user_id AND u.status = 'active'
     WHERE dr.status = 'scheduled'
       AND dr.donation_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 3 DAY)"
);

$exists = $pdo->prepare(
    "SELECT id FROM notifications
     WHERE recipient_type = 'user' AND recipient_id = ?
       AND title = 'Upcoming donation reminder' AND message LIKE ?
     LIMIT 1"
);
$insert = $pdo->prepare(
    "INSERT INTO notifications (recipient_type, recipient_id, title, message)
     VALUES ('user', ?, 'Upcoming donation reminder', ?)"
);

$created = 0;
foreach ($upcoming->fetchAll() as $row) {
    $needle = '%#' . $row['record_id'] . '%';
    $exists->execute([$row['user_id'], $needle]);
    if ($exists->fetchColumn()) {
        continue;
    }

    $message = 'Your scheduled donation record #' . $row['record_id'] .
        ' is dated ' . $row['donation_date'] . ' at ' . $row['facility_name'] .
        '. Please confirm details with the authorized facility.';
    $insert->execute([$row['user_id'], $message]);
    $created++;
}

echo "Reminder run completed. Notifications created: {$created}\n";

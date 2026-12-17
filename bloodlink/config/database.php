<?php
declare(strict_types=1);

// Keep the real MySQL password private. Do not commit it to GitHub.
$host = 'sql310.infinityfree.com';
$db = 'if0_43701870_bloodlink';
$user = 'if0_43701870';
$pass = 'YOUR_INFINITYFREE_MYSQL_PASSWORD';
$charset = 'utf8mb4';

$dsn = "mysql:host={$host};dbname={$db};charset={$charset}";
$options = [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (PDOException $e) {
    error_log('BloodLink DB connection error: ' . $e->getMessage());
    http_response_code(503);
    exit('Database connection failed. Please check the MySQL settings in config/database.php.');
}

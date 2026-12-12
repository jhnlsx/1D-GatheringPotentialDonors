<?php
declare(strict_types=1);

/*
 * Configure these values for your local XAMPP/MySQL installation.
 * For deployment, read credentials from environment variables instead.
 */
$host = getenv('DB_HOST') ?: '127.0.0.1';
$db   = getenv('DB_NAME') ?: 'bloodlink';
$user = getenv('DB_USER') ?: 'root';
$pass = getenv('DB_PASS') ?: '';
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
    error_log('BloodLink database connection failed: ' . $e->getMessage());
    http_response_code(503);
    exit('The service is temporarily unavailable. Please check the database configuration.');
}

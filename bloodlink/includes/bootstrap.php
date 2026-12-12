<?php
declare(strict_types=1);

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_set_cookie_params([
        'httponly' => true,
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'samesite' => 'Lax',
    ]);
    session_start();
}

// Resolve the application root so shared assets and navigation also work
// from nested donor, patient, and admin pages.
$scriptDir = str_replace('\\\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/'));
$segments = array_values(array_filter(explode('/', trim($scriptDir, '/')), 'strlen'));
if ($segments && in_array(end($segments), ['admin', 'patient', 'donor'], true)) {
    array_pop($segments);
}
define('APP_BASE_URL', $segments ? '/' . implode('/', $segments) : '');

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/functions.php';

<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit("Not found.\n");
}

require_once __DIR__ . '/../config/database.php';

function ask(string $prompt): string
{
    echo $prompt;
    return trim((string)fgets(STDIN));
}

$name = ask("Administrator full name: ");
$email = strtolower(ask("Administrator email: "));
echo "Administrator password (input will be visible in this terminal): ";
$password = trim((string)fgets(STDIN));

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($password) < 12) {
    fwrite(STDERR, "Invalid details. Use a valid email and a password of at least 12 characters.\n");
    exit(1);
}

$check = $pdo->prepare(
    "SELECT email FROM administrators WHERE email = ?
     UNION SELECT email FROM users WHERE email = ? LIMIT 1"
);
$check->execute([$email, $email]);
if ($check->fetch()) {
    fwrite(STDERR, "An account with this email already exists.\n");
    exit(1);
}

$stmt = $pdo->prepare(
    "INSERT INTO administrators (full_name, email, password_hash)
     VALUES (?, ?, ?)"
);
$stmt->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT)]);

echo "Administrator account created successfully.\n";

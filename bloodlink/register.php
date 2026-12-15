<?php
require_once __DIR__ . '/includes/bootstrap.php';

$pageTitle = 'Create Account';
$errors = [];
$validBloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();

    $firstName = trim((string)($_POST['first_name'] ?? ''));
    $lastName = trim((string)($_POST['last_name'] ?? ''));
    $name = trim($firstName . ' ' . $lastName);
    $contact = trim((string)($_POST['contact_number'] ?? ''));
    $email = filter_var(trim((string)($_POST['email'] ?? '')), FILTER_VALIDATE_EMAIL);
    $password = (string)($_POST['password'] ?? '');
    $confirmPassword = (string)($_POST['confirm_password'] ?? '');
    $role = (string)($_POST['role'] ?? '');
    $blood = (string)($_POST['blood_type'] ?? '');
    $terms = isset($_POST['agree_terms']);

    if ($firstName === '' || $lastName === '' || !$email || !in_array($role, ['donor', 'patient'], true)) {
        $errors[] = 'Please complete all required account details.';
    }
    if ($contact === '' || !preg_match('/^[0-9+() .-]{7,30}$/', $contact)) {
        $errors[] = 'Please enter a valid contact number.';
    }
    if (strlen($password) < 10) {
        $errors[] = 'Password must contain at least 10 characters.';
    }
    if ($password !== $confirmPassword) {
        $errors[] = 'Password and confirmation do not match.';
    }
    if ($role === 'donor' && !in_array($blood, $validBloodTypes, true)) {
        $errors[] = 'Please select your blood type if you are registering as a donor.';
    }
    if (!$terms) {
        $errors[] = 'Please agree to the Terms and Conditions.';
    }

    if (!$errors) {
        try {
            $pdo->beginTransaction();

            $stmt = $pdo->prepare('INSERT INTO users (full_name, contact_number, email, password_hash, role) VALUES (?, ?, ?, ?, ?)');
            $stmt->execute([$name, $contact, $email, password_hash($password, PASSWORD_DEFAULT), $role]);
            $userId = (int)$pdo->lastInsertId();

            if ($role === 'donor') {
                $pdo->prepare("INSERT INTO donor_profiles (user_id, blood_type, availability) VALUES (?, ?, 'unknown')")
                    ->execute([$userId, $blood]);
            }

            $pdo->prepare('INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)')
                ->execute([$userId, 'account_registered', 'New ' . $role . ' account registered']);

            $pdo->commit();
            flash('success', 'Registration successful. You can now log in.');
            redirect('login.php');
        } catch (PDOException $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            if ($e->getCode() === '23000') {
                $errors[] = 'That email address is already registered.';
            } else {
                error_log($e->getMessage());
                $errors[] = 'Registration could not be completed. Please try again.';
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#c51e2b">
    <title>GPBD | Register</title>
    <link rel="stylesheet" href="../register.css">
</head>
<body>
<header class="header">
    <a href="index.php" class="logo">GPBD</a>
    <span class="header-text">Gathering Potential Blood Donors</span>
</header>

<main class="register-container">
    <section class="register-card">
        <div class="register-heading">
            <div class="logo-icon">G</div>
            <h1>Create Account</h1>
            <p>Register to become part of GPBD</p>
        </div>

        <?php foreach ($errors as $error): ?>
            <p class="message" role="alert" style="color:#c51e2b"><?= e($error) ?></p>
        <?php endforeach; ?>

        <form method="post" action="register.php">
            <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">

            <div class="form-grid">
                <div class="form-group">
                    <label for="firstName">First Name</label>
                    <input type="text" id="firstName" name="first_name" placeholder="Enter first name" maxlength="60" required value="<?= e($_POST['first_name'] ?? '') ?>">
                </div>

                <div class="form-group">
                    <label for="lastName">Last Name</label>
                    <input type="text" id="lastName" name="last_name" placeholder="Enter last name" maxlength="60" required value="<?= e($_POST['last_name'] ?? '') ?>">
                </div>

                <div class="form-group">
                    <label for="role">Register As</label>
                    <select id="role" name="role" required>
                        <option value="">Select account type</option>
                        <option value="patient" <?= ($_POST['role'] ?? '') === 'patient' ? 'selected' : '' ?>>Patient</option>
                        <option value="donor" <?= ($_POST['role'] ?? '') === 'donor' ? 'selected' : '' ?>>Donor</option>
                    </select>
                </div>

                <div class="form-group">
                    <label for="contact">Contact Number</label>
                    <input type="tel" id="contact" name="contact_number" placeholder="Enter contact number" maxlength="30" required value="<?= e($_POST['contact_number'] ?? '') ?>">
                </div>

                <div class="form-group full">
                    <label for="email">Email Address</label>
                    <input type="email" id="email" name="email" placeholder="Enter email address" required value="<?= e($_POST['email'] ?? '') ?>">
                </div>

                <div class="form-group full" id="bloodTypeGroup">
                    <label for="bloodType">Blood Type</label>
                    <select id="bloodType" name="blood_type">
                        <option value="">Select blood type</option>
                        <?php foreach ($validBloodTypes as $type): ?>
                            <option value="<?= e($type) ?>" <?= ($_POST['blood_type'] ?? '') === $type ? 'selected' : '' ?>><?= e($type) ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>

                <div class="form-group">
                    <label for="password">Password (10 characters minimum)</label>
                    <input type="password" id="password" name="password" placeholder="Create password" minlength="10" required autocomplete="new-password">
                </div>

                <div class="form-group">
                    <label for="confirmPassword">Confirm Password</label>
                    <input type="password" id="confirmPassword" name="confirm_password" placeholder="Confirm password" minlength="10" required autocomplete="new-password">
                </div>
            </div>

            <label class="terms">
                <input type="checkbox" id="agreeTerms" name="agree_terms" required <?= isset($_POST['agree_terms']) ? 'checked' : '' ?>>
                I agree to the Terms and Conditions.
            </label>

            <button type="submit" class="register-btn">Create Account</button>
        </form>

        <div class="login-link">
            Already have an account?
            <a href="login.php">Login Here</a>
        </div>

        <a href="index.php" class="back-home">← Back to Home</a>
    </section>

    <section class="register-info">
        <span class="info-label">JOIN GPBD TODAY</span>
        <h2>Be Part of Something Meaningful.</h2>
        <p>Create your account and connect with a community dedicated to helping people through blood donation.</p>
        <div class="info-line"></div>
        <p class="info-bottom">Connecting Donors. Saving Lives.</p>
    </section>
</main>

<footer>© <?= date('Y') ?> GPBD. All Rights Reserved.</footer>

<script>
document.addEventListener('DOMContentLoaded', function () {
    const role = document.getElementById('role');
    const group = document.getElementById('bloodTypeGroup');
    const blood = document.getElementById('bloodType');

    function updateBloodTypeField() {
        const donor = role.value === 'donor';
        group.hidden = !donor;
        blood.required = donor;
    }

    role.addEventListener('change', updateBloodTypeField);
    updateBloodTypeField();
});
</script>
</body>
</html>

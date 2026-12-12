<?php
require_once __DIR__ . '/includes/bootstrap.php';
$pageTitle = 'Donor Registration';
$errors = [];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $name = trim((string)($_POST['full_name'] ?? ''));
    $email = filter_var(trim((string)($_POST['email'] ?? '')), FILTER_VALIDATE_EMAIL);
    $password = (string)($_POST['password'] ?? '');
    $blood = (string)($_POST['blood_type'] ?? '');
    if ($name === '' || !$email || strlen($password) < 10 || !in_array($blood, ['A+','A-','B+','B-','AB+','AB-','O+','O-'], true)) {
        $errors[] = 'Please complete all fields. Password must be at least 10 characters.';
    } else {
        $stmt = $pdo->prepare('INSERT INTO users (full_name,email,password_hash,role) VALUES (?,?,?,\'donor\')');
        try {
            $stmt->execute([$name,$email,password_hash($password,PASSWORD_DEFAULT)]);
            $id = (int)$pdo->lastInsertId();
            $pdo->prepare('INSERT INTO donor_profiles (user_id,blood_type,availability) VALUES (?,?,\'unknown\')')->execute([$id,$blood]);
            flash('success','Registration successful. You can now log in.');
            redirect('login.php');
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') $errors[] = 'That email address is already registered.';
            else { error_log($e->getMessage()); $errors[] = 'Registration could not be completed.'; }
        }
    }
}
require __DIR__ . '/includes/header.php';
?>
<section class="panel form"><h1>Become a Donor</h1><p class="muted">Create your private donor account.</p>
<?php foreach ($errors as $error): ?><div class="alert error"><?= e($error) ?></div><?php endforeach; ?>
<form method="post">
<input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
<div class="field"><label for="full_name">Full name</label><input id="full_name" name="full_name" required maxlength="120" value="<?= e($_POST['full_name'] ?? '') ?>"></div>
<div class="field"><label for="email">Email address</label><input id="email" type="email" name="email" required value="<?= e($_POST['email'] ?? '') ?>"></div>
<div class="field"><label for="blood_type">Blood type</label><select id="blood_type" name="blood_type" required><option value="">Select blood type</option><?php foreach(['A+','A-','B+','B-','AB+','AB-','O+','O-'] as $type): ?><option value="<?= $type ?>"><?= $type ?></option><?php endforeach; ?></select></div>
<div class="field"><label for="password">Password (minimum 10 characters)</label><input id="password" type="password" name="password" minlength="10" required autocomplete="new-password"></div>
<button class="button" type="submit">Create donor account</button>
</form><p class="small">Already registered? <a href="login.php">Log in</a></p></section>
<?php require __DIR__ . '/includes/footer.php'; ?>

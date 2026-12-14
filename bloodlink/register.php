<?php
require_once __DIR__ . '/includes/bootstrap.php';
$pageTitle = 'Create Account';
$errors = [];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $name = trim((string)($_POST['full_name'] ?? ''));
    $contact = trim((string)($_POST['contact_number'] ?? ''));
    $email = filter_var(trim((string)($_POST['email'] ?? '')), FILTER_VALIDATE_EMAIL);
    $password = (string)($_POST['password'] ?? '');
    $role = (string)($_POST['role'] ?? 'donor');
    $blood = (string)($_POST['blood_type'] ?? '');
    $validBloodTypes = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

    if ($name === '' || !$email || strlen($password) < 10 || !in_array($role, ['donor','patient'], true)) {
        $errors[] = 'Please complete all required fields. Password must be at least 10 characters.';
    } elseif ($contact !== '' && !preg_match('/^[0-9+() .-]{7,30}$/', $contact)) {
        $errors[] = 'Please enter a valid contact number.';
    } elseif ($role === 'donor' && !in_array($blood, $validBloodTypes, true)) {
        $errors[] = 'Please select a valid blood type.';
    } else {
        try {
            $pdo->beginTransaction();
            $stmt = $pdo->prepare('INSERT INTO users (full_name,contact_number,email,password_hash,role) VALUES (?,?,?,?,?)');
            $stmt->execute([$name, $contact !== '' ? $contact : null, $email, password_hash($password, PASSWORD_DEFAULT), $role]);
            $id = (int)$pdo->lastInsertId();
            if ($role === 'donor') {
                $pdo->prepare("INSERT INTO donor_profiles (user_id,blood_type,availability) VALUES (?,?, 'unknown')")->execute([$id,$blood]);
            }
            $pdo->commit();
            flash('success','Registration successful. You can now log in.');
            redirect('login.php');
        } catch (PDOException $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            if ($e->getCode() === '23000') $errors[] = 'That email address is already registered.';
            else { error_log($e->getMessage()); $errors[] = 'Registration could not be completed.'; }
        }
    }
}
require __DIR__ . '/includes/header.php';
?>
<section class="panel form"><h1>Create your account</h1><p class="muted">Choose the account type that matches how you will use GPBD.</p>
<?php foreach ($errors as $error): ?><div class="alert error"><?= e($error) ?></div><?php endforeach; ?>
<form method="post">
<input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
<div class="field"><label for="full_name">Full name</label><input id="full_name" name="full_name" required maxlength="120" value="<?= e($_POST['full_name'] ?? '') ?>"></div>
<div class="field"><label for="contact_number">Contact number</label><input id="contact_number" name="contact_number" type="tel" maxlength="30" value="<?= e($_POST['contact_number'] ?? '') ?>"></div>
<div class="field"><label for="email">Email address</label><input id="email" type="email" name="email" required value="<?= e($_POST['email'] ?? '') ?>"></div>
<div class="field"><label for="role">Account type</label><select id="role" name="role"><option value="donor" <?= ($_POST['role'] ?? 'donor')==='donor'?'selected':'' ?>>Potential blood donor</option><option value="patient" <?= ($_POST['role'] ?? '')==='patient'?'selected':'' ?>>Patient / requester</option></select></div>
<div class="field" id="blood-type-field"><label for="blood_type">Blood type (if known)</label><select id="blood_type" name="blood_type"><option value="">Select blood type</option><?php foreach($validBloodTypes as $type): ?><option value="<?= e($type) ?>" <?= ($_POST['blood_type'] ?? '')===$type?'selected':'' ?>><?= e($type) ?></option><?php endforeach; ?></select></div>
<div class="field"><label for="password">Password (minimum 10 characters)</label><input id="password" type="password" name="password" minlength="10" required autocomplete="new-password"></div>
<button class="button" type="submit">Create account</button>
</form><p class="small">Already registered? <a href="login.php">Log in</a></p></section>
<script>
document.addEventListener('DOMContentLoaded',()=>{const role=document.getElementById('role');const box=document.getElementById('blood-type-field');const blood=document.getElementById('blood_type');function sync(){const donor=role.value==='donor';box.hidden=!donor;blood.required=donor;}role.addEventListener('change',sync);sync();});
</script>
<?php require __DIR__ . '/includes/footer.php'; ?>
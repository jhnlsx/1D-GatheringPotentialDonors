<?php
require_once __DIR__ . '/../includes/bootstrap.php';
$user = require_role('patient');
$pageTitle = 'My Profile';
$stmt = $pdo->prepare('SELECT full_name,contact_number,email,birthdate,gender,address,created_at FROM users WHERE id=?');
$stmt->execute([$user['id']]);
$profile = $stmt->fetch();
$error = null;
$success = flash('success');
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $name = trim((string)($_POST['full_name'] ?? ''));
    $contact = trim((string)($_POST['contact_number'] ?? ''));
    $birthdate = trim((string)($_POST['birthdate'] ?? ''));
    $gender = (string)($_POST['gender'] ?? '');
    $address = trim((string)($_POST['address'] ?? ''));
    $validGenders = ['', 'Male', 'Female', 'Other', 'Prefer not to say'];
    $validBirthdate = $birthdate === '' || (bool)preg_match('/^\d{4}-\d{2}-\d{2}$/', $birthdate);
    if ($name === '' || strlen($name) > 120 || !in_array($gender, $validGenders, true) || !$validBirthdate) {
        $error = 'Please check your name, birthdate, and gender fields.';
    } elseif ($contact !== '' && !preg_match('/^[0-9+() .-]{7,30}$/', $contact)) {
        $error = 'Please enter a valid contact number.';
    } else {
        $update = $pdo->prepare('UPDATE users SET full_name=?,contact_number=?,birthdate=?,gender=?,address=? WHERE id=?');
        $update->execute([$name,$contact !== '' ? $contact : null,$birthdate !== '' ? $birthdate : null,$gender !== '' ? $gender : null,$address !== '' ? $address : null,$user['id']]);
        $_SESSION['user']['full_name'] = $name;
        $_SESSION['user']['contact_number'] = $contact;
        flash('success','Your profile has been updated.');
        redirect('profile.php');
    }
}
require __DIR__ . '/../includes/header.php';
?>
<section class="panel form">
<h1>My Profile</h1><p class="muted">Review and update your account information.</p>
<?php if($success): ?><div class="alert"><?= e($success) ?></div><?php endif; ?>
<?php if($error): ?><div class="alert error"><?= e($error) ?></div><?php endif; ?>
<form method="post">
<input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
<div class="field"><label for="full_name">Full name</label><input id="full_name" name="full_name" maxlength="120" required value="<?= e($_POST['full_name'] ?? $profile['full_name']) ?>"></div>
<div class="field"><label for="email">Email address</label><input id="email" type="email" value="<?= e($profile['email']) ?>" disabled><small class="muted">Email changes are disabled. Contact the administrator if this needs correction.</small></div>
<div class="field"><label for="contact_number">Contact number</label><input id="contact_number" name="contact_number" maxlength="30" value="<?= e($_POST['contact_number'] ?? $profile['contact_number']) ?>"></div>
<div class="field"><label for="birthdate">Birthdate</label><input id="birthdate" type="date" name="birthdate" value="<?= e($_POST['birthdate'] ?? $profile['birthdate']) ?>"></div>
<div class="field"><label for="gender">Gender</label><select id="gender" name="gender"><option value="">Prefer not to say</option><?php foreach(['Male','Female','Other','Prefer not to say'] as $g): ?><option value="<?= e($g) ?>" <?= (($_POST['gender'] ?? $profile['gender'])===$g)?'selected':'' ?>><?= e($g) ?></option><?php endforeach; ?></select></div>
<div class="field"><label for="address">Address</label><textarea id="address" name="address" rows="3" maxlength="255"><?= e($_POST['address'] ?? $profile['address']) ?></textarea></div>
<button class="button" type="submit">Save Changes</button>
</form>
<p class="small"><a href="../dashboard.php">Back to dashboard</a></p>
</section>
<?php require __DIR__ . '/../includes/footer.php'; ?>

<?php
require_once __DIR__ . '/../includes/bootstrap.php';
$user = require_role('donor');
$pageTitle = 'Donor Profile';
$stmt=$pdo->prepare('SELECT blood_type,availability,last_donation_date FROM donor_profiles WHERE user_id=?');
$stmt->execute([$user['id']]); $profile=$stmt->fetch();
if (!$profile) { http_response_code(404); exit('Donor profile not found.'); }
$error=null;
if($_SERVER['REQUEST_METHOD']==='POST'){
 verify_csrf();
 $availability=(string)($_POST['availability']??'unknown');
 if(!in_array($availability,['available','unavailable','unknown'],true)) $error='Invalid availability value.';
 else {
  $pdo->prepare('UPDATE donor_profiles SET availability=? WHERE user_id=?')->execute([$availability,$user['id']]);
  flash('success','Your availability has been updated.');
  redirect('profile.php');
 }
}
$success=flash('success');
require __DIR__ . '/../includes/header.php';
?>
<section class="panel form"><h1>Donor Profile</h1><p class="muted">Your blood type is private and shown only within your account and authorized workflows.</p>
<?php if($success): ?><div class="alert"><?= e($success) ?></div><?php endif; ?><?php if($error): ?><div class="alert error"><?= e($error) ?></div><?php endif; ?>
<p><strong>Blood type:</strong> <?= e($profile['blood_type']) ?></p>
<p><strong>Last donation date:</strong> <?= e($profile['last_donation_date'] ?: 'Not provided') ?></p>
<form method="post"><input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>"><div class="field"><label for="availability">Availability</label><select id="availability" name="availability"><?php foreach(['available','unavailable','unknown'] as $value): ?><option value="<?= $value ?>" <?= $profile['availability']===$value?'selected':'' ?>><?= ucfirst($value) ?></option><?php endforeach; ?></select></div><button class="button">Save availability</button></form>
</section>
<?php require __DIR__ . '/../includes/footer.php'; ?>

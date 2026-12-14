<?php
require_once __DIR__ . '/includes/bootstrap.php';
$user = require_login();
if ($user['role'] === 'admin') redirect('admin/dashboard.php');
$pageTitle = 'Dashboard';
$profile = null;
if ($user['role'] === 'donor') {
    $stmt = $pdo->prepare('SELECT blood_type,availability,last_donation_date FROM donor_profiles WHERE user_id=?');
    $stmt->execute([$user['id']]);
    $profile = $stmt->fetch();
}
require __DIR__ . '/includes/header.php';
?>
<h1>Hello, <?= e($user['full_name']) ?></h1>
<p class="muted">Your GPBD account overview.</p>
<div class="grid">
  <section class="card"><h2>Account</h2><p><?= e(ucfirst($user['role'])) ?></p><span class="status approved"><?= e($user['status']) ?></span></section>
  <?php if ($profile): ?>
    <section class="card"><h2>Blood type</h2><strong style="font-size:30px"><?= e($profile['blood_type']) ?></strong></section>
    <section class="card"><h2>Availability</h2><p><?= e(ucfirst($profile['availability'])) ?></p><a href="donor/profile.php">Update availability</a></section>
  <?php else: ?>
    <section class="card"><h2>My requests</h2><a href="patient/requests.php">View my blood requests</a><p><a href="patient/create-request.php">Submit a new request</a></p></section>
    <section class="card"><h2>My Profile</h2><p>Review your personal information.</p><a href="patient/profile.php">Manage profile</a></section>
    <section class="card"><h2>Account Settings</h2><p>Keep your account secure.</p><a href="patient/settings.php">Change password</a></section>
  <?php endif; ?>
</div>
<?php if ($user['role'] === 'donor'): ?>
<section class="card"><h2>Donor information</h2><p class="muted">Availability is self-reported and does not establish medical eligibility. Qualified blood-service personnel must assess donation eligibility.</p><div class="actions"><a class="button" href="donor/profile.php">Manage donor profile</a><a class="button secondary" href="donor/history.php">Donation history</a></div></section>
<?php endif; ?>
<?php require __DIR__ . '/includes/footer.php'; ?>

<?php
require_once __DIR__ . '/../includes/bootstrap.php';
require_role('admin');
$pageTitle = 'Admin Dashboard';
$stats = [
 'users' => (int)$pdo->query("SELECT COUNT(*) FROM users WHERE role IN ('donor','patient')")->fetchColumn(),
 'donors' => (int)$pdo->query("SELECT COUNT(*) FROM users WHERE role='donor'")->fetchColumn(),
 'patients' => (int)$pdo->query("SELECT COUNT(*) FROM users WHERE role='patient'")->fetchColumn(),
 'pending' => (int)$pdo->query("SELECT COUNT(*) FROM blood_requests WHERE status='pending'")->fetchColumn(),
 'requests' => (int)$pdo->query("SELECT COUNT(*) FROM blood_requests")->fetchColumn()
];
require __DIR__ . '/../includes/header.php';
?>
<h1>Administration</h1><p class="muted">Manage registered accounts and review blood request submissions.</p>
<div class="stats">
<section class="card stat"><span class="muted">Total users</span><strong><?= $stats['users'] ?></strong></section>
<section class="card stat"><span class="muted">Registered donors</span><strong><?= $stats['donors'] ?></strong></section>
<section class="card stat"><span class="muted">Patients</span><strong><?= $stats['patients'] ?></strong></section>
<section class="card stat"><span class="muted">Pending requests</span><strong><?= $stats['pending'] ?></strong></section>
<section class="card stat"><span class="muted">Total requests</span><strong><?= $stats['requests'] ?></strong></section>
</div>
<div class="grid two">
<section class="card"><h2>User Management</h2><p class="muted">Review patient and donor accounts and manage account status.</p><a class="button" href="users.php">Manage users</a></section>
<section class="card"><h2>Donor Records</h2><p class="muted">Review donor blood types and self-reported availability.</p><a class="button" href="donors.php">Manage donors</a></section>
<section class="card"><h2>Blood Requests</h2><p class="muted">Review, approve, reject, or mark requests fulfilled.</p><a class="button" href="requests.php">Review requests</a></section>
</div>
<?php require __DIR__ . '/../includes/footer.php'; ?>

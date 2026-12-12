<?php
require_once __DIR__ . '/../includes/bootstrap.php';
require_role('admin');$pageTitle='Donor Records';
$rows=$pdo->query("SELECT u.id,u.full_name,u.email,u.status,d.blood_type,d.availability FROM users u JOIN donor_profiles d ON d.user_id=u.id WHERE u.role='donor' ORDER BY u.created_at DESC")->fetchAll();
require __DIR__ . '/../includes/header.php';
?>
<h1>Donor Records</h1><p class="muted">Restricted administrative view. Contact donors only through approved organizational procedures.</p>
<div class="toolbar"><input type="search" placeholder="Search donor records..." data-filter-target="#donor-table"></div>
<div class="table-wrap"><table id="donor-table"><thead><tr><th>Name</th><th>Email</th><th>Blood type</th><th>Availability</th><th>Account</th></tr></thead><tbody>
<?php foreach($rows as $r): ?><tr><td><?= e($r['full_name']) ?></td><td><?= e($r['email']) ?></td><td><?= e($r['blood_type']) ?></td><td><?= e($r['availability']) ?></td><td><?= e($r['status']) ?></td></tr><?php endforeach; ?>
<?php if(!$rows): ?><tr><td colspan="5">No donor accounts found.</td></tr><?php endif; ?></tbody></table></div>
<?php require __DIR__ . '/../includes/footer.php'; ?>

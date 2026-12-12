<?php
require_once __DIR__ . '/../includes/bootstrap.php';
$user=require_role('patient','admin');
$pageTitle='My Blood Requests';
$stmt=$pdo->prepare('SELECT id,blood_type,units_needed,city,urgency,status,created_at FROM blood_requests WHERE requester_id=? ORDER BY created_at DESC');
$stmt->execute([$user['id']]);$rows=$stmt->fetchAll();
require __DIR__ . '/../includes/header.php';
?>
<div class="actions" style="justify-content:space-between"><div><h1>My Blood Requests</h1><p class="muted">Track the requests submitted through your account.</p></div><a class="button" href="create-request.php">New request</a></div>
<div class="table-wrap"><table><thead><tr><th>Reference</th><th>Blood type</th><th>Units</th><th>City</th><th>Urgency</th><th>Status</th></tr></thead><tbody>
<?php foreach($rows as $r): ?><tr><td>#<?= (int)$r['id'] ?></td><td><?= e($r['blood_type']) ?></td><td><?= (int)$r['units_needed'] ?></td><td><?= e($r['city']) ?></td><td><?= e($r['urgency']) ?></td><td><span class="status <?= e($r['status']) ?>"><?= e($r['status']) ?></span></td></tr><?php endforeach; ?>
<?php if(!$rows): ?><tr><td colspan="6">You have not submitted any requests yet.</td></tr><?php endif; ?>
</tbody></table></div>
<?php require __DIR__ . '/../includes/footer.php'; ?>

<?php
require_once __DIR__ . '/includes/bootstrap.php';
$pageTitle='Blood Requests';
$stmt=$pdo->query("SELECT id,blood_type,units_needed,city,urgency,status,created_at FROM blood_requests WHERE status IN ('approved','fulfilled') ORDER BY created_at DESC LIMIT 100");
$requests=$stmt->fetchAll();
require __DIR__ . '/includes/header.php';
?>
<h1>Blood Requests</h1><p class="muted">Public view contains only requests approved for display. Patient contact details are not published.</p>
<div class="toolbar"><input type="search" placeholder="Filter visible requests..." data-filter-target="#requests-table"></div>
<div class="table-wrap"><table id="requests-table"><thead><tr><th>Blood type</th><th>Units</th><th>City</th><th>Urgency</th><th>Status</th><th>Date</th></tr></thead><tbody>
<?php foreach($requests as $r): ?><tr><td><?= e($r['blood_type']) ?></td><td><?= (int)$r['units_needed'] ?></td><td><?= e($r['city']) ?></td><td><?= e(ucfirst($r['urgency'])) ?></td><td><span class="status <?= e($r['status']) ?>"><?= e(ucfirst($r['status'])) ?></span></td><td><?= e(date('M d, Y',strtotime($r['created_at']))) ?></td></tr><?php endforeach; ?>
<?php if(!$requests): ?><tr><td colspan="6">No approved requests are currently listed.</td></tr><?php endif; ?>
</tbody></table></div>
<?php require __DIR__ . '/includes/footer.php'; ?>

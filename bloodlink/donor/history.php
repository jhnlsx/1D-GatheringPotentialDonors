<?php
require_once __DIR__ . '/../includes/bootstrap.php';
$user=require_role('donor');
$pageTitle='Donation History';
$stmt=$pdo->prepare('SELECT donation_date,collection_site,notes FROM donation_records WHERE donor_user_id=? ORDER BY donation_date DESC');
$stmt->execute([$user['id']]);$records=$stmt->fetchAll();
require __DIR__ . '/../includes/header.php';
?>
<h1>Donation History</h1>
<p class="muted">Verified donation records associated with your account. Contact authorized blood-service personnel if a record needs correction.</p>
<div class="table-wrap"><table><thead><tr><th>Donation date</th><th>Collection site</th><th>Notes</th></tr></thead><tbody>
<?php foreach($records as $record): ?><tr><td><?= e(date('M d, Y',strtotime($record['donation_date']))) ?></td><td><?= e($record['collection_site'] ?: 'Not specified') ?></td><td><?= e($record['notes'] ?: '—') ?></td></tr><?php endforeach; ?>
<?php if(!$records): ?><tr><td colspan="3">No donation records have been added to your account.</td></tr><?php endif; ?>
</tbody></table></div>
<?php require __DIR__ . '/../includes/footer.php'; ?>

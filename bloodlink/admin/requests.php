<?php
require_once __DIR__ . '/../includes/bootstrap.php';
require_role('admin');$pageTitle='Manage Requests';$message=null;
if($_SERVER['REQUEST_METHOD']==='POST'){verify_csrf();$id=filter_var($_POST['id']??null,FILTER_VALIDATE_INT);$status=(string)($_POST['status']??'');if($id&&in_array($status,['approved','rejected','fulfilled'],true)){$pdo->prepare('UPDATE blood_requests SET status=? WHERE id=?')->execute([$status,$id]);$message='Request status updated.';}}
$rows=$pdo->query('SELECT r.id,r.blood_type,r.units_needed,r.city,r.urgency,r.status,r.created_at,u.full_name requester FROM blood_requests r JOIN users u ON u.id=r.requester_id ORDER BY r.created_at DESC')->fetchAll();
require __DIR__ . '/../includes/header.php';
?>
<h1>Manage Blood Requests</h1><?php if($message): ?><div class="alert"><?= e($message) ?></div><?php endif; ?>
<div class="toolbar"><input type="search" placeholder="Search requests..." data-filter-target="#admin-requests"></div>
<div class="table-wrap"><table id="admin-requests"><thead><tr><th>ID / requester</th><th>Blood</th><th>Units</th><th>Location</th><th>Urgency</th><th>Status</th><th>Action</th></tr></thead><tbody>
<?php foreach($rows as $r): ?><tr><td>#<?= (int)$r['id'] ?><br><?= e($r['requester']) ?></td><td><?= e($r['blood_type']) ?></td><td><?= (int)$r['units_needed'] ?></td><td><?= e($r['city']) ?></td><td><?= e($r['urgency']) ?></td><td><?= e($r['status']) ?></td><td><form method="post" class="actions"><input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>"><input type="hidden" name="id" value="<?= (int)$r['id'] ?>"><select name="status"><option value="approved">Approve</option><option value="rejected">Reject</option><option value="fulfilled">Fulfilled</option></select><button class="button">Save</button></form></td></tr><?php endforeach; ?>
<?php if(!$rows): ?><tr><td colspan="7">No requests found.</td></tr><?php endif; ?></tbody></table></div>
<?php require __DIR__ . '/../includes/footer.php'; ?>

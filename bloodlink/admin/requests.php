<?php
require_once __DIR__.'/../includes/bootstrap.php';
require_role('admin');$pageTitle='Manage Requests';
if($_SERVER['REQUEST_METHOD']==='POST'){verify_csrf();$id=filter_var($_POST['id']??null,FILTER_VALIDATE_INT);$status=(string)($_POST['status']??'');if($id&&in_array($status,['approved','rejected','fulfilled'],true)){$q=$pdo->prepare("UPDATE blood_requests SET status=? WHERE id=? AND status<>'fulfilled'");$q->execute([$status,$id]);flash('success','Request status updated.');redirect(url('admin/requests.php'));}}
$rows=$pdo->query('SELECT r.id,r.blood_type,r.units_needed,r.city,r.urgency,r.status,r.created_at,u.full_name requester FROM blood_requests r JOIN users u ON u.id=r.requester_id ORDER BY r.created_at DESC')->fetchAll();
require __DIR__.'/../includes/header.php';?>
<div class="page-heading"><div><h1>Manage Blood Requests</h1><p class="muted">Review submissions and update their coordination status.</p></div></div>
<div class="toolbar"><input type="search" placeholder="Search requests..." data-filter-target="#requests-table"></div>
<div class="table-wrap"><table id="requests-table"><thead><tr><th>Reference / requester</th><th>Blood</th><th>Units</th><th>Location</th><th>Urgency</th><th>Status</th><th>Update</th></tr></thead><tbody>
<?php foreach($rows as $r):?><tr><td>#<?=(int)$r['id']?><br><?=e($r['requester'])?></td><td><?=e($r['blood_type'])?></td><td><?=(int)$r['units_needed']?></td><td><?=e($r['city'])?></td><td><?=e($r['urgency'])?></td><td><span class="badge <?=e($r['status'])?>"><?=e($r['status'])?></span></td><td><?php if($r['status']!=='fulfilled'):?><form method="post" class="inline-form"><input type="hidden" name="csrf_token" value="<?=e(csrf_token())?>"><input type="hidden" name="id" value="<?=(int)$r['id']?>"><select name="status"><option value="approved" <?=$r['status']==='approved'?'selected':''?>>Approve</option><option value="rejected" <?=$r['status']==='rejected'?'selected':''?>>Reject</option><option value="fulfilled">Mark fulfilled</option></select><button class="button small">Save</button></form><?php else:?>Closed<?php endif;?></td></tr><?php endforeach;?>
<?php if(!$rows):?><tr><td colspan="7" class="empty">No requests found.</td></tr><?php endif;?></tbody></table></div>
<?php require __DIR__.'/../includes/footer.php';?>

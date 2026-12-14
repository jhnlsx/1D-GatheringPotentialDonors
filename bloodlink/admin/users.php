<?php
require_once __DIR__ . '/../includes/bootstrap.php';
$admin = require_role('admin');
$pageTitle = 'User Management';
$message = null;
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $id = filter_var($_POST['user_id'] ?? null, FILTER_VALIDATE_INT);
    $status = (string)($_POST['status'] ?? '');
    if ($id && $id !== (int)$admin['id'] && in_array($status, ['active','inactive','suspended'], true)) {
        $stmt = $pdo->prepare("UPDATE users SET status=? WHERE id=? AND role IN ('donor','patient')");
        $stmt->execute([$status,$id]);
        $message = $stmt->rowCount() ? 'Account status updated.' : 'No account changes were made.';
    } else {
        $message = 'Invalid account selection.';
    }
}
$rows = $pdo->query("SELECT id,full_name,email,contact_number,role,status,created_at FROM users WHERE role IN ('donor','patient') ORDER BY created_at DESC")->fetchAll();
require __DIR__ . '/../includes/header.php';
?>
<h1>User Management</h1><p class="muted">Review registered patient and donor accounts. Do not share personal data outside authorized system use.</p>
<?php if($message): ?><div class="alert"><?= e($message) ?></div><?php endif; ?>
<div class="table-wrap"><table><thead><tr><th>Name / Email</th><th>Contact</th><th>Role</th><th>Status</th><th>Registered</th><th>Update</th></tr></thead><tbody>
<?php foreach($rows as $r): ?><tr>
<td><?= e($r['full_name']) ?><br><small><?= e($r['email']) ?></small></td><td><?= e($r['contact_number'] ?: '—') ?></td><td><?= e(ucfirst($r['role'])) ?></td><td><?= e(ucfirst($r['status'])) ?></td><td><?= e(date('M d, Y',strtotime($r['created_at']))) ?></td>
<td><form method="post" class="actions"><input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>"><input type="hidden" name="user_id" value="<?= (int)$r['id'] ?>"><select name="status"><option value="active" <?= $r['status']==='active'?'selected':'' ?>>Active</option><option value="inactive" <?= $r['status']==='inactive'?'selected':'' ?>>Inactive</option><option value="suspended" <?= $r['status']==='suspended'?'selected':'' ?>>Suspended</option></select><button class="button" type="submit">Save</button></form></td>
</tr><?php endforeach; ?>
<?php if(!$rows): ?><tr><td colspan="6">No accounts found.</td></tr><?php endif; ?>
</tbody></table></div>
<?php require __DIR__ . '/../includes/footer.php'; ?>

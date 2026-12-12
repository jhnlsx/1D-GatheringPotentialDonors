<?php
require_once __DIR__ . '/../includes/bootstrap.php';
$user=require_role('admin');$pageTitle='Admin Dashboard';
$stats=[
 'donors'=>(int)$pdo->query("SELECT COUNT(*) FROM users WHERE role='donor'")->fetchColumn(),
 'pending'=>(int)$pdo->query("SELECT COUNT(*) FROM blood_requests WHERE status='pending'")->fetchColumn(),
 'requests'=>(int)$pdo->query("SELECT COUNT(*) FROM blood_requests")->fetchColumn()
];
require __DIR__ . '/../includes/header.php';
?>
<h1>Administration</h1><p class="muted">Manage donor accounts and review blood request submissions.</p>
<div class="stats"><section class="card stat"><span class="muted">Registered donors</span><strong><?= $stats['donors'] ?></strong></section><section class="card stat"><span class="muted">Pending requests</span><strong><?= $stats['pending'] ?></strong></section><section class="card stat"><span class="muted">Total requests</span><strong><?= $stats['requests'] ?></strong></section></div>
<div class="grid two"><section class="card"><h2>Donor records</h2><p class="muted">Review donor records and availability. Keep personal details restricted to authorized staff.</p><a class="button" href="donors.php">Manage donors</a></section><section class="card"><h2>Blood requests</h2><p class="muted">Review, approve, or reject submitted requests.</p><a class="button" href="requests.php">Review requests</a></section></div>
<?php require __DIR__ . '/../includes/footer.php'; ?>

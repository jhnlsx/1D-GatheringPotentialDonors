<?php
declare(strict_types=1);
require_once __DIR__.'/includes/auth.php'; require_login();
require_once __DIR__.'/includes/db.php';
$stmt=$pdo->prepare('SELECT full_name,email,phone,role,created_at FROM users WHERE id=? LIMIT 1');
$stmt->execute([$_SESSION['user_id']]); $user=$stmt->fetch();
if (!$user) { session_destroy(); header('Location: login.php'); exit; }
$roleLabels=['donor'=>'Potential Donor','requester'=>'Blood Requester','admin'=>'Administrator'];
?>
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>My dashboard</title><link rel="stylesheet" href="assets/css/app.css"></head><body class="dashboard-wrap"><header class="dash-header"><a class="brand" href="index.php"><span class="brand-mark">♥</span><span>Potential Blood<strong>Donor Gathering System</strong></span></a><a class="button button-light" href="logout.php">Sign out</a></header><main class="dash-main"><section class="dash-panel"><span class="eyebrow"><?= htmlspecialchars($roleLabels[$user['role']]??'Account') ?></span><h1>Welcome, <?= htmlspecialchars($user['full_name'],ENT_QUOTES,'UTF-8') ?>.</h1><p class="muted">Your account is active. This is the secure account area; role-specific donor and request-management modules can be added here next.</p><div class="dash-links"><a href="profile.php">View profile</a><?php if($user['role']==='requester'): ?><a href="blood_request.php">Create a blood request</a><?php endif; ?><?php if($user['role']==='admin'): ?><a href="admin/">Admin area</a><?php endif; ?></div></section></main></body></html>
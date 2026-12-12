<?php
$pageTitle = $pageTitle ?? 'BloodLink';
$user = current_user();
$base = APP_BASE_URL;
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#b91c1c">
  <title><?= e($pageTitle) ?> | BloodLink</title>
  <link rel="stylesheet" href="<?= e($base) ?>/assets/css/app.css">
  <script src="<?= e($base) ?>/assets/js/app.js" defer></script>
</head>
<body>
<header class="site-header">
  <a class="brand" href="<?= e($base) ?>/index.php"><span class="brand-mark">+</span><span>BloodLink<small>Potential Blood Donor Gathering System</small></span></a>
  <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
  <nav id="site-nav" class="site-nav">
    <a href="<?= e($base) ?>/index.php">Home</a><a href="<?= e($base) ?>/requests.php">Blood Requests</a>
    <?php if ($user): ?>
      <a href="<?= e($base) ?>/dashboard.php">Dashboard</a><a href="<?= e($base) ?>/logout.php" class="nav-cta">Log out</a>
    <?php else: ?>
      <a href="<?= e($base) ?>/login.php">Log in</a><a href="<?= e($base) ?>/register.php" class="nav-cta">Become a Donor</a>
    <?php endif; ?>
  </nav>
</header>
<main class="container">

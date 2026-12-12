<?php
$pageTitle = $pageTitle ?? 'BloodLink';
$user = current_user();
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#b91c1c">
  <title><?= e($pageTitle) ?> | BloodLink</title>
  <link rel="stylesheet" href="assets/css/app.css">
  <script src="assets/js/app.js" defer></script>
</head>
<body>
<header class="site-header">
  <a class="brand" href="index.php"><span class="brand-mark">+</span><span>BloodLink<small>Potential Blood Donor Gathering System</small></span></a>
  <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
  <nav id="site-nav" class="site-nav">
    <a href="index.php">Home</a><a href="requests.php">Blood Requests</a>
    <?php if ($user): ?>
      <a href="dashboard.php">Dashboard</a><a href="logout.php" class="nav-cta">Log out</a>
    <?php else: ?>
      <a href="login.php">Log in</a><a href="register.php" class="nav-cta">Become a Donor</a>
    <?php endif; ?>
  </nav>
</header>
<main class="container">

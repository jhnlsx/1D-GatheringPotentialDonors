<?php
declare(strict_types=1);
session_start();
if (!empty($_SESSION['user_id'])) {
    header('Location: dashboard.php'); exit;
}
?>
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Connect potential blood donors with people and facilities coordinating blood needs.">
<title>Potential Blood Donor Gathering System</title><link rel="stylesheet" href="assets/css/app.css">
</head>
<body>
<header class="site-header"><a class="brand" href="index.php"><span class="brand-mark">♥</span><span>Potential Blood<strong>Donor Gathering System</strong></span></a><nav><a href="#about">About</a><a href="#roles">How it works</a><a href="#contact">Contact</a><a class="nav-login" href="login.php">Sign in</a></nav></header>
<main>
<section class="hero"><div class="hero-copy"><span class="eyebrow">CONNECTING PEOPLE. SUPPORTING COMMUNITIES.</span><h1>Find. Connect.<br><em>Help save lives.</em></h1><p>A community-focused platform for registering potential blood donors and coordinating blood requests with the appropriate people.</p><div class="hero-actions"><a class="button button-primary" href="register.php?role=donor">Become a potential donor <span>→</span></a><a class="button button-light" href="register.php?role=requester">I need blood support</a></div><p class="small-note">Medical screening and donor eligibility are determined only by authorized blood service personnel.</p></div><div class="hero-art" role="img" aria-label="Blood donation illustration"><div class="art-circle"></div><div class="drop">♥</div><div class="art-card"><span>♥</span><div><b>Every connection matters</b><small>Help strengthen the donor community</small></div></div></div></section>
<section class="trust-strip"><div><b>01</b><span>Register securely</span></div><div><b>02</b><span>Keep details updated</span></div><div><b>03</b><span>Coordinate responsibly</span></div></section>
<section class="roles section" id="roles"><div class="section-heading"><span class="eyebrow">GET STARTED</span><h2>Choose how you’ll use the platform</h2><p>Sign in or create an account based on your role.</p></div><div class="role-grid"><article class="role-card"><div class="role-icon">♥</div><h3>Potential Donor</h3><p>Register your details and manage your availability so authorized coordinators can contact you when appropriate.</p><a href="register.php?role=donor">Continue as donor <span>→</span></a></article><article class="role-card"><div class="role-icon">✚</div><h3>Blood Requester</h3><p>Submit a blood request with the required details and follow its coordination status.</p><a href="register.php?role=requester">Continue as requester <span>→</span></a></article><article class="role-card"><div class="role-icon">▣</div><h3>Administrator</h3><p>Authorized administrators manage registrations, requests, and coordination records.</p><a href="login.php?role=admin">Administrator sign in <span>→</span></a></article></div></section>
<section class="info-section" id="about"><div><span class="eyebrow">OUR PURPOSE</span><h2>Making donor coordination more organized.</h2></div><p>This system supports information gathering and communication. It is not a blood bank, hospital, emergency service, or substitute for professional medical assessment.</p></section>
</main><footer id="contact"><a class="brand" href="index.php"><span class="brand-mark">♥</span><span>Potential Blood<strong>Donor Gathering System</strong></span></a><p>For urgent medical needs, contact a hospital or authorized blood service directly.</p><small>© <?= date('Y') ?> Potential Blood Donor Gathering System</small></footer>
</body></html>
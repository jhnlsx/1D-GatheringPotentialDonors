<?php
require_once __DIR__ . '/includes/bootstrap.php';
$pageTitle = 'Connecting Donors, Supporting Lives';
require __DIR__ . '/includes/header.php';
?>
<section class="hero">
  <div><span class="eyebrow">POTENTIAL BLOOD DONOR GATHERING SYSTEM</span>
    <h1>Connecting donors.<br><span style="color:var(--red)">Supporting lives.</span></h1>
    <p>BloodLink helps organize potential donor information, availability updates, and blood request coordination in one accessible platform.</p>
    <div class="actions"><a class="button" href="register.php">Become a Donor</a><a class="button secondary" href="requests.php">View Blood Requests</a></div>
  </div><div class="hero-art" aria-hidden="true">♥</div>
</section>
<section class="grid">
  <article class="card"><h2>Donor Registration</h2><p class="muted">Create a profile and manage your availability information.</p></article>
  <article class="card"><h2>Request Coordination</h2><p class="muted">Submit and monitor blood requests through an organized workflow.</p></article>
  <article class="card"><h2>Authorized Management</h2><p class="muted">Administrators review records and coordinate follow-ups securely.</p></article>
</section>
<?php require __DIR__ . '/includes/footer.php'; ?>

<?php
require_once __DIR__ . '/../includes/bootstrap.php';
$user=require_role('patient');
$pageTitle='Submit Blood Request';$error=null;
if($_SERVER['REQUEST_METHOD']==='POST'){
 verify_csrf();
 $blood=(string)($_POST['blood_type']??'');$units=filter_var($_POST['units_needed']??null,FILTER_VALIDATE_INT);$city=trim((string)($_POST['city']??''));$urgency=(string)($_POST['urgency']??'normal');
 if(!in_array($blood,['A+','A-','B+','B-','AB+','AB-','O+','O-'],true)||!$units||$units<1||$units>20||$city===''||!in_array($urgency,['normal','urgent'],true))$error='Please check the request details.';
 else{$stmt=$pdo->prepare("INSERT INTO blood_requests(requester_id,blood_type,units_needed,city,urgency,status) VALUES(?,?,?,?,?,'pending')");$stmt->execute([$user['id'],$blood,$units,$city,$urgency]);flash('success','Your request was submitted for administrator review.');redirect('requests.php');}
}
require __DIR__ . '/../includes/header.php';
?>
<section class="panel form"><h1>Submit a Blood Request</h1><p class="muted">Requests are reviewed by an administrator before public listing or donor coordination.</p>
<?php if($error): ?><div class="alert error"><?= e($error) ?></div><?php endif; ?>
<form method="post"><input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
<div class="field"><label>Blood type</label><select name="blood_type" required><option value="">Choose</option><?php foreach(['A+','A-','B+','B-','AB+','AB-','O+','O-'] as $v): ?><option><?= $v ?></option><?php endforeach; ?></select></div>
<div class="field"><label>Units needed</label><input type="number" name="units_needed" min="1" max="20" required></div>
<div class="field"><label>City / Municipality</label><input name="city" maxlength="100" required></div>
<div class="field"><label>Urgency</label><select name="urgency"><option value="normal">Normal</option><option value="urgent">Urgent</option></select></div>
<button class="button">Submit request</button></form></section>
<?php require __DIR__ . '/../includes/footer.php'; ?>

<?php
require_once __DIR__ . '/../includes/bootstrap.php';
$user = require_role('patient');
$pageTitle = 'Submit Blood Request';
$error = null;
$bloodTypes = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $patientName = trim((string)($_POST['patient_name'] ?? $user['full_name']));
    $contact = trim((string)($_POST['contact_number'] ?? ''));
    $blood = (string)($_POST['blood_type'] ?? '');
    $units = filter_var($_POST['units_needed'] ?? null, FILTER_VALIDATE_INT);
    $hospital = trim((string)($_POST['hospital'] ?? ''));
    $location = trim((string)($_POST['hospital_location'] ?? ''));
    $city = trim((string)($_POST['city'] ?? ''));
    $dateNeeded = trim((string)($_POST['date_needed'] ?? ''));
    $requestType = trim((string)($_POST['request_type'] ?? ''));
    $urgency = (string)($_POST['urgency'] ?? 'normal');
    $notes = trim((string)($_POST['notes'] ?? ''));

    $validDate = $dateNeeded === '' || (bool)preg_match('/^\\d{4}-\\d{2}-\\d{2}$/', $dateNeeded);
    if ($patientName === '' || !in_array($blood, $bloodTypes, true) || !$units || $units < 1 || $units > 20 || $hospital === '' || $city === '' || !$validDate || !in_array($urgency, ['normal','urgent'], true)) {
        $error = 'Please check the required request details.';
    } elseif ($contact !== '' && !preg_match('/^[0-9+() .-]{7,30}$/', $contact)) {
        $error = 'Please enter a valid contact number.';
    } else {
        $stmt = $pdo->prepare("INSERT INTO blood_requests
            (requester_id,patient_name,contact_number,blood_type,units_needed,hospital,hospital_location,city,date_needed,request_type,urgency,notes,status)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?, 'pending')");
        $stmt->execute([$user['id'],$patientName,$contact !== '' ? $contact : null,$blood,$units,$hospital,$location !== '' ? $location : null,$city,$dateNeeded !== '' ? $dateNeeded : null,$requestType !== '' ? $requestType : null,$urgency,$notes !== '' ? $notes : null]);
        flash('success', 'Your request was submitted for administrator review.');
        redirect('requests.php');
    }
}
require __DIR__ . '/../includes/header.php';
?>
<section class="panel form"><h1>Submit a Blood Request</h1><p class="muted">Requests are reviewed by an administrator before donor coordination.</p>
<?php if ($error): ?><div class="alert error"><?= e($error) ?></div><?php endif; ?>
<form method="post"><input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
<div class="field"><label for="patient_name">Patient name</label><input id="patient_name" name="patient_name" maxlength="120" required value="<?= e($_POST['patient_name'] ?? $user['full_name']) ?>"></div>
<div class="field"><label for="contact_number">Contact number</label><input id="contact_number" name="contact_number" type="tel" maxlength="30" value="<?= e($_POST['contact_number'] ?? '') ?>"></div>
<div class="field"><label for="blood_type">Blood type needed</label><select id="blood_type" name="blood_type" required><option value="">Choose blood type</option><?php foreach ($bloodTypes as $type): ?><option value="<?= e($type) ?>" <?= ($_POST['blood_type'] ?? '')===$type?'selected':'' ?>><?= e($type) ?></option><?php endforeach; ?></select></div>
<div class="field"><label for="units_needed">Units needed</label><input id="units_needed" type="number" name="units_needed" min="1" max="20" required value="<?= e((string)($_POST['units_needed'] ?? '')) ?>"></div>
<div class="field"><label for="hospital">Hospital / blood service facility</label><input id="hospital" name="hospital" maxlength="160" required value="<?= e($_POST['hospital'] ?? '') ?>"></div>
<div class="field"><label for="hospital_location">Hospital address / location</label><input id="hospital_location" name="hospital_location" maxlength="255" value="<?= e($_POST['hospital_location'] ?? '') ?>"></div>
<div class="field"><label for="city">City / Municipality</label><input id="city" name="city" maxlength="100" required value="<?= e($_POST['city'] ?? '') ?>"></div>
<div class="field"><label for="date_needed">Date needed</label><input id="date_needed" type="date" name="date_needed" value="<?= e($_POST['date_needed'] ?? '') ?>"></div>
<div class="field"><label for="request_type">Request type</label><input id="request_type" name="request_type" maxlength="80" placeholder="e.g. Replacement or emergency request" value="<?= e($_POST['request_type'] ?? '') ?>"></div>
<div class="field"><label for="urgency">Urgency</label><select id="urgency" name="urgency"><option value="normal">Normal</option><option value="urgent" <?= ($_POST['urgency'] ?? '')==='urgent'?'selected':'' ?>>Urgent</option></select></div>
<div class="field"><label for="notes">Additional notes</label><textarea id="notes" name="notes" rows="4"><?= e($_POST['notes'] ?? '') ?></textarea></div>
<button class="button" type="submit">Submit request</button></form></section>
<?php require __DIR__ . '/../includes/footer.php'; ?>
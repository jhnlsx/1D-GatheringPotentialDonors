document.addEventListener('DOMContentLoaded', async () => {
  const BL = window.BloodLink;
  const $ = id => document.getElementById(id);
  const account = await BL.requireRole('donor');
  if (!account) return;

  $('accountName').textContent = account.name;
  $('welcomeTitle').textContent = 'Welcome, ' + account.name.split(' ')[0];
  $('avatarInitials').textContent = account.name.split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();

  async function loadProfile() {
    const data = await BL.api('donor.php?action=profile');
    const p = data.profile;
    $('bloodTypeStat').textContent = p.blood_type;
    $('availabilityStat').textContent = p.availability.replaceAll('_',' ');
    $('availabilitySelect').value = p.availability;
    $('profileName').textContent = p.full_name;
    $('profileEmail').textContent = p.email;
    $('profileLocation').textContent = p.municipality + ', ' + p.province;
    $('profileBloodType').textContent = 'Blood type: ' + p.blood_type;
    $('fullName').value = p.full_name || '';
    $('phone').value = p.phone || '';
    $('address').value = p.address || '';
    $('municipality').value = p.municipality || '';
    $('province').value = p.province || '';
  }

  async function loadHistory() {
    const data = await BL.api('donor.php?action=history');
    const rows = $('historyRows');
    $('completedStat').textContent = data.records.filter(x=>x.status==='completed').length;
    $('scheduledStat').textContent = data.records.filter(x=>x.status==='scheduled').length;
    if (!data.records.length) {
      rows.innerHTML = '<tr><td colspan="5" class="empty-cell">No donation records have been added to your account.</td></tr>';
      return;
    }
    rows.innerHTML = data.records.map(r => '<tr><td>' + BL.formatDate(r.donation_date) + '</td><td>' + BL.escapeHtml(r.facility_name) + '</td><td>' + r.units_collected + '</td><td><span class="status-pill ' + BL.escapeHtml(r.status) + '">' + BL.escapeHtml(r.status) + '</span></td><td>' + BL.escapeHtml(r.notes || '—') + '</td></tr>').join('');
  }

  async function loadScheduleRequests() {
    const data = await BL.api('donor.php?action=schedule-requests');
    const rows = $('scheduleRequestRows');
    if (!data.schedule_requests.length) {
      rows.innerHTML = '<tr><td colspan="5" class="empty-cell">You have not submitted any schedule requests.</td></tr>';
      return;
    }
    rows.innerHTML = data.schedule_requests.map(r => '<tr><td>' + BL.formatDate(r.created_at) + '</td><td>' + BL.formatDate(r.preferred_date) + '</td><td>' + BL.escapeHtml(r.preferred_facility) + '</td><td>' + BL.escapeHtml(r.message || '—') + '</td><td><span class="status-pill ' + BL.escapeHtml(r.status) + '">' + BL.escapeHtml(r.status) + '</span></td></tr>').join('');
  }

  async function loadNotifications() {
    const data = await BL.api('notifications.php');
    if (!data.notifications.length) {
      $('notificationList').innerHTML = '<p class="muted">You have no notifications yet.</p>';
      return;
    }
    $('notificationList').innerHTML = data.notifications.map(n => '<article class="notification-item ' + (n.is_read ? '' : 'unread') + '"><span class="notification-dot"></span><div><b>' + BL.escapeHtml(n.title) + '</b><p>' + BL.escapeHtml(n.message) + '</p><small>' + BL.formatDate(n.created_at) + '</small>' + (n.is_read ? '' : '<button class="action-button mark-read" data-id="' + n.id + '" type="button">Mark as read</button>') + '</div></article>').join('');
  }

  $('availabilityForm').addEventListener('submit', async event => {
    event.preventDefault();
    const button = event.currentTarget.querySelector('button');
    button.disabled = true;
    try {
      const values = Object.fromEntries(new FormData(event.currentTarget).entries());
      const result = await BL.api('donor.php?action=availability', {method:'POST',body:values});
      BL.toast(result.message);
      await loadProfile();
    } catch (error) { BL.toast(error.message,'error'); }
    finally { button.disabled = false; }
  });

  $('profileForm').addEventListener('submit', async event => {
    event.preventDefault();
    const button = event.currentTarget.querySelector('button');
    button.disabled = true;
    try {
      const values = Object.fromEntries(new FormData(event.currentTarget).entries());
      const result = await BL.api('donor.php?action=profile',{method:'POST',body:values});
      BL.toast(result.message);
      await loadProfile();
    } catch (error) { BL.toast(error.message,'error'); }
    finally { button.disabled = false; }
  });

  $('scheduleRequestForm').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    try {
      const values = Object.fromEntries(new FormData(form).entries());
      const result = await BL.api('donor.php?action=schedule-request', {method:'POST',body:values});
      BL.toast(result.message);
      form.reset();
      await loadScheduleRequests();
      await loadNotifications();
    } catch (error) { BL.toast(error.message,'error'); }
    finally { button.disabled = false; }
  });

  $('donorPasswordForm').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    try {
      const values = Object.fromEntries(new FormData(form).entries());
      const result = await BL.api('account.php?action=password', {method:'POST',body:values});
      BL.toast(result.message);
      form.reset();
    } catch (error) { BL.toast(error.message,'error'); }
    finally { button.disabled = false; }
  });

  $('notificationList').addEventListener('click', async event => {
    const button = event.target.closest('.mark-read');
    if (!button) return;
    try {
      await BL.api('notifications.php?action=read',{method:'POST',body:{id:button.dataset.id}});
      await loadNotifications();
    } catch (error) { BL.toast(error.message,'error'); }
  });

  try { await Promise.all([loadProfile(),loadHistory(),loadScheduleRequests()]); await loadNotifications(); }
  catch (error) { BL.toast(error.message,'error'); }

  // Refresh profile, history and notifications while the donor portal is open.
  window.setInterval(() => {
    if (!document.hidden) {
      loadProfile().catch(() => {});
      loadHistory().catch(() => {});
      loadScheduleRequests().catch(() => {});
      loadNotifications().catch(() => {});
    }
  }, 30000);
});
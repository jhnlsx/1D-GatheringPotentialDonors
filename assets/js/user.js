document.addEventListener('DOMContentLoaded', async () => {
  const BL = window.BloodLink;
  const $ = id => document.getElementById(id);
  const account = await BL.requireRole('user');
  if (!account) return;
  $('userName').textContent = account.name;
  $('userWelcome').textContent = 'Welcome, ' + account.name.split(' ')[0];
  $('userInitials').textContent = account.name.split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();

  async function loadAccountProfile() {
    const data = await BL.api('account.php?action=profile');
    $('userFullName').value = data.profile.full_name || '';
    $('userPhone').value = data.profile.phone || '';
  }

  async function loadRequests() {
    const data = await BL.api('requests.php?action=list');
    const requests = data.requests;
    $('totalRequests').textContent = requests.length;
    $('pendingRequests').textContent = requests.filter(r=>r.status==='pending').length;
    $('coordinatingRequests').textContent = requests.filter(r=>r.status==='coordinating'||r.status==='under_review').length;
    $('fulfilledRequests').textContent = requests.filter(r=>r.status==='fulfilled').length;
    if (!requests.length) {
      $('requestRows').innerHTML = '<tr><td colspan="8" class="empty-cell">No blood requests yet. Use the form above to submit your first request.</td></tr>';
      return;
    }
    $('requestRows').innerHTML = requests.map(r => '<tr><td>#' + r.id + '</td><td>' + BL.escapeHtml(r.patient_name) + '</td><td>' + BL.escapeHtml(r.blood_type) + '</td><td>' + r.units_requested + '</td><td>' + BL.escapeHtml(r.hospital_name) + '</td><td>' + BL.escapeHtml(r.urgency) + '</td><td><span class="status-pill ' + BL.escapeHtml(r.status) + '">' + BL.escapeHtml(r.status.replaceAll('_',' ')) + '</span></td><td>' + BL.formatDate(r.created_at) + '</td></tr>').join('');
  }

  async function loadNotifications() {
    const data = await BL.api('notifications.php');
    if (!data.notifications.length) {
      $('notificationList').innerHTML = '<p class="muted">You have no notifications yet.</p>';
      return;
    }
    $('notificationList').innerHTML = data.notifications.map(n => '<article class="notification-item ' + (n.is_read ? '' : 'unread') + '"><span class="notification-dot"></span><div><b>' + BL.escapeHtml(n.title) + '</b><p>' + BL.escapeHtml(n.message) + '</p><small>' + BL.formatDate(n.created_at) + '</small>' + (n.is_read ? '' : '<button class="action-button mark-read" data-id="' + n.id + '" type="button">Mark as read</button>') + '</div></article>').join('');
  }

  $('userProfileForm').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    try {
      const values = Object.fromEntries(new FormData(form).entries());
      const result = await BL.api('account.php?action=profile', {method:'POST', body:values});
      BL.toast(result.message);
      $('userName').textContent = values.full_name;
      $('userWelcome').textContent = 'Welcome, ' + values.full_name.split(' ')[0];
      await loadAccountProfile();
    } catch (error) { BL.toast(error.message, 'error'); }
    finally { button.disabled = false; }
  });

  $('userPasswordForm').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    try {
      const values = Object.fromEntries(new FormData(form).entries());
      const result = await BL.api('account.php?action=password', {method:'POST', body:values});
      BL.toast(result.message);
      form.reset();
    } catch (error) { BL.toast(error.message, 'error'); }
    finally { button.disabled = false; }
  });

  $('requestForm').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    try {
      const values = Object.fromEntries(new FormData(form).entries());
      values.units_requested = Number(values.units_requested);
      const result = await BL.api('requests.php?action=create',{method:'POST',body:values});
      BL.toast(result.message);
      form.reset();
      await loadRequests();
      document.getElementById('request-history').scrollIntoView({behavior:'smooth'});
    } catch (error) { BL.toast(error.message,'error'); }
    finally { button.disabled = false; }
  });

  $('refreshRequests').addEventListener('click',()=>loadRequests().catch(e=>BL.toast(e.message,'error')));
  $('notificationList').addEventListener('click', async event => {
    const button = event.target.closest('.mark-read');
    if (!button) return;
    try {
      await BL.api('notifications.php?action=read',{method:'POST',body:{id:button.dataset.id}});
      await loadNotifications();
    } catch (error) { BL.toast(error.message,'error'); }
  });

  try { await Promise.all([loadAccountProfile(),loadRequests(),loadNotifications()]); }
  catch (error) { BL.toast(error.message,'error'); }

  // Refresh status and notification data while the user portal remains open.
  window.setInterval(() => {
    if (!document.hidden) {
      loadRequests().catch(() => {});
      loadNotifications().catch(() => {});
    }
  }, 30000);
});
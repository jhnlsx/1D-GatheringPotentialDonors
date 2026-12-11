document.addEventListener('DOMContentLoaded', async () => {
  const BL = window.BloodLink;
  const $ = id => document.getElementById(id);
  let donorPage = 1, userPage = 1, requestPage = 1;

  function renderPager(id, info, type) {
    const page = info?.page || 1;
    const pages = Math.max(1, info?.pages || 0);
    $(id).innerHTML = '<button class="action-button" data-pager="' + type + '" data-page="' + Math.max(1,page-1) + '" ' + (page <= 1 ? 'disabled' : '') + '>Previous</button><span>Page ' + page + ' of ' + pages + ' · ' + (info?.total || 0) + ' records</span><button class="action-button" data-pager="' + type + '" data-page="' + Math.min(pages,page+1) + '" ' + (page >= pages ? 'disabled' : '') + '>Next</button>';
  }
  const account = await BL.requireRole('admin');
  if (!account) return;
  $('adminName').textContent = account.name;

  async function loadDashboard() {
    const d = await BL.api('admin.php?action=dashboard');
    const s = d.stats;
    $('totalDonors').textContent = s.total_donors;
    $('totalUsers').textContent = s.total_users;
    $('availableDonors').textContent = s.available_donors;
    $('totalBloodRequests').textContent = s.total_blood_requests;
    $('pendingCount').textContent = s.pending_requests;
    $('fulfilledCount').textContent = s.fulfilled_requests;
    const labels = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
    const counts = Object.fromEntries(d.donors_by_blood_type.map(x=>[x.blood_type,Number(x.total)]));
    const max = Math.max(1,...labels.map(x=>counts[x]||0));
    $('bloodTypeChart').innerHTML = labels.map(label => '<div class="chart-bar"><b>' + (counts[label]||0) + '</b><i style="height:' + Math.max(3,((counts[label]||0)/max)*100) + '%"></i><small>' + label + '</small></div>').join('');
  }

  async function loadDonors(page = 1) {
    donorPage = page;
    const params = new URLSearchParams({action:'donors',search:$('donorSearch').value,blood_type:$('donorBlood').value,availability:$('donorAvailability').value,page:String(page)});
    const d = await BL.api('admin.php?' + params.toString());
    renderPager('donorPagination', d.pagination, 'donor');
    if (!d.donors.length) {
      $('donorRows').innerHTML = '<tr><td colspan="7" class="empty-cell">No donor records match your filters.</td></tr>';
      return;
    }
    $('donorRows').innerHTML = d.donors.map(x => '<tr><td>' + BL.escapeHtml(x.full_name) + '</td><td>' + BL.escapeHtml(x.email) + '</td><td>' + BL.escapeHtml(x.phone) + '</td><td>' + BL.escapeHtml(x.blood_type) + '</td><td>' + BL.escapeHtml(x.municipality) + ', ' + BL.escapeHtml(x.province) + '</td><td><span class="status-pill ' + BL.escapeHtml(x.availability) + '">' + BL.escapeHtml(x.availability.replaceAll('_',' ')) + '</span></td><td><select class="availability-edit" data-id="' + x.donor_id + '" aria-label="Set donor availability"><option value="available" ' + (x.availability==='available'?'selected':'') + '>Available</option><option value="temporarily_unavailable" ' + (x.availability==='temporarily_unavailable'?'selected':'') + '>Temporary</option><option value="unavailable" ' + (x.availability==='unavailable'?'selected':'') + '>Unavailable</option></select> <button class="action-button save-donor-status" data-id="' + x.donor_id + '" type="button">Save</button></td></tr>').join('');
  }

  async function loadUsers(page = 1) {
    userPage = page;
    const params = new URLSearchParams({action:'users',search:$('userSearch').value,page:String(page)});
    const d = await BL.api('admin.php?' + params.toString());
    renderPager('userPagination', d.pagination, 'user');
    if (!d.users.length) {
      $('userRows').innerHTML = '<tr><td colspan="6" class="empty-cell">No registered user accounts found.</td></tr>';
      return;
    }
    $('userRows').innerHTML = d.users.map(x => '<tr><td>' + BL.escapeHtml(x.full_name) + '</td><td>' + BL.escapeHtml(x.email) + '</td><td>' + BL.escapeHtml(x.phone) + '</td><td><span class="status-pill ' + BL.escapeHtml(x.status) + '">' + BL.escapeHtml(x.status) + '</span></td><td>' + BL.formatDate(x.created_at) + '</td><td><button class="action-button toggle-user" data-id="' + x.id + '" data-status="' + (x.status==='active'?'suspended':'active') + '" type="button">' + (x.status==='active'?'Suspend':'Reactivate') + '</button></td></tr>').join('');
  }

  async function loadRequests(page = 1) {
    requestPage = page;
    const params = new URLSearchParams({action:'requests',search:$('requestSearch').value,status:$('requestStatusFilter').value,page:String(page)});
    const d = await BL.api('admin.php?' + params.toString());
    renderPager('requestPagination', d.pagination, 'request');
    if (!d.requests.length) {
      $('adminRequestRows').innerHTML = '<tr><td colspan="8" class="empty-cell">No blood requests match your filters.</td></tr>';
      return;
    }
    $('adminRequestRows').innerHTML = d.requests.map(x => '<tr><td>#' + x.id + '</td><td>' + BL.escapeHtml(x.patient_name) + '<small style="display:block;color:#888">' + BL.escapeHtml(x.requester_name) + '</small></td><td>' + BL.escapeHtml(x.blood_type) + '</td><td>' + x.units_requested + '</td><td>' + BL.escapeHtml(x.hospital_name) + '</td><td>' + BL.escapeHtml(x.urgency) + '</td><td><span class="status-pill ' + BL.escapeHtml(x.status) + '">' + BL.escapeHtml(x.status.replaceAll('_',' ')) + '</span></td><td><select class="request-status" data-id="' + x.id + '" aria-label="Update request status"><option value="under_review" ' + (x.status==='under_review'?'selected':'') + '>Under review</option><option value="coordinating" ' + (x.status==='coordinating'?'selected':'') + '>Coordinating</option><option value="fulfilled" ' + (x.status==='fulfilled'?'selected':'') + '>Fulfilled</option><option value="rejected" ' + (x.status==='rejected'?'selected':'') + '>Rejected</option><option value="cancelled" ' + (x.status==='cancelled'?'selected':'') + '>Cancelled</option></select> <button class="action-button save-request-status" data-id="' + x.id + '" type="button">Save</button> <button class="action-button find-matches" data-id="' + x.id + '" type="button">Potential donors</button></td></tr>').join('');
  }

  async function loadActivity() {
    const data = await BL.api('activity.php');
    if (!data.logs.length) {
      $('activityRows').innerHTML = '<tr><td colspan="6" class="empty-cell">No activity has been recorded yet.</td></tr>';
      return;
    }
    $('activityRows').innerHTML = data.logs.map(log => '<tr><td>' + BL.formatDate(log.created_at) + '</td><td>' + BL.escapeHtml(log.actor_type) + '</td><td>' + (log.actor_id || '—') + '</td><td>' + BL.escapeHtml(log.action) + '</td><td>' + BL.escapeHtml((log.entity_type || '—') + (log.entity_id ? ' #' + log.entity_id : '')) + '</td><td>' + BL.escapeHtml(log.description || '—') + '</td></tr>').join('');
  }

  async function loadPotentialDonors(requestId) {
    const data = await BL.api('matching.php?request_id=' + encodeURIComponent(requestId));
    $('matchingSummary').textContent = 'Request #' + data.request.id + ' · ' + data.request.blood_type + ' · ' + data.request.municipality + ' · ' + data.matching_potential_donors.length + ' potential record(s)';
    if (!data.matching_potential_donors.length) {
      $('matchingRows').innerHTML = '<tr><td colspan="6" class="empty-cell">No available potential donor records match these recorded fields.</td></tr>';
    } else {
      $('matchingRows').innerHTML = data.matching_potential_donors.map(d => '<tr><td>' + BL.escapeHtml(d.full_name) + '</td><td>' + BL.escapeHtml(d.phone) + '</td><td>' + BL.escapeHtml(d.blood_type) + '</td><td>' + BL.escapeHtml(d.municipality) + ', ' + BL.escapeHtml(d.province) + '</td><td><span class="status-pill available">Available</span></td><td>' + BL.formatDate(d.last_confirmed_at) + '</td></tr>').join('');
    }
    $('matchingPanel').classList.remove('hidden');
    $('matchingPanel').scrollIntoView({behavior:'smooth',block:'start'});
  }

  async function loadScheduleRequests() {
    const data = await BL.api('admin.php?action=schedule-requests');
    if (!data.schedule_requests.length) {
      $('scheduleRequestRows').innerHTML = '<tr><td colspan="8" class="empty-cell">No donor schedule requests have been submitted.</td></tr>';
      return;
    }
    $('scheduleRequestRows').innerHTML = data.schedule_requests.map(r => '<tr><td>' + BL.escapeHtml(r.donor_name) + '</td><td>' + BL.escapeHtml(r.phone) + '</td><td>' + BL.escapeHtml(r.blood_type) + '</td><td>' + BL.formatDate(r.preferred_date) + '</td><td>' + BL.escapeHtml(r.preferred_facility) + '</td><td>' + BL.escapeHtml(r.message || '—') + '</td><td><span class="status-pill ' + BL.escapeHtml(r.status) + '">' + BL.escapeHtml(r.status) + '</span></td><td><select class="schedule-status" data-id="' + r.id + '" aria-label="Review schedule request"><option value="approved" ' + (r.status==='approved'?'selected':'') + '>Approve</option><option value="declined" ' + (r.status==='declined'?'selected':'') + '>Decline</option><option value="cancelled" ' + (r.status==='cancelled'?'selected':'') + '>Cancel</option></select><button class="action-button save-schedule-status" data-id="' + r.id + '" type="button">Save</button></td></tr>').join('');
  }

  async function loadDonations() {
    const data = await BL.api('admin.php?action=donations');
    if (!data.donations.length) {
      $('donationRows').innerHTML = '<tr><td colspan="7" class="empty-cell">No donation records have been entered yet.</td></tr>';
      return;
    }
    $('donationRows').innerHTML = data.donations.map(d => '<tr><td>' + BL.formatDate(d.donation_date) + '</td><td>' + BL.escapeHtml(d.donor_name) + '</td><td>' + BL.escapeHtml(d.blood_type) + '</td><td>' + d.units_collected + '</td><td>' + BL.escapeHtml(d.facility_name) + '</td><td><span class="status-pill ' + BL.escapeHtml(d.status) + '">' + BL.escapeHtml(d.status) + '</span></td><td>' + BL.escapeHtml(d.recorded_by) + '</td></tr>').join('');
  }

  async function loadAdminProfile() {
    const data = await BL.api('account.php?action=profile');
    $('adminFullName').value = data.profile.full_name || '';
    $('adminEmail').value = data.profile.email || '';
  }

  async function loadNotifications() {
    const d = await BL.api('notifications.php');
    if (!d.notifications.length) {
      $('notificationList').innerHTML = '<p class="muted">No administrator notifications.</p>';
      return;
    }
    $('notificationList').innerHTML = d.notifications.map(n => '<article class="notification-item ' + (n.is_read?'':'unread') + '"><span class="notification-dot"></span><div><b>' + BL.escapeHtml(n.title) + '</b><p>' + BL.escapeHtml(n.message) + '</p><small>' + BL.formatDate(n.created_at) + '</small>' + (n.is_read?'':'<button class="action-button mark-read" data-id="' + n.id + '" type="button">Mark as read</button>') + '</div></article>').join('');
  }

  $('refreshDashboard').addEventListener('click', async()=>{try{await loadDashboard();BL.toast('Dashboard refreshed.');}catch(e){BL.toast(e.message,'error');}});
  $('searchDonors').addEventListener('click',()=>loadDonors(1).catch(e=>BL.toast(e.message,'error')));
  $('searchUsers').addEventListener('click',()=>loadUsers(1).catch(e=>BL.toast(e.message,'error')));
  $('searchRequests').addEventListener('click',()=>loadRequests(1).catch(e=>BL.toast(e.message,'error')));

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-pager]');
    if (!button || button.disabled) return;
    const page = Number(button.dataset.page);
    const pager = button.dataset.pager;
    if (pager === 'donor') loadDonors(page).catch(e=>BL.toast(e.message,'error'));
    if (pager === 'user') loadUsers(page).catch(e=>BL.toast(e.message,'error'));
    if (pager === 'request') loadRequests(page).catch(e=>BL.toast(e.message,'error'));
  });

  $('donorRows').addEventListener('click',async event=>{
    const button=event.target.closest('.save-donor-status'); if(!button)return;
    const select=document.querySelector('.availability-edit[data-id="' + button.dataset.id + '"]');
    try{const d=await BL.api('admin.php?action=donor-availability',{method:'POST',body:{donor_id:Number(button.dataset.id),status:select.value}});BL.toast(d.message);await Promise.all([loadDonors(donorPage),loadDashboard()]);}
    catch(e){BL.toast(e.message,'error');}
  });

  $('userRows').addEventListener('click',async event=>{
    const button=event.target.closest('.toggle-user');if(!button)return;
    if(!window.confirm('Change this user account status?'))return;
    try{const d=await BL.api('admin.php?action=user-status',{method:'POST',body:{user_id:Number(button.dataset.id),status:button.dataset.status}});BL.toast(d.message);await loadUsers(userPage);}
    catch(e){BL.toast(e.message,'error');}
  });

  $('adminRequestRows').addEventListener('click',async event=>{
    const matchButton = event.target.closest('.find-matches');
    if (matchButton) {
      try { await loadPotentialDonors(Number(matchButton.dataset.id)); }
      catch (e) { BL.toast(e.message,'error'); }
      return;
    }
    const button=event.target.closest('.save-request-status');if(!button)return;
    const select=document.querySelector('.request-status[data-id="' + button.dataset.id + '"]');
    if(!window.confirm('Save the new status for this blood request?'))return;
    try{const d=await BL.api('admin.php?action=request-status',{method:'POST',body:{request_id:Number(button.dataset.id),status:select.value}});BL.toast(d.message);await Promise.all([loadRequests(requestPage),loadDashboard()]);}
    catch(e){BL.toast(e.message,'error');}
  });

  $('closeMatching').addEventListener('click',()=>$('matchingPanel').classList.add('hidden'));
  $('refreshActivity').addEventListener('click',()=>loadActivity().catch(e=>BL.toast(e.message,'error')));
  $('refreshDonations').addEventListener('click',()=>loadDonations().catch(e=>BL.toast(e.message,'error')));
  $('refreshScheduleRequests').addEventListener('click',()=>loadScheduleRequests().catch(e=>BL.toast(e.message,'error')));

  $('scheduleRequestRows').addEventListener('click',async event=>{
    const button=event.target.closest('.save-schedule-status');
    if(!button)return;
    const select=document.querySelector('.schedule-status[data-id="' + button.dataset.id + '"]');
    if(!window.confirm('Save the decision for this donor schedule request?'))return;
    try{
      const result=await BL.api('admin.php?action=schedule-status',{method:'POST',body:{schedule_request_id:Number(button.dataset.id),status:select.value}});
      BL.toast(result.message);
      await Promise.all([loadScheduleRequests(),loadNotifications()]);
    }catch(error){BL.toast(error.message,'error');}
  });

  $('adminProfileForm').addEventListener('submit',async event=>{
    event.preventDefault();
    const form=event.currentTarget, button=form.querySelector('[type="submit"]');
    button.disabled=true;
    try{
      const values=Object.fromEntries(new FormData(form).entries());
      const data=await BL.api('account.php?action=profile',{method:'POST',body:values});
      BL.toast(data.message);
      $('adminName').textContent=values.full_name;
    }catch(e){BL.toast(e.message,'error');}
    finally{button.disabled=false;}
  });

  $('adminPasswordForm').addEventListener('submit',async event=>{
    event.preventDefault();
    const form=event.currentTarget, button=form.querySelector('[type="submit"]');
    button.disabled=true;
    try{
      const values=Object.fromEntries(new FormData(form).entries());
      const data=await BL.api('account.php?action=password',{method:'POST',body:values});
      BL.toast(data.message);
      form.reset();
    }catch(e){BL.toast(e.message,'error');}
    finally{button.disabled=false;}
  });

  $('donationForm').addEventListener('submit',async event=>{
    event.preventDefault();
    const form=event.currentTarget, button=form.querySelector('[type="submit"]');
    button.disabled=true;
    try{const values=Object.fromEntries(new FormData(form).entries());['donor_id','request_id','units_collected'].forEach(k=>{if(values[k]==='')delete values[k];else if(values[k]!==undefined)values[k]=Number(values[k]);});const d=await BL.api('admin.php?action=record-donation',{method:'POST',body:values});BL.toast(d.message);form.reset();}
    catch(e){BL.toast(e.message,'error');}
    finally{button.disabled=false;}
  });

  $('notificationList').addEventListener('click',async event=>{
    const button=event.target.closest('.mark-read');if(!button)return;
    try{await BL.api('notifications.php?action=read',{method:'POST',body:{id:button.dataset.id}});await loadNotifications();}
    catch(e){BL.toast(e.message,'error');}
  });

  try{await Promise.all([loadDashboard(),loadDonors(),loadUsers(),loadRequests(),loadNotifications(),loadActivity(),loadDonations(),loadScheduleRequests(),loadAdminProfile()]);}
  catch(error){BL.toast(error.message,'error');}

  // Database-backed dashboard refresh.
  window.setInterval(() => {
    if (!document.hidden) {
      loadDashboard().catch(() => {});
      loadDonors(donorPage).catch(() => {});
      loadUsers(userPage).catch(() => {});
      loadRequests(requestPage).catch(() => {});
      loadNotifications().catch(() => {});
      loadActivity().catch(() => {});
      loadDonations().catch(() => {});
      loadScheduleRequests().catch(() => {});
    }
  }, 30000);
});
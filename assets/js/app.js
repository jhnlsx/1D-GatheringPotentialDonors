(() => {
  const body = document.body;
  const apiBase = body.dataset.apiBase || '../php/api';
  const appRoot = body.dataset.appRoot || '../';
  let csrfToken = '';
  const path = file => new URL(appRoot + file, window.location.href).href;

  function toast(message, type = 'success') {
    let el = document.getElementById('bloodlinkToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'bloodlinkToast';
      el.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:9999;max-width:340px;padding:13px 17px;border-radius:10px;background:#20242c;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.18);font:600 12px DM Sans,Arial;opacity:0;transform:translateY(8px);transition:.2s';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.style.background = type === 'error' ? '#9f172d' : '#20242c';
    requestAnimationFrame(() => { el.style.opacity = '1'; el.style.transform = 'translateY(0)'; });
    clearTimeout(el._timer);
    el._timer = setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(8px)'; }, 3200);
  }

  async function getCsrf() {
    if (csrfToken) return csrfToken;
    const response = await fetch(apiBase + '/auth.php?action=csrf', { credentials: 'same-origin' });
    const data = await response.json();
    if (!response.ok || !data.csrf_token) throw new Error(data.message || 'Unable to start a secure session.');
    csrfToken = data.csrf_token;
    return csrfToken;
  }

  async function api(endpoint, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const headers = { 'Accept': 'application/json', ...(options.headers || {}) };
    const config = { method, headers, credentials: 'same-origin' };
    if (method !== 'GET' && method !== 'HEAD') {
      headers['Content-Type'] = 'application/json';
      headers['X-CSRF-Token'] = await getCsrf();
      config.body = JSON.stringify(options.body || {});
    }
    const response = await fetch(apiBase + '/' + endpoint, config);
    let data;
    try { data = await response.json(); }
    catch { throw new Error('The server returned an unreadable response. Check the PHP error log.'); }
    if (data.csrf_token) csrfToken = data.csrf_token;
    if (!response.ok || data.success === false) {
      const error = new Error(data.message || 'The request could not be completed.');
      error.status = response.status;
      throw error;
    }
    return data;
  }

  async function requireRole(role) {
    try {
      const data = await api('auth.php?action=me');
      if (data.account.role !== role) {
        const destinations = { donor: 'donor/dashboard.html', user: 'user/dashboard.html', admin: 'admin/dashboard.html' };
        window.location.replace(path(destinations[data.account.role] || 'login.html'));
        return null;
      }
      return data.account;
    } catch (error) {
      window.location.replace(path('login.html'));
      return null;
    }
  }

  async function logout() {
    try {
      await api('auth.php?action=logout', { method: 'POST' });
      window.location.replace(path('login.html'));
    } catch (error) { toast(error.message, 'error'); }
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function formatDate(value) {
    if (!value) return '—';
    const date = new Date(String(value).replace(' ', 'T'));
    return Number.isNaN(date.getTime()) ? escapeHtml(value) :
      date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  }

  document.addEventListener('click', event => {
    const logoutButton = event.target.closest('[data-logout]');
    if (logoutButton) { event.preventDefault(); logout(); }
  });

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const mobileMenu = document.getElementById('mobileMenu');
  if (mobileMenu) mobileMenu.addEventListener('click', () => {
    document.getElementById('publicNav')?.classList.toggle('open');
  });

  window.BloodLink = { api, toast, requireRole, escapeHtml, formatDate, path, logout };
})();
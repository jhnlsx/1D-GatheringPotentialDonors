document.addEventListener('DOMContentLoaded', () => {
  const BL = window.BloodLink;
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  function showMessage(element, message, type = 'error') {
    if (!element) return;
    element.textContent = message;
    element.className = 'form-message show ' + type;
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async event => {
      event.preventDefault();
      const button = loginForm.querySelector('[type="submit"]');
      const message = document.getElementById('authMessage');
      button.disabled = true;
      button.textContent = 'Signing in…';
      try {
        const values = Object.fromEntries(new FormData(loginForm).entries());
        const data = await BL.api('auth.php?action=login', { method: 'POST', body: values });
        const routes = { donor: 'donor/dashboard.html', user: 'user/dashboard.html', admin: 'admin/dashboard.html' };
        showMessage(message, 'Login successful. Opening your portal…', 'success');
        window.location.href = BL.path(routes[data.role]);
      } catch (error) {
        showMessage(message, error.message);
      } finally {
        button.disabled = false;
        button.textContent = 'Log in securely';
      }
    });
  }

  if (registerForm) {
    const roleSelect = document.getElementById('accountRole');
    const donorFields = document.getElementById('donorFields');
    const syncRole = () => {
      const donor = roleSelect.value === 'donor';
      donorFields.classList.toggle('hidden', !donor);
      donorFields.querySelectorAll('[data-donor-required]').forEach(field => { field.required = donor; });
    };
    roleSelect.addEventListener('change', syncRole);
    const queryRole = new URLSearchParams(window.location.search).get('role');
    if (queryRole === 'donor' || queryRole === 'user') roleSelect.value = queryRole;
    syncRole();

    registerForm.addEventListener('submit', async event => {
      event.preventDefault();
      const button = registerForm.querySelector('[type="submit"]');
      const message = document.getElementById('authMessage');
      button.disabled = true;
      button.textContent = 'Creating account…';
      try {
        const values = Object.fromEntries(new FormData(registerForm).entries());
        const data = await BL.api('auth.php?action=register', { method: 'POST', body: values });
        showMessage(message, data.message, 'success');
        registerForm.reset();
        roleSelect.value = queryRole === 'user' ? 'user' : 'donor';
        syncRole();
        setTimeout(() => { window.location.href = BL.path('login.html'); }, 1200);
      } catch (error) {
        showMessage(message, error.message);
      } finally {
        button.disabled = false;
        button.textContent = 'Create account';
      }
    });
  }
});
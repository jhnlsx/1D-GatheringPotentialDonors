document.addEventListener('DOMContentLoaded', () => {
  const BL = window.BloodLink;
  const message = document.getElementById('resetMessage');

  function show(text, type) {
    message.textContent = text;
    message.className = 'form-message show ' + type;
  }

  const forgotForm = document.getElementById('forgotPasswordForm');
  if (forgotForm) {
    forgotForm.addEventListener('submit', async event => {
      event.preventDefault();
      const button = forgotForm.querySelector('[type="submit"]');
      button.disabled = true;
      try {
        const values = Object.fromEntries(new FormData(forgotForm).entries());
        const data = await BL.api('password_reset.php?action=request', {method:'POST',body:values});
        show(data.message, 'success');
      } catch (error) {
        show(error.message, 'error');
      } finally {
        button.disabled = false;
      }
    });
  }

  const resetForm = document.getElementById('resetPasswordForm');
  if (resetForm) {
    const token = new URLSearchParams(window.location.search).get('token') || '';
    if (!token) {
      show('The password reset link is missing. Request a new link.', 'error');
      resetForm.querySelector('[type="submit"]').disabled = true;
      return;
    }

    resetForm.addEventListener('submit', async event => {
      event.preventDefault();
      const button = resetForm.querySelector('[type="submit"]');
      button.disabled = true;
      try {
        const values = Object.fromEntries(new FormData(resetForm).entries());
        values.token = token;
        const data = await BL.api('password_reset.php?action=reset', {method:'POST',body:values});
        show(data.message, 'success');
        resetForm.reset();
        setTimeout(() => { window.location.href = BL.path('login.html'); }, 1500);
      } catch (error) {
        show(error.message, 'error');
      } finally {
        button.disabled = false;
      }
    });
  }
});
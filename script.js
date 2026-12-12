'use strict';
function toggleMenu() {
  const menu = document.getElementById('MobileMenu');
  if (menu) menu.classList.toggle('open');
}
function toast(message, type = 'info') {
  let node = document.getElementById('app-toast');
  if (!node) {
    node = document.createElement('div');
    node.id = 'app-toast';
    node.className = 'app-toast';
    node.setAttribute('role', 'status');
    node.setAttribute('aria-live', 'polite');
    document.body.appendChild(node);
  }
  node.textContent = String(message);
  node.dataset.type = type;
  node.classList.add('visible');
  window.clearTimeout(node.hideTimer);
  node.hideTimer = window.setTimeout(() => node.classList.remove('visible'), 3200);
}
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-confirm]').forEach((element) => {
    element.addEventListener('click', (event) => {
      if (!window.confirm(element.dataset.confirm || 'Are you sure?')) event.preventDefault();
    });
  });
});
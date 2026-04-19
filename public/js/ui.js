/**
 * UI Utilities for Leumas Quiz Engine
 */
const UI = {
  toast(message, type = 'accent') {
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      padding: 12px 24px;
      background: var(--bg-elevated);
      color: var(--text);
      border-left: 4px solid var(--${type});
      border-radius: var(--radius-sm);
      box-shadow: var(--shadow-soft);
      z-index: 1000;
      transition: var(--transition);
      transform: translateY(100px);
      opacity: 0;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.transform = 'translateY(0)';
      toast.style.opacity = '1';
    }, 10);

    setTimeout(() => {
      toast.style.transform = 'translateY(100px)';
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 200);
    }, 3000);
  },

  getQueryParams() {
    const params = new URLSearchParams(window.location.search);
    const obj = {};
    for (const [key, value] of params) {
      obj[key] = value;
    }
    return obj;
  },

  formatDate(dateStr) {
    return new Date(dateStr).toLocaleString();
  }
};

window.UI = UI;

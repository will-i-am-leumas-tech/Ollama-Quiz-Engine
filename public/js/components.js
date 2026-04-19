/**
 * Reusable UI Components for Leumas Quiz Engine
 */
const Components = {
  nav(activePage) {
    const pages = [
      { name: 'Explorer', href: 'explorer.html', id: 'explorer' },
      { name: 'Create', href: 'create.html', id: 'create' },
      { name: 'History', href: 'history.html', id: 'history' }
    ];

    return `
      <nav class="top-nav">
        <a href="explorer.html" class="brand">
          <span class="brand-accent">Leumas</span> Quiz Engine
        </a>
        <div class="nav-links">
          ${pages.map(page => `
            <a href="${page.href}" class="${activePage === page.id ? 'active' : ''}">${page.name}</a>
          `).join('')}
        </div>
        <div class="nav-status">
          <span class="badge badge-accent">v0.1.0</span>
        </div>
      </nav>
    `;
  },

  badge(text, type = 'accent') {
    return `<span class="badge badge-${type}">${text}</span>`;
  },

  loading() {
    return `
      <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding: var(--spacing-xl);">
        <div class="loading-spinner mb-md"></div>
        <div class="muted">Loading...</div>
      </div>
    `;
  },

  emptyState(title, message, icon = '🔍') {
    return `
      <div style="text-align: center; padding: var(--spacing-xl); opacity: 0.7;">
        <div style="font-size: 3rem; margin-bottom: var(--spacing-md);">${icon}</div>
        <h3>${title}</h3>
        <p class="muted">${message}</p>
      </div>
    `;
  }
};

window.Components = Components;

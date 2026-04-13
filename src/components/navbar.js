// ─── Navbar Components ────────────────────────────────────────────────────────

import { LABELS } from '../utils/labels.js';

const NAV_ITEMS = [
  { page: 'home',     icon: 'home',        label: LABELS.NAV_HOME },
  { page: 'search',   icon: 'search',      label: LABELS.NAV_SEARCH },
  { page: 'report',   icon: 'bar-chart-2', label: LABELS.NAV_REPORT },
  { page: 'learning', icon: 'book-open',   label: LABELS.NAV_LEARNING },
  { page: 'settings', icon: 'settings',    label: LABELS.NAV_SETTINGS },
];

/**
 * Render top sticky navbar (tablet/desktop)
 */
export function renderNavbar(container) {
  if (!container) return;

  container.innerHTML = `
    <nav class="navbar px-4 md:px-6 flex items-center justify-between gap-4">
      <!-- Logo -->
      <a href="#" onclick="return false" data-nav-page="home" class="flex items-center gap-2.5 flex-shrink-0 cursor-pointer">
        <div class="w-8 h-8 rounded-lg bg-accent-purple flex items-center justify-center">
          <i data-lucide="play" class="w-4 h-4 text-white fill-white"></i>
        </div>
        <span class="font-display font-bold text-[17px] text-text-primary hidden sm:block">YTCluster</span>
      </a>

      <!-- Desktop Nav Links -->
      <div class="hidden md:flex items-center gap-1 flex-1 max-w-xl mx-auto">
        ${NAV_ITEMS.slice(0, 4).map(item => `
          <button
            data-nav-page="${item.page}"
            class="flex items-center gap-2 px-3.5 py-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-elevated transition-all duration-150 text-[13.5px] font-medium relative"
          >
            <i data-lucide="${item.icon}" class="w-4 h-4"></i>
            <span>${item.label}</span>
          </button>
        `).join('')}
      </div>

      <!-- Right side -->
      <div class="flex items-center gap-2 flex-shrink-0">
        <!-- Search shortcut hint (desktop only) -->
        <kbd class="hidden lg:flex items-center gap-1 px-2 py-1 rounded-md text-[11px] text-text-muted border border-border font-mono">/</kbd>

        <!-- Settings button -->
        <button
          data-nav-page="settings"
          class="flex items-center justify-center w-9 h-9 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-elevated transition-all duration-150"
          title="${LABELS.NAV_SETTINGS}"
        >
          <i data-lucide="settings" class="w-4.5 h-4.5"></i>
        </button>
      </div>
    </nav>
  `;

  // Attach nav click handlers
  container.querySelectorAll('[data-nav-page]').forEach(el => {
    el.addEventListener('click', () => {
      const page = el.dataset.navPage;
      import('../main.js').then(({ navigateTo }) => navigateTo(page));
    });
  });
}

/**
 * Render fixed bottom navbar (mobile only)
 */
export function renderBottomNavbar(container) {
  if (!container) return;

  container.innerHTML = `
    <nav class="fixed bottom-0 left-0 right-0 z-30 md:hidden
                bg-bg-elevated/95 backdrop-blur-xl border-t border-border
                flex items-stretch"
         style="padding-bottom: env(safe-area-inset-bottom)">
      ${NAV_ITEMS.map(item => `
        <button
          data-nav-page="${item.page}"
          class="flex-1 flex flex-col items-center justify-center gap-0.5 py-2.5 px-1 relative"
          aria-label="${item.label}"
        >
          <i data-lucide="${item.icon}" class="bottom-nav-icon w-5 h-5 text-text-muted transition-colors duration-150"></i>
          <span class="bottom-nav-label text-[10px] text-text-muted transition-colors duration-150">${item.label}</span>
        </button>
      `).join('')}
    </nav>
  `;

  container.querySelectorAll('[data-nav-page]').forEach(el => {
    el.addEventListener('click', () => {
      const page = el.dataset.navPage;
      // Update active state immediately
      container.querySelectorAll('[data-nav-page]').forEach(btn => {
        btn.classList.remove('bottom-nav-active');
      });
      el.classList.add('bottom-nav-active');

      import('../main.js').then(({ navigateTo }) => navigateTo(page));
    });
  });
}

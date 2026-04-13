import { renderNavbar, renderBottomNavbar } from './components/navbar.js';
import { renderSidebar } from './components/sidebar.js';
import { renderOnboarding } from './components/onboarding.js';
import { initHome } from './modules/home.js';
import { initSearch } from './modules/search.js';
import { initReport } from './modules/report.js';
import { initLearning } from './modules/learning.js';
import { getPrefs } from './utils/storage.js';

// ─── State ───────────────────────────────────────────────────────────────────
let currentPage = 'home';
let dataCache = {};

// ─── Data Loading ─────────────────────────────────────────────────────────────
export async function loadData(key) {
  if (dataCache[key]) return dataCache[key];
  const paths = {
    videos: '/data/videos_result.json',
    clusters: '/data/clusters_info.json',
    elbow: '/data/elbow_data.json',
    search: '/data/search_index.json',
  };
  try {
    const res = await fetch(paths[key]);
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${paths[key]}`);
    const data = await res.json();
    dataCache[key] = data;
    return data;
  } catch (err) {
    console.error(`Failed to load data [${key}]:`, err);
    showDataError(key);
    return null;
  }
}

function showDataError(key) {
  const main = document.getElementById('main-content');
  if (!main) return;
  main.innerHTML = `
    <div class="flex flex-col items-center justify-center min-h-[60vh] gap-4 p-8">
      <div class="text-6xl">⚠️</div>
      <h2 class="font-display text-xl font-bold text-text-primary">Gagal memuat data</h2>
      <p class="text-text-secondary text-center">Tidak dapat memuat file <code class="bg-bg-elevated px-2 py-1 rounded text-accent-cyan">${key}</code>.<br>Pastikan file JSON ada di folder <code class="bg-bg-elevated px-2 py-1 rounded text-accent-cyan">public/data/</code>.</p>
      <button onclick="location.reload()" class="mt-2 px-6 py-2.5 bg-accent-purple hover:bg-accent-purple/80 text-white rounded-lg font-semibold transition-colors">
        Coba Lagi
      </button>
    </div>
  `;
}

// ─── Page Navigation ──────────────────────────────────────────────────────────
const PAGE_MODULES = {
  home: initHome,
  search: initSearch,
  report: initReport,
  learning: initLearning,
  settings: initSettings,
};

const initializedPages = new Set();

export function navigateTo(page, params = {}) {
  if (currentPage === page && !params.force) {
    // If search page, allow re-navigation to update query
    if (page !== 'search') return;
  }

  // Hide all pages
  document.querySelectorAll('.page').forEach(el => {
    el.classList.add('hidden');
    el.classList.remove('page-active');
  });

  const pageEl = document.getElementById(`page-${page}`);
  if (!pageEl) return;

  pageEl.classList.remove('hidden');
  pageEl.classList.add('page-active');

  // Animate in
  pageEl.style.opacity = '0';
  pageEl.style.transform = 'translateY(8px)';
  requestAnimationFrame(() => {
    pageEl.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    pageEl.style.opacity = '1';
    pageEl.style.transform = 'translateY(0)';
  });

  // Update nav active states
  updateNavActiveState(page);

  // Update URL
  const url = new URL(window.location);
  url.searchParams.set('page', page);
  if (params.q) url.searchParams.set('q', params.q);
  else url.searchParams.delete('q');
  window.history.pushState({ page, params }, '', url);

  currentPage = page;
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Init page module
  if (!initializedPages.has(page) || page === 'search') {
    const initFn = PAGE_MODULES[page];
    if (initFn) {
      initFn(pageEl, params);
      if (page !== 'search') initializedPages.add(page);
    }
  }

  // Show/hide sidebar for search page (desktop)
  const sidebarEl = document.getElementById('sidebar-container');
  if (sidebarEl) {
    if (page === 'search') {
      sidebarEl.classList.remove('lg:hidden');
    } else {
      sidebarEl.classList.add('lg:hidden');
    }
  }
}

function updateNavActiveState(page) {
  // Desktop top nav
  document.querySelectorAll('[data-nav-page]').forEach(el => {
    const isActive = el.dataset.navPage === page;
    el.classList.toggle('nav-active', isActive);
  });
}

// ─── Settings Page ────────────────────────────────────────────────────────────
function initSettings(container) {
  const prefs = getPrefs();
  container.innerHTML = `
    <div class="max-w-2xl mx-auto p-6 md:p-8">
      <h1 class="font-display text-2xl font-bold mb-6">⚙️ Pengaturan</h1>

      <div class="space-y-4">
        <div class="bg-bg-card border border-border rounded-xl p-5">
          <h2 class="font-display font-semibold mb-3">Riwayat Pencarian</h2>
          <div id="history-list" class="space-y-2 mb-4">
            ${(prefs.search_history || []).length === 0
              ? '<p class="text-text-muted text-sm">Belum ada riwayat pencarian.</p>'
              : (prefs.search_history || []).map(h => `
                  <div class="flex items-center gap-2 text-sm text-text-secondary">
                    <i data-lucide="clock" class="w-3.5 h-3.5 text-text-muted"></i>
                    <span>${h}</span>
                  </div>`).join('')
            }
          </div>
          <button id="clear-history-btn" class="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm font-medium transition-colors">
            🗑️ Hapus Semua Riwayat
          </button>
        </div>

        <div class="bg-bg-card border border-border rounded-xl p-5">
          <h2 class="font-display font-semibold mb-3">Preferensi Topik</h2>
          <p class="text-text-secondary text-sm mb-3">Topik favoritmu saat ini:</p>
          <div id="pref-clusters" class="flex flex-wrap gap-2 mb-4"></div>
          <button id="reset-prefs-btn" class="px-4 py-2 bg-accent-purple/20 hover:bg-accent-purple/30 text-accent-purple rounded-lg text-sm font-medium transition-colors">
            🔄 Atur Ulang Preferensi
          </button>
        </div>

        <div class="bg-bg-card border border-border rounded-xl p-5">
          <h2 class="font-display font-semibold mb-3">Kemajuan Belajar</h2>
          <p class="text-text-secondary text-sm">
            Bab selesai: <span class="text-text-primary font-semibold">${(prefs.chapters_done || []).length}/8</span>
          </p>
          <button id="reset-progress-btn" class="mt-3 px-4 py-2 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 rounded-lg text-sm font-medium transition-colors">
            ↺ Reset Progress Belajar
          </button>
        </div>
      </div>
    </div>
  `;

  lucide.createIcons();

  // Load cluster names for prefs display
  loadData('clusters').then(data => {
    const prefClusters = document.getElementById('pref-clusters');
    if (!prefClusters || !data) return;
    const ids = prefs.user_clusters || [];
    if (ids.length === 0) {
      prefClusters.innerHTML = '<span class="text-text-muted text-sm">Belum ada topik dipilih.</span>';
      return;
    }
    ids.forEach(id => {
      const c = data.clusters.find(x => x.id === id);
      if (!c) return;
      prefClusters.innerHTML += `<span class="px-3 py-1 rounded-full text-sm font-medium" style="background:${c.color}33;color:${c.color}">${c.icon} ${c.label_id}</span>`;
    });
  });

  document.getElementById('clear-history-btn')?.addEventListener('click', () => {
    const { savePrefs } = require('./utils/storage.js');
    import('./utils/storage.js').then(({ savePrefs, getPrefs }) => {
      const p = getPrefs();
      p.search_history = [];
      savePrefs(p);
      showToast('Riwayat pencarian dihapus', 'success');
      document.getElementById('history-list').innerHTML = '<p class="text-text-muted text-sm">Belum ada riwayat pencarian.</p>';
    });
  });

  document.getElementById('reset-prefs-btn')?.addEventListener('click', () => {
    import('./utils/storage.js').then(({ savePrefs, getPrefs }) => {
      const p = getPrefs();
      p.user_clusters = [];
      p.onboarding_done = false;
      savePrefs(p);
      showToast('Preferensi direset. Muat ulang untuk onboarding.', 'info');
    });
  });

  document.getElementById('reset-progress-btn')?.addEventListener('click', () => {
    import('./utils/storage.js').then(({ savePrefs, getPrefs }) => {
      const p = getPrefs();
      p.chapters_done = [];
      savePrefs(p);
      showToast('Progress belajar direset', 'success');
    });
  });
}

// ─── Toast Notification ───────────────────────────────────────────────────────
export function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const colors = {
    success: 'bg-green-500/20 border-green-500/40 text-green-300',
    error: 'bg-red-500/20 border-red-500/40 text-red-300',
    info: 'bg-accent-purple/20 border-accent-purple/40 text-accent-purple',
    warning: 'bg-yellow-500/20 border-yellow-500/40 text-yellow-300',
  };

  const toast = document.createElement('div');
  toast.className = `pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-sm text-sm font-medium shadow-xl animate-fade-in ${colors[type] || colors.info}`;
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(16px)';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ─── Back to Top ──────────────────────────────────────────────────────────────
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      btn.classList.remove('opacity-0', 'translate-y-4', 'pointer-events-none');
      btn.classList.add('opacity-100', 'translate-y-0');
    } else {
      btn.classList.add('opacity-0', 'translate-y-4', 'pointer-events-none');
      btn.classList.remove('opacity-100', 'translate-y-0');
    }
  }, { passive: true });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ─── Keyboard Shortcut ────────────────────────────────────────────────────────
function initKeyboardShortcuts() {
  document.addEventListener('keydown', e => {
    // Press "/" to focus search bar
    if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      const searchInput = document.getElementById('main-search-input') || document.getElementById('hero-search-input');
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      } else {
        navigateTo('search');
        setTimeout(() => {
          const inp = document.getElementById('main-search-input');
          if (inp) inp.focus();
        }, 400);
      }
    }
    // Escape to close modals
    if (e.key === 'Escape') {
      closeFilterSheet();
    }
  });
}

// ─── Filter Bottom Sheet ──────────────────────────────────────────────────────
export function openFilterSheet(contentHTML) {
  const overlay = document.getElementById('filter-sheet-overlay');
  const sheet = document.getElementById('filter-sheet');
  const content = document.getElementById('filter-sheet-content');
  if (!overlay || !sheet || !content) return;

  content.innerHTML = contentHTML;
  lucide.createIcons();

  overlay.classList.remove('hidden');
  sheet.classList.remove('hidden');
  requestAnimationFrame(() => {
    overlay.classList.add('opacity-100');
    sheet.classList.remove('translate-y-full');
  });

  overlay.onclick = closeFilterSheet;
}

export function closeFilterSheet() {
  const overlay = document.getElementById('filter-sheet-overlay');
  const sheet = document.getElementById('filter-sheet');
  if (!overlay || !sheet) return;

  overlay.classList.remove('opacity-100');
  sheet.classList.add('translate-y-full');

  setTimeout(() => {
    overlay.classList.add('hidden');
    sheet.classList.add('hidden');
  }, 350);
}

// ─── Handle Browser Back/Forward ─────────────────────────────────────────────
window.addEventListener('popstate', (e) => {
  const page = e.state?.page || 'home';
  navigateTo(page, { ...e.state?.params, force: true });
});

// ─── Bootstrap ───────────────────────────────────────────────────────────────
async function bootstrap() {
  // Render shell components
  renderNavbar(document.getElementById('navbar-container'));
  renderBottomNavbar(document.getElementById('bottom-navbar-container'));
  renderSidebar(document.getElementById('sidebar-container'));

  // Init Lucide icons
  lucide.createIcons();

  // Init utilities
  initBackToTop();
  initKeyboardShortcuts();

  // Determine initial page from URL
  const urlParams = new URLSearchParams(window.location.search);
  const initialPage = urlParams.get('page') || 'home';
  const initialQuery = urlParams.get('q') || '';

  // Navigate to initial page
  navigateTo(initialPage, { q: initialQuery });

  // Show onboarding after short delay
  const prefs = getPrefs();
  if (!prefs.onboarding_done) {
    setTimeout(() => {
      renderOnboarding(document.getElementById('onboarding-container'));
    }, 800);
  }
}

document.addEventListener('DOMContentLoaded', bootstrap);

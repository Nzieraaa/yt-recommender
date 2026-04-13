// ─── Search Page Module ───────────────────────────────────────────────────────

import { LABELS } from '../utils/labels.js';
import { searchVideos, getRandomPopularVideos } from '../utils/searchAlgo.js';
import { addSearchHistory, getSearchHistory, clearSearchHistory, getSortPreference, saveSortPreference } from '../utils/storage.js';
import { renderVideoCard } from '../components/videoCard.js';
import { renderSkeletonGrid, renderPageLoader } from '../components/skeleton.js';
import { buildFilterPanel, readFilterState } from '../components/sidebar.js';
import { loadData, navigateTo, openFilterSheet, showToast } from '../main.js';

let allVideos = null;
let allClusters = null;
let searchIndex = null;
let currentFilters = { clusters: [], duration: 'all', dateRange: 'all', sort: 'relevant' };
let currentPage = 1;
let debounceTimer = null;

export async function initSearch(container, params = {}) {
  if (!container) return;

  container.innerHTML = `<div class="flex flex-col h-full">
    ${buildSearchShell()}
  </div>`;

  lucide.createIcons();

  // Load all data
  container.querySelector('#search-results-area').innerHTML = renderPageLoader();

  const [videoData, clusterData, index] = await Promise.all([
    loadData('videos'),
    loadData('clusters'),
    loadData('search'),
  ]);

  if (!videoData || !clusterData || !index) return;

  allVideos = videoData.videos;
  allClusters = clusterData.clusters;
  searchIndex = index;

  // Apply params
  if (params.clusters?.length) currentFilters.clusters = params.clusters;
  if (params.sort) currentFilters.sort = params.sort;
  else currentFilters.sort = getSortPreference();
  currentPage = 1;

  // Populate desktop sidebar
  updateDesktopSidebar();

  // Setup interactions
  setupSearchInput(params.q || '');
  setupMobileFilterBtn();
  loadSearchHistory();

  // Run initial search
  const initialQuery = params.q || '';
  if (initialQuery || params.clusters?.length) {
    runSearch(initialQuery);
  } else {
    showSearchHome();
  }
}

// ─── Search Shell HTML ────────────────────────────────────────────────────────
function buildSearchShell() {
  return `
    <!-- Top Search Bar -->
    <div class="sticky top-0 md:top-[60px] z-20 bg-bg-primary/95 backdrop-blur-md border-b border-border px-4 py-3 flex items-center gap-3">
      <div class="relative flex-1">
        <i data-lucide="search" class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none"></i>
        <input
          id="main-search-input"
          type="text"
          class="search-input"
          placeholder="${LABELS.SEARCH_PLACEHOLDER}"
          autocomplete="off"
        />
        <button id="clear-search-btn" class="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors hidden">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <!-- Mobile Filter Button -->
      <button id="mobile-filter-btn" class="md:hidden flex-shrink-0 flex items-center gap-2 px-3 py-2 bg-bg-elevated border border-border rounded-xl text-sm text-text-secondary hover:text-text-primary transition-colors">
        <i data-lucide="sliders-horizontal" class="w-4 h-4"></i>
      </button>
    </div>

    <!-- Results Area -->
    <div id="search-results-area" class="flex-1">
      <div class="flex items-center justify-center min-h-[50vh]">
        <div class="flex flex-col items-center gap-3">
          <div class="w-10 h-10 border-2 border-accent-purple border-t-transparent rounded-full animate-spin"></div>
          <p class="text-text-muted text-sm">Memuat data...</p>
        </div>
      </div>
    </div>
  `;
}

// ─── Desktop Sidebar Filter ───────────────────────────────────────────────────
function updateDesktopSidebar() {
  if (!allClusters) return;
  const sidebarContent = document.getElementById('sidebar-filter-content');
  if (!sidebarContent) return;

  sidebarContent.innerHTML = buildFilterPanel(allClusters, currentFilters);
  lucide.createIcons();

  // Listen to filter changes on desktop (auto-apply)
  sidebarContent.addEventListener('change', () => {
    const newFilters = readFilterState(sidebarContent);
    currentFilters = { ...currentFilters, ...newFilters };
    saveSortPreference(currentFilters.sort);
    currentPage = 1;
    const q = document.getElementById('main-search-input')?.value?.trim() || '';
    runSearch(q);
  });

  // Reset button
  sidebarContent.querySelector('#filter-reset-btn')?.addEventListener('click', () => {
    currentFilters = { clusters: [], duration: 'all', dateRange: 'all', sort: 'relevant' };
    updateDesktopSidebar();
    currentPage = 1;
    const q = document.getElementById('main-search-input')?.value?.trim() || '';
    runSearch(q);
    showToast('Filter direset', 'info');
  });
}

// ─── Mobile Filter Bottom Sheet ───────────────────────────────────────────────
function setupMobileFilterBtn() {
  document.getElementById('mobile-filter-btn')?.addEventListener('click', () => {
    if (!allClusters) return;
    const html = buildFilterPanel(allClusters, currentFilters);
    openFilterSheet(html);

    // Wait for DOM to be ready in sheet
    setTimeout(() => {
      const sheet = document.getElementById('filter-sheet-content');
      if (!sheet) return;
      lucide.createIcons();

      sheet.querySelector('#filter-reset-btn')?.addEventListener('click', () => {
        currentFilters = { clusters: [], duration: 'all', dateRange: 'all', sort: 'relevant' };
        import('../main.js').then(({ closeFilterSheet }) => closeFilterSheet());
        updateDesktopSidebar();
        currentPage = 1;
        const q = document.getElementById('main-search-input')?.value?.trim() || '';
        runSearch(q);
      });

      sheet.querySelector('#filter-apply-btn')?.addEventListener('click', () => {
        const newFilters = readFilterState(sheet);
        currentFilters = { ...currentFilters, ...newFilters };
        saveSortPreference(currentFilters.sort);
        import('../main.js').then(({ closeFilterSheet }) => closeFilterSheet());
        updateDesktopSidebar();
        currentPage = 1;
        const q = document.getElementById('main-search-input')?.value?.trim() || '';
        runSearch(q);
      });
    }, 100);
  });
}

// ─── Search Input Setup ───────────────────────────────────────────────────────
function setupSearchInput(initialQuery = '') {
  const input = document.getElementById('main-search-input');
  const clearBtn = document.getElementById('clear-search-btn');
  if (!input) return;

  input.value = initialQuery;
  toggleClearBtn(initialQuery);

  input.addEventListener('input', () => {
    const q = input.value;
    toggleClearBtn(q);
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      currentPage = 1;
      if (q.trim().length >= 1) {
        runSearch(q.trim());
      } else {
        showSearchHome();
      }
    }, 300);
  });

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      clearTimeout(debounceTimer);
      const q = input.value.trim();
      currentPage = 1;
      if (q) {
        addSearchHistory(q);
        runSearch(q);
      }
    }
    if (e.key === 'Escape') {
      input.value = '';
      toggleClearBtn('');
      showSearchHome();
    }
  });

  clearBtn?.addEventListener('click', () => {
    input.value = '';
    toggleClearBtn('');
    input.focus();
    showSearchHome();
  });

  if (initialQuery) runSearch(initialQuery);
}

function toggleClearBtn(query) {
  const btn = document.getElementById('clear-search-btn');
  if (!btn) return;
  btn.classList.toggle('hidden', !query);
}

// ─── Search Home (no query) ───────────────────────────────────────────────────
function showSearchHome() {
  const history = getSearchHistory();
  const suggestions = ['tutorial python', 'resep ayam', 'vlog jakarta', 'musik religi', 'animasi anak'];

  const area = document.getElementById('search-results-area');
  if (!area) return;

  area.innerHTML = `
    <div class="p-4 md:p-6 max-w-2xl">
      <!-- Search History -->
      ${history.length > 0 ? `
        <div class="mb-6">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-display font-semibold text-sm text-text-muted uppercase tracking-wider">${LABELS.SEARCH_HISTORY_TITLE}</h3>
            <button id="clear-history-inline" class="text-xs text-red-400 hover:text-red-300 transition-colors">${LABELS.SEARCH_CLEAR_HISTORY}</button>
          </div>
          <div class="flex flex-wrap gap-2">
            ${history.map(h => `
              <button class="search-history-chip flex items-center gap-1.5 px-3 py-1.5 bg-bg-elevated border border-border rounded-lg text-sm text-text-secondary hover:text-text-primary hover:border-accent-purple transition-all"
                      data-query="${h}">
                <i data-lucide="clock" class="w-3 h-3"></i>${h}
              </button>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- Suggestions -->
      <div>
        <h3 class="font-display font-semibold text-sm text-text-muted uppercase tracking-wider mb-3">${LABELS.SEARCH_SUGGESTION}</h3>
        <div class="flex flex-wrap gap-2">
          ${suggestions.map(s => `
            <button class="search-suggestion-chip px-3 py-1.5 bg-bg-card border border-border rounded-lg text-sm text-text-secondary hover:text-accent-purple hover:border-accent-purple transition-all"
                    data-query="${s}">
              🔍 ${s}
            </button>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  lucide.createIcons();

  // History chip clicks
  area.querySelectorAll('.search-history-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const q = btn.dataset.query;
      const input = document.getElementById('main-search-input');
      if (input) { input.value = q; toggleClearBtn(q); }
      currentPage = 1;
      runSearch(q);
    });
  });

  // Suggestion clicks
  area.querySelectorAll('.search-suggestion-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const q = btn.dataset.query;
      const input = document.getElementById('main-search-input');
      if (input) { input.value = q; toggleClearBtn(q); }
      currentPage = 1;
      runSearch(q);
    });
  });

  // Clear history
  document.getElementById('clear-history-inline')?.addEventListener('click', () => {
    clearSearchHistory();
    showSearchHome();
    showToast('Riwayat dihapus', 'info');
  });
}

// ─── Run Search ───────────────────────────────────────────────────────────────
function runSearch(query) {
  if (!allVideos || !searchIndex) return;

  const area = document.getElementById('search-results-area');
  if (!area) return;

  // Show skeleton
  area.innerHTML = renderSkeletonGrid(6, window.innerWidth < 768);

  // Small delay for UX
  setTimeout(() => {
    const result = searchVideos(query, searchIndex, allVideos, currentFilters, currentPage);
    renderSearchResults(result, query);
  }, 150);
}

// ─── Render Search Results ────────────────────────────────────────────────────
function renderSearchResults({ results, total, pages, relevantCluster, query }, q) {
  const area = document.getElementById('search-results-area');
  if (!area) return;

  const keywords = q ? q.toLowerCase().split(/\s+/).filter(w => w.length >= 2) : [];

  if (total === 0) {
    renderEmptyState(area, q);
    return;
  }

  // Add to history
  if (q.trim().length >= 2) addSearchHistory(q.trim());

  area.innerHTML = `
    <!-- Result Summary -->
    <div class="px-4 md:px-5 py-3 flex items-center flex-wrap gap-2 border-b border-border">
      <p class="text-sm text-text-secondary flex-1">
        ${q ? LABELS.SEARCH_RESULTS(formatNumber(total), q) : LABELS.SEARCH_RESULTS_ALL(formatNumber(total))}
      </p>
      ${relevantCluster ? `
        <span class="text-xs px-2.5 py-1 rounded-full font-medium"
              style="background:${relevantCluster.color}22;color:${relevantCluster.color}">
          Cluster: ${relevantCluster.label}
        </span>
      ` : ''}
    </div>

    <!-- Grid -->
    <div class="video-grid">
      ${results.map(v => renderVideoCard(v, { showSimilarity: !!q, keywords })).join('')}
    </div>

    <!-- Pagination -->
    ${pages > 1 ? renderPagination(currentPage, pages) : ''}
  `;

  lucide.createIcons();

  // Pagination clicks
  area.querySelectorAll('.pagination-btn:not([disabled])').forEach(btn => {
    btn.addEventListener('click', () => {
      const pg = parseInt(btn.dataset.page);
      if (!isNaN(pg) && pg !== currentPage) {
        currentPage = pg;
        runSearch(q);
        document.getElementById('search-results-area')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

// ─── Empty State ──────────────────────────────────────────────────────────────
function renderEmptyState(area, query) {
  const fallback = allVideos ? getRandomPopularVideos(allVideos, 3) : [];

  area.innerHTML = `
    <div class="empty-state">
      <svg width="120" height="100" viewBox="0 0 120 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="38" fill="#272727" stroke="#3F3F3F" stroke-width="2"/>
        <circle cx="50" cy="50" r="20" fill="#1A1A1A" stroke="#3F3F3F" stroke-width="1.5"/>
        <line x1="73" y1="73" x2="92" y2="92" stroke="#3F3F3F" stroke-width="4" stroke-linecap="round"/>
        <line x1="44" y1="44" x2="56" y2="56" stroke="#3F3F3F" stroke-width="2" stroke-linecap="round"/>
      </svg>
      <h3 class="font-display text-xl font-bold text-text-primary">${LABELS.SEARCH_EMPTY_TITLE}</h3>
      <p class="text-text-secondary text-sm max-w-xs">${LABELS.SEARCH_EMPTY_DESC}</p>
      ${query ? `<p class="text-text-muted text-xs">Kata kunci: "<span class="text-text-secondary">${query}</span>"</p>` : ''}
    </div>

    ${fallback.length > 0 ? `
      <div class="px-4 md:px-5 pb-8">
        <h3 class="font-display font-semibold text-sm text-text-muted uppercase tracking-wider mb-3">Video Populer Lainnya</h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          ${fallback.map(v => renderVideoCard(v)).join('')}
        </div>
      </div>
    ` : ''}
  `;

  lucide.createIcons();
}

// ─── Pagination ───────────────────────────────────────────────────────────────
function renderPagination(current, total) {
  const pages = [];
  const delta = 2;

  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= current - delta && i <= current + delta)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...');
    }
  }

  return `
    <div class="flex items-center justify-center gap-1.5 py-6 flex-wrap">
      <button class="pagination-btn" data-page="${current - 1}" ${current === 1 ? 'disabled' : ''}>
        <i data-lucide="chevron-left" class="w-4 h-4"></i>
      </button>
      ${pages.map(p => p === '...'
        ? `<span class="pagination-btn cursor-default">…</span>`
        : `<button class="pagination-btn ${p === current ? 'active' : ''}" data-page="${p}">${p}</button>`
      ).join('')}
      <button class="pagination-btn" data-page="${current + 1}" ${current === total ? 'disabled' : ''}>
        <i data-lucide="chevron-right" class="w-4 h-4"></i>
      </button>
    </div>
  `;
}

// ─── Helper ───────────────────────────────────────────────────────────────────
function formatNumber(n) {
  return n?.toLocaleString('id-ID') || '0';
}

function loadSearchHistory() {
  // Pre-load into sidebar if visible
}

// ─── Sidebar Filter Component ─────────────────────────────────────────────────

import { LABELS } from '../utils/labels.js';

export function renderSidebar(container) {
  if (!container) return;
  // Sidebar is rendered empty initially; content injected by search.js
  container.innerHTML = `
    <div id="desktop-sidebar" class="h-full flex flex-col bg-bg-primary">
      <div class="p-4 border-b border-border">
        <h2 class="font-display font-semibold text-sm text-text-muted uppercase tracking-widest">
          ${LABELS.FILTER_TITLE}
        </h2>
      </div>
      <div id="sidebar-filter-content" class="flex-1 overflow-y-auto">
        <!-- Populated by search.js -->
        <div class="p-4 text-text-muted text-sm">Navigasi ke halaman Cari untuk melihat filter.</div>
      </div>
    </div>
  `;
}

/**
 * Build filter panel HTML (used by both desktop sidebar and mobile bottom sheet)
 */
export function buildFilterPanel(clusters, currentFilters = {}, onApply) {
  const { clusters: selectedClusters = [], duration = 'all', dateRange = 'all', sort = 'relevant' } = currentFilters;

  const html = `
    <div>
      <!-- Header -->
      <div class="flex items-center justify-between p-4 border-b border-border">
        <h3 class="font-display font-semibold text-text-primary">${LABELS.FILTER_TITLE}</h3>
        <button id="filter-reset-btn" class="text-xs text-red-400 hover:text-red-300 font-medium transition-colors">
          ${LABELS.FILTER_RESET}
        </button>
      </div>

      <!-- Sort -->
      <div class="filter-section">
        <p class="filter-label">${LABELS.FILTER_SORT}</p>
        ${[
          { val: 'relevant',   label: LABELS.FILTER_SORT_RELEVANT },
          { val: 'popular',    label: LABELS.FILTER_SORT_POPULAR },
          { val: 'newest',     label: LABELS.FILTER_SORT_NEWEST },
          { val: 'engagement', label: LABELS.FILTER_SORT_ENGAGEMENT },
        ].map(o => `
          <label class="filter-radio">
            <input type="radio" name="filter-sort" value="${o.val}" ${sort === o.val ? 'checked' : ''} />
            ${o.label}
          </label>
        `).join('')}
      </div>

      <!-- Duration -->
      <div class="filter-section">
        <p class="filter-label">${LABELS.FILTER_DURATION}</p>
        ${[
          { val: 'all',    label: 'Semua Durasi' },
          { val: 'short',  label: LABELS.FILTER_DURATION_SHORT },
          { val: 'medium', label: LABELS.FILTER_DURATION_MEDIUM },
          { val: 'long',   label: LABELS.FILTER_DURATION_LONG },
        ].map(o => `
          <label class="filter-radio">
            <input type="radio" name="filter-duration" value="${o.val}" ${duration === o.val ? 'checked' : ''} />
            ${o.label}
          </label>
        `).join('')}
      </div>

      <!-- Date Range -->
      <div class="filter-section">
        <p class="filter-label">${LABELS.FILTER_DATE}</p>
        ${[
          { val: 'all',     label: LABELS.FILTER_DATE_ALL },
          { val: 'month',   label: LABELS.FILTER_DATE_MONTH },
          { val: '6months', label: LABELS.FILTER_DATE_6MONTHS },
          { val: 'year',    label: LABELS.FILTER_DATE_YEAR },
        ].map(o => `
          <label class="filter-radio">
            <input type="radio" name="filter-date" value="${o.val}" ${dateRange === o.val ? 'checked' : ''} />
            ${o.label}
          </label>
        `).join('')}
      </div>

      <!-- Clusters -->
      <div class="filter-section">
        <p class="filter-label">${LABELS.FILTER_CLUSTER}</p>
        ${clusters.map(c => `
          <label class="filter-checkbox">
            <input type="checkbox" name="filter-cluster" value="${c.id}"
                   ${selectedClusters.includes(c.id) ? 'checked' : ''} />
            <span class="w-2.5 h-2.5 rounded-full flex-shrink-0" style="background:${c.color}"></span>
            <span class="flex-1 line-clamp-1">${c.icon} ${c.label_id}</span>
          </label>
        `).join('')}
      </div>

      <!-- Apply button (mobile only) -->
      <div class="p-4 md:hidden">
        <button id="filter-apply-btn" class="btn-primary w-full justify-center">
          ${LABELS.FILTER_APPLY}
        </button>
      </div>
    </div>
  `;

  return html;
}

/**
 * Read current filter state from a filter panel DOM element
 */
export function readFilterState(panelEl) {
  if (!panelEl) return {};

  const sortEl = panelEl.querySelector('input[name="filter-sort"]:checked');
  const durationEl = panelEl.querySelector('input[name="filter-duration"]:checked');
  const dateEl = panelEl.querySelector('input[name="filter-date"]:checked');
  const clusterEls = [...panelEl.querySelectorAll('input[name="filter-cluster"]:checked')];

  return {
    sort: sortEl?.value || 'relevant',
    duration: durationEl?.value || 'all',
    dateRange: dateEl?.value || 'all',
    clusters: clusterEls.map(el => parseInt(el.value)),
  };
}

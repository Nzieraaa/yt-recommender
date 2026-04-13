// ─── Home Page Module ─────────────────────────────────────────────────────────

import { LABELS } from '../utils/labels.js';
import { formatNumber, formatScore } from '../utils/formatter.js';
import { getTrendingVideos, getRecommendedVideos } from '../utils/searchAlgo.js';
import { getUserClusters } from '../utils/storage.js';
import { renderVideoCard, renderTrendingCard } from '../components/videoCard.js';
import { renderSkeletonGrid, renderSkeletonTrending } from '../components/skeleton.js';
import { loadData, navigateTo } from '../main.js';

let homeInitialized = false;

export async function initHome(container) {
  if (!container) return;

  container.innerHTML = buildHomeShell();

  // Load data
  const [videoData, clusterData] = await Promise.all([
    loadData('videos'),
    loadData('clusters'),
  ]);

  if (!videoData || !clusterData) return;

  const videos = videoData.videos;
  const clusters = clusterData.clusters;
  const meta = videoData.metadata;

  // Animate hero counters
  animateCounters(meta);

  // Setup hero search
  initHeroSearch();

  // Setup cluster chips
  renderClusterChips(clusters);

  // Trending section
  renderTrendingSection(videos);

  // Recommendations (if prefs exist)
  renderRecommendationSection(videos, clusters);

  // Category section
  renderCategorySection(clusters);

  homeInitialized = true;
}

// ─── Refresh Recommendations (called after onboarding) ────────────────────────
export function refreshRecommendations() {
  loadData('videos').then(videoData => {
    if (!videoData) return;
    loadData('clusters').then(clusterData => {
      if (!clusterData) return;
      renderRecommendationSection(videoData.videos, clusterData.clusters);
    });
  });
}

// ─── Shell HTML ───────────────────────────────────────────────────────────────
function buildHomeShell() {
  return `
    <!-- HERO -->
    <section class="hero-bg px-4 pt-10 pb-12 md:pt-16 md:pb-16 text-center">
      <div class="max-w-3xl mx-auto">
        <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-purple/10 border border-accent-purple/20 text-accent-purple text-xs font-semibold mb-4 font-display tracking-wide uppercase">
          <i data-lucide="cpu" class="w-3.5 h-3.5"></i>
          K-Means Clustering ML
        </div>
        <h1 class="font-display text-3xl md:text-5xl font-extrabold text-text-primary leading-tight mb-3">
          ${LABELS.HERO_TITLE}
        </h1>
        <p class="text-text-secondary text-base md:text-lg mb-10">
          ${LABELS.HERO_SUBTITLE}
        </p>

        <!-- Animated Counters -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <div class="bg-bg-card/60 border border-border rounded-xl p-4">
            <div class="hero-counter" id="counter-videos">0</div>
            <div class="text-text-muted text-xs mt-1">${LABELS.HERO_STAT_VIDEOS}</div>
          </div>
          <div class="bg-bg-card/60 border border-border rounded-xl p-4">
            <div class="hero-counter" id="counter-channels">0</div>
            <div class="text-text-muted text-xs mt-1">${LABELS.HERO_STAT_CHANNELS}</div>
          </div>
          <div class="bg-bg-card/60 border border-border rounded-xl p-4">
            <div class="hero-counter" id="counter-clusters">0</div>
            <div class="text-text-muted text-xs mt-1">${LABELS.HERO_STAT_CLUSTERS}</div>
          </div>
          <div class="bg-bg-card/60 border border-border rounded-xl p-4">
            <div class="hero-counter" id="counter-score">0</div>
            <div class="text-text-muted text-xs mt-1">${LABELS.HERO_STAT_SCORE}</div>
          </div>
        </div>

        <!-- Hero Search Bar -->
        <div class="relative max-w-xl mx-auto mb-6">
          <i data-lucide="search" class="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-text-muted pointer-events-none"></i>
          <input
            id="hero-search-input"
            type="text"
            class="search-input pr-20"
            placeholder="${LABELS.SEARCH_PLACEHOLDER}"
            autocomplete="off"
          />
          <button id="hero-search-btn"
            class="absolute right-2 top-1/2 -translate-y-1/2 btn-primary py-2 px-4 text-sm">
            Cari
          </button>
        </div>

        <!-- Cluster Chips -->
        <div id="cluster-chips" class="flex flex-wrap justify-center gap-2"></div>
      </div>
    </section>

    <!-- TRENDING -->
    <section class="pt-8 pb-4">
      <div class="section-header">
        <h2 class="section-title">${LABELS.TRENDING_TITLE}</h2>
        <button class="text-sm text-text-muted hover:text-accent-purple transition-colors" onclick="import('/src/modules/search.js').then(m=>m.initSearch(document.getElementById('page-search'),{sort:'popular'}));import('/src/main.js').then(m=>m.navigateTo('search'))">
          ${LABELS.SEE_ALL}
        </button>
      </div>
      <div id="trending-container" class="px-4 md:px-5 lg:px-6">
        ${renderSkeletonTrending(5)}
      </div>
    </section>

    <!-- RECOMMENDATIONS -->
    <section id="recommendation-section" class="pt-6 pb-4 hidden">
      <div class="section-header">
        <h2 class="section-title">${LABELS.RECOMMENDATION_TITLE}</h2>
      </div>
      <div id="recommendation-container"></div>
    </section>

    <!-- CATEGORIES -->
    <section class="pt-6 pb-8">
      <div class="section-header">
        <h2 class="section-title">${LABELS.CATEGORY_TITLE}</h2>
      </div>
      <div id="category-container" class="px-4 md:px-5 lg:px-6">
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          ${Array.from({length: 10}, () => `<div class="skeleton rounded-xl h-28"></div>`).join('')}
        </div>
      </div>
    </section>
  `;
}

// ─── Counter Animation ────────────────────────────────────────────────────────
function animateCounters(meta) {
  const counters = [
    { id: 'counter-videos',   target: meta.total_videos || 4638,  format: n => formatNumber(n) },
    { id: 'counter-channels', target: meta.total_channels || 264,  format: n => formatNumber(n) },
    { id: 'counter-clusters', target: meta.total_clusters || 10,   format: n => n.toString() },
    { id: 'counter-score',    target: meta.silhouette_score || 0.0625, format: n => n.toFixed(4) },
  ];

  counters.forEach(({ id, target, format }) => {
    const el = document.getElementById(id);
    if (!el) return;

    if (typeof gsap !== 'undefined') {
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target,
        duration: 2,
        ease: 'power2.out',
        delay: 0.3,
        onUpdate: () => { el.textContent = format(obj.val); },
        onComplete: () => { el.textContent = format(target); },
      });
    } else {
      el.textContent = format(target);
    }
  });

  // Animate counter cards in with GSAP
  if (typeof gsap !== 'undefined') {
    gsap.from('#counter-videos, #counter-channels, #counter-clusters, #counter-score', {
      opacity: 0, y: 20, stagger: 0.1, duration: 0.6, ease: 'power2.out', delay: 0.2,
    });
  }
}

// ─── Hero Search ──────────────────────────────────────────────────────────────
function initHeroSearch() {
  const input = document.getElementById('hero-search-input');
  const btn = document.getElementById('hero-search-btn');

  function doSearch() {
    const q = input?.value?.trim();
    navigateTo('search', { q: q || '' });
  }

  btn?.addEventListener('click', doSearch);
  input?.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
}

// ─── Cluster Chips ────────────────────────────────────────────────────────────
function renderClusterChips(clusters) {
  const container = document.getElementById('cluster-chips');
  if (!container) return;

  let activeChip = null;

  container.innerHTML = clusters.map(c => `
    <button
      class="cluster-chip"
      data-cluster-id="${c.id}"
      style="background:${c.color}22;color:${c.color}"
    >
      ${c.icon} ${c.label_id}
    </button>
  `).join('');

  container.querySelectorAll('.cluster-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const id = parseInt(chip.dataset.clusterId);
      if (activeChip === chip) {
        // Deactivate
        chip.style.background = clusters.find(c=>c.id===id)?.color + '22';
        chip.style.borderColor = 'transparent';
        activeChip = null;
        navigateTo('search', { cluster: null });
      } else {
        // Deactivate previous
        if (activeChip) {
          const prevId = parseInt(activeChip.dataset.clusterId);
          const prevC = clusters.find(c => c.id === prevId);
          if (prevC) activeChip.style.background = prevC.color + '22';
          activeChip.style.borderColor = 'transparent';
        }
        // Activate new
        chip.style.background = clusters.find(c=>c.id===id)?.color + '44';
        chip.style.borderColor = clusters.find(c=>c.id===id)?.color;
        activeChip = chip;
        navigateTo('search', { q: '', clusters: [id] });
      }
    });
  });
}

// ─── Trending Section ─────────────────────────────────────────────────────────
function renderTrendingSection(videos) {
  const container = document.getElementById('trending-container');
  if (!container) return;

  const trending = getTrendingVideos(videos, 10);

  container.innerHTML = `
    <div class="relative">
      <!-- Prev/Next Arrows (desktop) -->
      <button id="trend-prev" class="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 z-10 w-8 h-8 rounded-full bg-bg-elevated border border-border hidden lg:flex items-center justify-center hover:bg-bg-card transition-colors shadow-lg">
        <i data-lucide="chevron-left" class="w-4 h-4 text-text-secondary"></i>
      </button>
      <div id="trending-row" class="trending-row">
        ${trending.map(v => renderTrendingCard(v)).join('')}
      </div>
      <button id="trend-next" class="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 z-10 w-8 h-8 rounded-full bg-bg-elevated border border-border hidden lg:flex items-center justify-center hover:bg-bg-card transition-colors shadow-lg">
        <i data-lucide="chevron-right" class="w-4 h-4 text-text-secondary"></i>
      </button>
    </div>
  `;

  lucide.createIcons();

  // Arrow scroll
  const row = document.getElementById('trending-row');
  document.getElementById('trend-prev')?.addEventListener('click', () => {
    row?.scrollBy({ left: -280, behavior: 'smooth' });
  });
  document.getElementById('trend-next')?.addEventListener('click', () => {
    row?.scrollBy({ left: 280, behavior: 'smooth' });
  });
}

// ─── Recommendation Section ───────────────────────────────────────────────────
function renderRecommendationSection(videos, clusters) {
  const section = document.getElementById('recommendation-section');
  const container = document.getElementById('recommendation-container');
  if (!section || !container) return;

  const clusterIds = getUserClusters();
  if (!clusterIds || clusterIds.length === 0) {
    section.classList.add('hidden');
    return;
  }

  const recs = getRecommendedVideos(videos, clusterIds, 6);
  if (recs.length === 0) {
    section.classList.add('hidden');
    return;
  }

  section.classList.remove('hidden');
  container.innerHTML = `<div class="video-grid">${recs.map(v => renderVideoCard(v)).join('')}</div>`;
  lucide.createIcons();
}

// ─── Category Section ─────────────────────────────────────────────────────────
function renderCategorySection(clusters) {
  const container = document.getElementById('category-container');
  if (!container) return;

  container.innerHTML = `
    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
      ${clusters.map(c => `
        <div class="category-card cursor-pointer"
             style="background:linear-gradient(135deg,${c.color}22,${c.color}08);border-color:${c.color}33"
             onclick="import('/src/main.js').then(m=>m.navigateTo('search',{clusters:[${c.id}]}))">
          <div class="text-3xl mb-2">${c.icon}</div>
          <h3 class="font-display font-bold text-[13px] text-text-primary leading-tight mb-1">${c.label_id}</h3>
          <p class="text-[11px] text-text-muted mb-2">${formatNumber(c.total_videos)} video</p>
          <div class="category-keywords">
            <div class="flex flex-wrap gap-1">
              ${(c.top_keywords || []).slice(0, 4).map(kw =>
                `<span class="text-[10px] px-1.5 py-0.5 rounded font-medium" style="background:${c.color}22;color:${c.color}">${kw}</span>`
              ).join('')}
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;

  lucide.createIcons();
}

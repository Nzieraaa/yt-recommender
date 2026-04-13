// ─── Report Page Module ───────────────────────────────────────────────────────

import { LABELS } from '../utils/labels.js';
import { formatNumber, formatViews, formatEngagement, formatScore, formatDate } from '../utils/formatter.js';
import {
  renderElbowChart, renderScatterChart, renderDoughnutChart,
  renderAvgViewsChart, renderTrendChart, renderDurationChart,
  renderSilhouetteChart, renderHeatmapChart, animateChartOnScroll,
} from '../components/charts.js';
import { renderSkeletonStats, renderPageLoader } from '../components/skeleton.js';
import { loadData } from '../main.js';

let sortState = { col: 'total_videos', dir: 'desc' };
let tableData = [];
let tableFilter = '';
let tablePage = 1;
const TABLE_PER_PAGE = 20;

export async function initReport(container) {
  if (!container) return;

  container.innerHTML = `
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="px-4 md:px-6 pt-8 pb-4">
        <h1 class="font-display text-2xl md:text-3xl font-extrabold text-text-primary mb-1">${LABELS.REPORT_TITLE}</h1>
        <p class="text-text-secondary text-sm">${LABELS.REPORT_SUBTITLE}</p>
      </div>
      <div id="report-body">${renderPageLoader()}</div>
    </div>
  `;

  const [videoData, clusterData, elbowData] = await Promise.all([
    loadData('videos'),
    loadData('clusters'),
    loadData('elbow'),
  ]);

  if (!videoData || !clusterData || !elbowData) return;

  const videos = videoData.videos;
  const clusters = clusterData.clusters;
  const meta = videoData.metadata;

  tableData = videos;

  document.getElementById('report-body').innerHTML = buildReportBody();
  lucide.createIcons();

  // Animate stat counters
  animateStatCounters(meta);

  // Render all charts (with scroll animation)
  scheduleCharts(videos, clusters, elbowData);

  // Cluster Table
  renderClusterTable(clusters, videos);

  // Raw Data Table
  renderRawDataTable();

  // Download buttons
  setupDownloadButtons(videoData);
}

// ─── Body HTML ────────────────────────────────────────────────────────────────
function buildReportBody() {
  return `
    <!-- Stat Cards -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 px-4 md:px-6 pb-6">
      ${[
        { id: 'stat-videos',   icon: 'play-circle', label: LABELS.STAT_TOTAL_VIDEOS,   color: '#8B5CF6' },
        { id: 'stat-clusters', icon: 'layers',      label: LABELS.STAT_TOTAL_CLUSTERS, color: '#06B6D4' },
        { id: 'stat-score',    icon: 'activity',    label: LABELS.STAT_SILHOUETTE,     color: '#10B981' },
        { id: 'stat-channels', icon: 'tv',          label: LABELS.STAT_TOTAL_CHANNELS, color: '#F59E0B' },
      ].map(s => `
        <div class="stat-card">
          <div class="flex items-center gap-2 mb-2">
            <div class="w-8 h-8 rounded-lg flex items-center justify-center" style="background:${s.color}22">
              <i data-lucide="${s.icon}" class="w-4 h-4" style="color:${s.color}"></i>
            </div>
            <span class="text-text-muted text-xs font-display uppercase tracking-wider">${s.label}</span>
          </div>
          <div id="${s.id}" class="font-display text-2xl font-extrabold text-text-primary">—</div>
        </div>
      `).join('')}
    </div>

    <!-- Charts Grid -->
    <div class="px-4 md:px-6 space-y-6 mb-8">
      <!-- Row 1: Elbow + Scatter -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="chart-container">
          <p class="chart-title">📈 Penentuan K Optimal (Elbow Method)</p>
          <div class="chart-scroll-wrapper"><div class="chart-scroll-inner" style="height:280px"><canvas id="chart-elbow"></canvas></div></div>
        </div>
        <div class="chart-container">
          <p class="chart-title">🗺️ Distribusi Video per Cluster</p>
          <div style="height:280px"><canvas id="chart-scatter"></canvas></div>
        </div>
      </div>

      <!-- Row 2: Doughnut + AvgViews -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="chart-container">
          <p class="chart-title">🍩 Komposisi Dataset per Cluster</p>
          <div style="height:300px"><canvas id="chart-doughnut"></canvas></div>
        </div>
        <div class="chart-container">
          <p class="chart-title">📊 Rata-rata Views per Cluster</p>
          <div class="chart-scroll-wrapper"><div class="chart-scroll-inner" style="height:300px"><canvas id="chart-avgviews"></canvas></div></div>
        </div>
      </div>

      <!-- Row 3: Trend + Duration -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="chart-container">
          <p class="chart-title">📅 Tren Upload Video per Bulan</p>
          <div style="height:280px"><canvas id="chart-trend"></canvas></div>
        </div>
        <div class="chart-container">
          <p class="chart-title">⏱️ Distribusi Durasi Video</p>
          <div class="chart-scroll-wrapper"><div class="chart-scroll-inner" style="height:280px"><canvas id="chart-duration"></canvas></div></div>
        </div>
      </div>

      <!-- Row 4: Silhouette + Heatmap -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="chart-container">
          <p class="chart-title">🎯 Silhouette Score per Cluster</p>
          <div class="chart-scroll-wrapper"><div class="chart-scroll-inner" style="height:320px"><canvas id="chart-silhouette"></canvas></div></div>
        </div>
        <div class="chart-container">
          <p class="chart-title">🔥 Korelasi Antar Fitur</p>
          <div style="height:320px"><canvas id="chart-heatmap"></canvas></div>
        </div>
      </div>
    </div>

    <!-- Cluster Table -->
    <div class="px-4 md:px-6 mb-8">
      <div class="bg-bg-card border border-border rounded-xl overflow-hidden">
        <div class="px-5 py-4 border-b border-border">
          <h2 class="font-display font-bold text-text-primary">${LABELS.CLUSTER_TABLE_TITLE}</h2>
        </div>
        <div id="cluster-table-body" class="overflow-x-auto"></div>
      </div>
    </div>

    <!-- Raw Data Viewer -->
    <div class="px-4 md:px-6 mb-10">
      <div class="bg-bg-card border border-border rounded-xl overflow-hidden">
        <div class="px-5 py-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
          <h2 class="font-display font-bold text-text-primary">${LABELS.RAW_DATA_TITLE}</h2>
          <div class="flex items-center gap-2 flex-wrap">
            <!-- Search input -->
            <div class="relative">
              <i data-lucide="search" class="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted pointer-events-none"></i>
              <input id="raw-search" type="text" placeholder="${LABELS.RAW_SEARCH}"
                class="bg-bg-elevated border border-border rounded-lg pl-8 pr-3 py-2 text-sm text-text-primary outline-none focus:border-accent-purple w-48 transition-colors" />
            </div>
            <button id="download-csv-btn" class="btn-ghost text-sm py-2">${LABELS.DOWNLOAD_CSV}</button>
            <button id="download-json-btn" class="btn-ghost text-sm py-2">${LABELS.DOWNLOAD_JSON}</button>
          </div>
        </div>
        <div id="raw-table-wrapper" class="overflow-x-auto">
          <div class="p-4 text-text-muted text-sm">Memuat data tabel...</div>
        </div>
        <div id="raw-pagination" class="flex items-center justify-between px-5 py-3 border-t border-border text-sm text-text-muted"></div>
      </div>
    </div>
  `;
}

// ─── Stat Counters ────────────────────────────────────────────────────────────
function animateStatCounters(meta) {
  const items = [
    { id: 'stat-videos',   val: meta.total_videos,   fmt: v => formatNumber(Math.round(v)) },
    { id: 'stat-clusters', val: meta.total_clusters, fmt: v => Math.round(v).toString() },
    { id: 'stat-score',    val: meta.silhouette_score, fmt: v => v.toFixed(4) },
    { id: 'stat-channels', val: meta.total_channels, fmt: v => formatNumber(Math.round(v)) },
  ];

  items.forEach(({ id, val, fmt }) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (typeof gsap !== 'undefined') {
      const obj = { v: 0 };
      gsap.to(obj, {
        v: val, duration: 1.8, ease: 'power2.out', delay: 0.2,
        onUpdate: () => { el.textContent = fmt(obj.v); },
        onComplete: () => { el.textContent = fmt(val); },
      });
    } else {
      el.textContent = fmt(val);
    }
  });
}

// ─── Schedule Charts ──────────────────────────────────────────────────────────
function scheduleCharts(videos, clusters, elbowData) {
  animateChartOnScroll('chart-elbow',      () => renderElbowChart('chart-elbow', elbowData));
  animateChartOnScroll('chart-scatter',    () => renderScatterChart('chart-scatter', videos, clusters));
  animateChartOnScroll('chart-doughnut',   () => renderDoughnutChart('chart-doughnut', clusters));
  animateChartOnScroll('chart-avgviews',   () => renderAvgViewsChart('chart-avgviews', clusters));
  animateChartOnScroll('chart-trend',      () => renderTrendChart('chart-trend', videos, clusters));
  animateChartOnScroll('chart-duration',   () => renderDurationChart('chart-duration', videos));
  animateChartOnScroll('chart-silhouette', () => renderSilhouetteChart('chart-silhouette', clusters));
  animateChartOnScroll('chart-heatmap',    () => renderHeatmapChart('chart-heatmap', videos));
}

// ─── Cluster Table ────────────────────────────────────────────────────────────
function renderClusterTable(clusters, videos) {
  const container = document.getElementById('cluster-table-body');
  if (!container) return;

  // Find top channel per cluster
  const topChannel = {};
  clusters.forEach(c => {
    const clusterVideos = videos.filter(v => v.cluster_id === c.id);
    const counts = {};
    clusterVideos.forEach(v => { counts[v.channel_title] = (counts[v.channel_title] || 0) + 1; });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    topChannel[c.id] = top ? top[0] : '-';
  });

  let sorted = [...clusters];
  const col = sortState.col;
  const dir = sortState.dir;

  sorted.sort((a, b) => {
    let av = a[col], bv = b[col];
    if (typeof av === 'string') return dir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    return dir === 'asc' ? av - bv : bv - av;
  });

  container.innerHTML = `
    <table class="data-table">
      <thead>
        <tr>
          ${[
            { key: 'id',           label: 'ID' },
            { key: 'label_id',     label: 'Nama Cluster' },
            { key: 'total_videos', label: 'Video' },
            { key: 'percentage',   label: '%' },
            { key: 'avg_views',    label: 'Avg Views' },
            { key: null,           label: 'Top Channel' },
          ].map(h => `
            <th class="${h.key ? 'sortable-th' : ''}" ${h.key ? `data-sort="${h.key}"` : ''}>
              ${h.label} ${h.key === col ? (dir === 'asc' ? '↑' : '↓') : ''}
            </th>
          `).join('')}
        </tr>
      </thead>
      <tbody>
        ${sorted.map(c => `
          <tr class="cluster-row cursor-pointer" data-cluster-id="${c.id}">
            <td>
              <div class="flex items-center gap-2">
                <div class="w-1 h-5 rounded-full flex-shrink-0" style="background:${c.color}"></div>
                <span class="font-mono text-xs">${c.id}</span>
              </div>
            </td>
            <td>
              <span class="font-medium text-text-primary">${c.icon} ${c.label_id}</span>
            </td>
            <td class="font-semibold text-text-primary">${formatNumber(c.total_videos)}</td>
            <td>${c.percentage}%</td>
            <td>${formatViews(c.avg_views)}</td>
            <td class="text-text-muted">${topChannel[c.id]}</td>
          </tr>
          <!-- Expandable row -->
          <tr id="expand-${c.id}" class="hidden">
            <td colspan="6" class="bg-bg-elevated p-4">
              <p class="font-display text-xs font-semibold text-text-muted uppercase mb-3">Top 3 Video — ${c.label_id}</p>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-3" id="top-videos-${c.id}">
                <div class="text-text-muted text-sm">Memuat...</div>
              </div>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;

  // Sort headers
  container.querySelectorAll('.sortable-th').forEach(th => {
    th.addEventListener('click', () => {
      const col = th.dataset.sort;
      if (sortState.col === col) sortState.dir = sortState.dir === 'asc' ? 'desc' : 'asc';
      else { sortState.col = col; sortState.dir = 'desc'; }
      renderClusterTable(clusters, videos);
    });
  });

  // Expandable rows
  container.querySelectorAll('.cluster-row').forEach(row => {
    row.addEventListener('click', () => {
      const id = parseInt(row.dataset.clusterId);
      const expandRow = document.getElementById(`expand-${id}`);
      if (!expandRow) return;

      const isHidden = expandRow.classList.contains('hidden');
      // Close all others
      container.querySelectorAll('[id^="expand-"]').forEach(r => r.classList.add('hidden'));

      if (isHidden) {
        expandRow.classList.remove('hidden');
        loadTopVideos(id, videos);
      }
    });
  });
}

function loadTopVideos(clusterId, videos) {
  const container = document.getElementById(`top-videos-${clusterId}`);
  if (!container) return;

  const top3 = videos
    .filter(v => v.cluster_id === clusterId)
    .sort((a, b) => (b.view_count || 0) - (a.view_count || 0))
    .slice(0, 3);

  import('../components/videoCard.js').then(({ renderVideoCard }) => {
    container.innerHTML = top3.map(v => renderVideoCard(v)).join('');
    lucide.createIcons();
  });
}

// ─── Raw Data Table ───────────────────────────────────────────────────────────
function renderRawDataTable() {
  const wrapper = document.getElementById('raw-table-wrapper');
  const pagination = document.getElementById('raw-pagination');
  if (!wrapper || !tableData.length) return;

  const filtered = tableFilter
    ? tableData.filter(v =>
        v.title.toLowerCase().includes(tableFilter) ||
        v.channel_title.toLowerCase().includes(tableFilter) ||
        v.cluster_label_id.toLowerCase().includes(tableFilter)
      )
    : tableData;

  const total = filtered.length;
  const totalPages = Math.ceil(total / TABLE_PER_PAGE);
  const start = (tablePage - 1) * TABLE_PER_PAGE;
  const rows = filtered.slice(start, start + TABLE_PER_PAGE);

  wrapper.innerHTML = `
    <table class="data-table" style="min-width:700px">
      <thead>
        <tr>
          <th style="width:40%">${LABELS.TABLE_TITLE}</th>
          <th>${LABELS.TABLE_CHANNEL}</th>
          <th>${LABELS.TABLE_CLUSTER}</th>
          <th>${LABELS.TABLE_VIEWS}</th>
          <th>${LABELS.TABLE_ENGAGEMENT}</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map(v => `
          <tr class="cursor-pointer hover:bg-bg-elevated transition-colors" onclick="window.open('${v.youtube_url}','_blank')">
            <td class="text-text-primary font-medium" style="max-width:300px">
              <span class="line-clamp-1" title="${v.title}">${v.title}</span>
            </td>
            <td class="line-clamp-1 max-w-[150px]">${v.channel_title}</td>
            <td>
              <span class="badge text-[10px] px-2 py-0.5 rounded-full"
                    style="background:${v.cluster_color}22;color:${v.cluster_color}">
                ${v.cluster_label_id}
              </span>
            </td>
            <td class="font-mono text-xs">${formatViews(v.view_count)}</td>
            <td>${formatEngagement(v.engagement_score)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;

  if (pagination) {
    pagination.innerHTML = `
      <span>${formatNumber(start + 1)}–${formatNumber(Math.min(start + TABLE_PER_PAGE, total))} dari ${formatNumber(total)} video</span>
      <div class="flex gap-1">
        <button class="pagination-btn" id="raw-prev" ${tablePage === 1 ? 'disabled' : ''}>
          <i data-lucide="chevron-left" class="w-3.5 h-3.5"></i>
        </button>
        <span class="pagination-btn active cursor-default">${tablePage}</span>
        <button class="pagination-btn" id="raw-next" ${tablePage >= totalPages ? 'disabled' : ''}>
          <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
        </button>
      </div>
    `;

    lucide.createIcons();

    document.getElementById('raw-prev')?.addEventListener('click', () => {
      if (tablePage > 1) { tablePage--; renderRawDataTable(); }
    });
    document.getElementById('raw-next')?.addEventListener('click', () => {
      if (tablePage < totalPages) { tablePage++; renderRawDataTable(); }
    });
  }

  // Search input
  const searchInput = document.getElementById('raw-search');
  if (searchInput && !searchInput.dataset.bound) {
    searchInput.dataset.bound = '1';
    searchInput.addEventListener('input', () => {
      tableFilter = searchInput.value.toLowerCase().trim();
      tablePage = 1;
      renderRawDataTable();
    });
  }
}

// ─── Download Buttons ─────────────────────────────────────────────────────────
function setupDownloadButtons(videoData) {
  document.getElementById('download-csv-btn')?.addEventListener('click', () => {
    downloadCSV(videoData.videos);
  });

  document.getElementById('download-json-btn')?.addEventListener('click', () => {
    downloadJSON(videoData);
  });
}

function downloadCSV(videos) {
  const headers = ['video_id','title','channel_title','view_count','like_count','engagement_score','cluster_id','cluster_label_id','published_at'];
  const rows = videos.map(v =>
    headers.map(h => {
      const val = v[h];
      if (typeof val === 'string' && (val.includes(',') || val.includes('"'))) {
        return `"${val.replace(/"/g, '""')}"`;
      }
      return val ?? '';
    }).join(',')
  );
  const csv = [headers.join(','), ...rows].join('\n');
  triggerDownload('ytcluster_data.csv', 'text/csv', csv);
}

function downloadJSON(data) {
  const str = JSON.stringify(data, null, 2);
  triggerDownload('videos_result.json', 'application/json', str);
}

function triggerDownload(filename, mime, content) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

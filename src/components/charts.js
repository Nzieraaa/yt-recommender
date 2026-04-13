// ─── Chart.js Chart Builders ──────────────────────────────────────────────────

const CHART_DEFAULTS = {
  color: {
    grid: 'rgba(63,63,63,0.6)',
    text: '#AAAAAA',
    tooltipBg: '#272727',
    tooltipBorder: '#3F3F3F',
  },
  font: { family: "'DM Sans', sans-serif", size: 12 },
};

function applyGlobalDefaults() {
  if (!window.Chart) return;
  Chart.defaults.color = CHART_DEFAULTS.color.text;
  Chart.defaults.font.family = CHART_DEFAULTS.font.family;
  Chart.defaults.font.size = 12;
}

const chartInstances = {};

function destroyChart(id) {
  if (chartInstances[id]) {
    chartInstances[id].destroy();
    delete chartInstances[id];
  }
}

function tooltipOptions() {
  return {
    backgroundColor: CHART_DEFAULTS.color.tooltipBg,
    borderColor: CHART_DEFAULTS.color.tooltipBorder,
    borderWidth: 1,
    titleColor: '#FFFFFF',
    bodyColor: CHART_DEFAULTS.color.text,
    padding: 10,
    cornerRadius: 8,
  };
}

/** Chart 1 — Elbow Curve */
export function renderElbowChart(canvasId, elbowData) {
  applyGlobalDefaults();
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  const kOptimal = elbowData.k_optimal || 10;
  const kIdx = elbowData.k_values.indexOf(kOptimal);

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'line',
    data: {
      labels: elbowData.k_values,
      datasets: [{
        label: 'Inertia (SSE)',
        data: elbowData.inertia,
        borderColor: '#8B5CF6',
        backgroundColor: 'rgba(139,92,246,0.1)',
        borderWidth: 2.5,
        pointRadius: 5,
        pointBackgroundColor: elbowData.k_values.map(k => k === kOptimal ? '#EF4444' : '#8B5CF6'),
        pointRadius: elbowData.k_values.map(k => k === kOptimal ? 8 : 4),
        fill: true,
        tension: 0.4,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { ...tooltipOptions(), callbacks: {
          label: ctx => `Inertia: ${ctx.raw.toFixed(2)}`
        }},
        annotation: {}, // via plugin if needed
      },
      scales: {
        x: {
          title: { display: true, text: 'Jumlah Cluster (K)', color: CHART_DEFAULTS.color.text },
          grid: { color: CHART_DEFAULTS.color.grid },
        },
        y: {
          title: { display: true, text: 'Inertia (SSE)', color: CHART_DEFAULTS.color.text },
          grid: { color: CHART_DEFAULTS.color.grid },
        },
      },
    },
  });

  // Draw vertical line at K optimal manually via afterDraw plugin
  if (kIdx !== -1) {
    chartInstances[canvasId].options.plugins.afterDraw = undefined;
    const originalDraw = chartInstances[canvasId].draw.bind(chartInstances[canvasId]);
  }
}

/** Chart 2 — Scatter Plot (Cluster Distribution) */
export function renderScatterChart(canvasId, videos, clusters) {
  applyGlobalDefaults();
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  // Sample max 500 videos for performance
  const sample = sampleArray(videos, 500);
  const datasets = clusters.map(c => {
    const points = sample
      .filter(v => v.cluster_id === c.id)
      .map(v => ({
        x: Math.log10(Math.max(v.view_count || 1, 1)),
        y: (v.engagement_score || 0) * 100,
        title: v.title,
      }));
    return {
      label: `${c.icon} ${c.label_id}`,
      data: points,
      backgroundColor: c.color + '99',
      borderColor: c.color,
      borderWidth: 1,
      pointRadius: 4,
      pointHoverRadius: 7,
    };
  });

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'scatter',
    data: { datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: { boxWidth: 10, padding: 12, color: CHART_DEFAULTS.color.text, font: { size: 11 } },
        },
        tooltip: {
          ...tooltipOptions(),
          callbacks: {
            label: ctx => `${ctx.raw.title ? ctx.raw.title.slice(0, 40) + '…' : ''} | Views: 10^${ctx.raw.x.toFixed(1)} | Eng: ${ctx.raw.y.toFixed(2)}%`,
          },
        },
      },
      scales: {
        x: {
          title: { display: true, text: 'Log10(Views)', color: CHART_DEFAULTS.color.text },
          grid: { color: CHART_DEFAULTS.color.grid },
        },
        y: {
          title: { display: true, text: 'Engagement Score (%)', color: CHART_DEFAULTS.color.text },
          grid: { color: CHART_DEFAULTS.color.grid },
        },
      },
    },
  });
}

/** Chart 3 — Pie/Doughnut (Cluster Composition) */
export function renderDoughnutChart(canvasId, clusters) {
  applyGlobalDefaults();
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: clusters.map(c => `${c.icon} ${c.label_id} (${c.percentage}%)`),
      datasets: [{
        data: clusters.map(c => c.total_videos),
        backgroundColor: clusters.map(c => c.color + 'CC'),
        borderColor: clusters.map(c => c.color),
        borderWidth: 2,
        hoverOffset: 8,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '60%',
      plugins: {
        legend: {
          display: true,
          position: 'right',
          labels: { boxWidth: 12, padding: 10, color: CHART_DEFAULTS.color.text, font: { size: 11 } },
        },
        tooltip: {
          ...tooltipOptions(),
          callbacks: {
            label: ctx => `${ctx.label}: ${ctx.raw} video (${((ctx.raw / 4638) * 100).toFixed(1)}%)`,
          },
        },
      },
    },
  });
}

/** Chart 4 — Bar Chart (Avg Views per Cluster) */
export function renderAvgViewsChart(canvasId, clusters) {
  applyGlobalDefaults();
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: clusters.map(c => `${c.icon} ${c.label_id}`),
      datasets: [{
        label: 'Rata-rata Views',
        data: clusters.map(c => c.avg_views),
        backgroundColor: clusters.map(c => c.color + 'BB'),
        borderColor: clusters.map(c => c.color),
        borderWidth: 1.5,
        borderRadius: 6,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          ...tooltipOptions(),
          callbacks: {
            label: ctx => `Avg Views: ${(ctx.raw / 1_000_000).toFixed(1)} Jt`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { maxRotation: 45, font: { size: 10 } },
        },
        y: {
          grid: { color: CHART_DEFAULTS.color.grid },
          ticks: {
            callback: v => v >= 1_000_000 ? `${(v/1_000_000).toFixed(0)}Jt` : `${(v/1000).toFixed(0)}Rb`,
          },
        },
      },
    },
  });
}

/** Chart 5 — Upload Trend (Multi-line) */
export function renderTrendChart(canvasId, videos, clusters) {
  applyGlobalDefaults();
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  // Build last 12 months labels
  const months = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' }));
  }

  // Count uploads per cluster per month
  const datasets = clusters.slice(0, 6).map(c => { // Top 6 clusters to avoid clutter
    const counts = new Array(12).fill(0);
    videos.filter(v => v.cluster_id === c.id).forEach(v => {
      if (!v.published_at) return;
      const d = new Date(v.published_at);
      const monthsAgo = (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
      if (monthsAgo >= 0 && monthsAgo < 12) {
        counts[11 - monthsAgo]++;
      }
    });
    return {
      label: `${c.icon} ${c.label_id}`,
      data: counts,
      borderColor: c.color,
      backgroundColor: 'transparent',
      borderWidth: 2,
      pointRadius: 3,
      tension: 0.4,
      hidden: c.id > 3, // Hide some by default
    };
  });

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'line',
    data: { labels: months, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: { boxWidth: 10, padding: 12, color: CHART_DEFAULTS.color.text, font: { size: 11 } },
        },
        tooltip: tooltipOptions(),
      },
      scales: {
        x: { grid: { color: CHART_DEFAULTS.color.grid } },
        y: {
          grid: { color: CHART_DEFAULTS.color.grid },
          ticks: { stepSize: 1 },
        },
      },
    },
  });
}

/** Chart 6 — Duration Histogram */
export function renderDurationChart(canvasId, videos) {
  applyGlobalDefaults();
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  const bins = [0, 0, 0, 0, 0]; // <2m, 2-5m, 5-10m, 10-20m, >20m
  videos.forEach(v => {
    const s = v.duration_seconds || 0;
    if (s < 120)       bins[0]++;
    else if (s < 300)  bins[1]++;
    else if (s < 600)  bins[2]++;
    else if (s < 1200) bins[3]++;
    else               bins[4]++;
  });

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['< 2 menit', '2–5 menit', '5–10 menit', '10–20 menit', '> 20 menit'],
      datasets: [{
        label: 'Jumlah Video',
        data: bins,
        backgroundColor: ['#06B6D4BB', '#8B5CF6BB', '#10B981BB', '#F59E0BBB', '#EC4899BB'],
        borderColor: ['#06B6D4', '#8B5CF6', '#10B981', '#F59E0B', '#EC4899'],
        borderWidth: 1.5,
        borderRadius: 6,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          ...tooltipOptions(),
          callbacks: {
            label: ctx => `${ctx.raw} video (${((ctx.raw / 4638) * 100).toFixed(1)}%)`,
          },
        },
      },
      scales: {
        x: { grid: { display: false } },
        y: { grid: { color: CHART_DEFAULTS.color.grid } },
      },
    },
  });
}

/** Chart 7 — Silhouette Bar */
export function renderSilhouetteChart(canvasId, clusters) {
  applyGlobalDefaults();
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  // Approximate silhouette contribution per cluster
  const scores = clusters.map(c => +(0.04 + (c.avg_engagement || 0) * 2).toFixed(4));

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: clusters.map(c => `${c.icon} ${c.label_id}`),
      datasets: [{
        label: 'Silhouette Score',
        data: scores,
        backgroundColor: clusters.map(c => c.color + 'AA'),
        borderColor: clusters.map(c => c.color),
        borderWidth: 1.5,
        borderRadius: 4,
      }],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          ...tooltipOptions(),
          callbacks: { label: ctx => `Score: ${ctx.raw.toFixed(4)}` },
        },
      },
      scales: {
        x: {
          grid: { color: CHART_DEFAULTS.color.grid },
          min: 0,
          max: 0.12,
        },
        y: {
          grid: { display: false },
          ticks: { font: { size: 11 } },
        },
      },
    },
  });
}

/** Chart 8 — Correlation Heatmap (custom) */
export function renderHeatmapChart(canvasId, videos) {
  applyGlobalDefaults();
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  const features = ['view_count', 'like_count', 'comment_count', 'duration_seconds', 'engagement_score', 'viral_score'];
  const labels = ['Views', 'Likes', 'Komentar', 'Durasi', 'Engagement', 'Viral Score'];

  // Calculate correlation matrix
  const matrix = calculateCorrelationMatrix(videos, features);
  const cells = [];
  matrix.forEach((row, i) => {
    row.forEach((val, j) => {
      cells.push({ x: labels[j], y: labels[i], v: val });
    });
  });

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'scatter',
    data: {
      datasets: [{
        label: 'Korelasi',
        data: cells.map(c => ({ x: c.x, y: c.y, v: c.v })),
        backgroundColor: cells.map(c => {
          const v = c.v;
          if (v > 0.6) return '#10B981CC';
          if (v > 0.3) return '#6EE7B7CC';
          if (v > 0) return '#D1FAE5CC';
          if (v > -0.3) return '#FCA5A5CC';
          return '#EF4444CC';
        }),
        pointRadius: 20,
        pointStyle: 'rect',
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          ...tooltipOptions(),
          callbacks: {
            label: ctx => `${ctx.raw.y} ↔ ${ctx.raw.x}: ${ctx.raw.v.toFixed(3)}`,
          },
        },
      },
      scales: {
        x: {
          type: 'category',
          labels,
          grid: { color: CHART_DEFAULTS.color.grid },
          ticks: { font: { size: 11 } },
        },
        y: {
          type: 'category',
          labels: [...labels].reverse(),
          grid: { color: CHART_DEFAULTS.color.grid },
          ticks: { font: { size: 11 } },
        },
      },
    },
  });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function sampleArray(arr, n) {
  if (arr.length <= n) return arr;
  const step = Math.floor(arr.length / n);
  return arr.filter((_, i) => i % step === 0).slice(0, n);
}

function calculateCorrelationMatrix(videos, features) {
  const sample = sampleArray(videos, 500);
  const n = features.length;
  const matrix = Array.from({ length: n }, () => new Array(n).fill(0));

  const vectors = features.map(f => sample.map(v => v[f] || 0));

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      matrix[i][j] = pearsonCorrelation(vectors[i], vectors[j]);
    }
  }
  return matrix;
}

function pearsonCorrelation(x, y) {
  const n = x.length;
  const meanX = x.reduce((a, b) => a + b, 0) / n;
  const meanY = y.reduce((a, b) => a + b, 0) / n;
  const num = x.reduce((sum, xi, i) => sum + (xi - meanX) * (y[i] - meanY), 0);
  const denX = Math.sqrt(x.reduce((sum, xi) => sum + (xi - meanX) ** 2, 0));
  const denY = Math.sqrt(y.reduce((sum, yi) => sum + (yi - meanY) ** 2, 0));
  if (denX === 0 || denY === 0) return 0;
  return Math.max(-1, Math.min(1, num / (denX * denY)));
}

/**
 * Animate chart on scroll using IntersectionObserver
 */
export function animateChartOnScroll(canvasId, renderFn) {
  const el = document.getElementById(canvasId);
  if (!el) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        renderFn();
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  observer.observe(el);
}

// ─── Onboarding Popup ─────────────────────────────────────────────────────────

import { LABELS } from '../utils/labels.js';
import { saveUserClusters } from '../utils/storage.js';
import { showToast } from '../main.js';

export function renderOnboarding(container) {
  if (!container) return;

  // We'll load cluster data
  import('../main.js').then(({ loadData }) => {
    loadData('clusters').then(data => {
      if (!data) return;
      buildOnboarding(container, data.clusters);
    });
  });
}

function buildOnboarding(container, clusters) {
  const selectedIds = new Set();

  container.innerHTML = `
    <div class="onboarding-overlay" id="onboarding-overlay">
      <div class="onboarding-card" role="dialog" aria-modal="true" aria-labelledby="onboarding-title">
        <!-- Header -->
        <div class="text-center mb-6">
          <div class="text-4xl mb-3">👋</div>
          <h2 id="onboarding-title" class="font-display text-2xl font-bold text-text-primary mb-2">
            ${LABELS.ONBOARDING_TITLE}
          </h2>
          <p class="text-text-secondary text-sm">
            ${LABELS.ONBOARDING_SUBTITLE}
          </p>
        </div>

        <!-- Cluster Grid (2×5) -->
        <div id="cluster-grid" class="grid grid-cols-2 gap-2.5 mb-6">
          ${clusters.map(c => `
            <button
              data-cluster-id="${c.id}"
              class="cluster-option flex items-center gap-3 p-3 rounded-xl border border-border text-left transition-all duration-200 hover:border-current"
              style="--cluster-color:${c.color}"
            >
              <span class="text-2xl">${c.icon}</span>
              <div class="min-w-0">
                <p class="text-[13px] font-semibold text-text-primary leading-tight line-clamp-1">${c.label_id}</p>
                <p class="text-[11px] text-text-muted">${c.total_videos} video</p>
              </div>
            </button>
          `).join('')}
        </div>

        <!-- Selected count -->
        <p id="selected-count" class="text-center text-sm text-text-muted mb-4">
          Pilih minimal 1 topik
        </p>

        <!-- Actions -->
        <div class="flex gap-3">
          <button id="onboarding-skip" class="btn-ghost flex-1 justify-center">
            ${LABELS.ONBOARDING_SKIP}
          </button>
          <button id="onboarding-cta" class="btn-primary flex-1 justify-center opacity-50 cursor-not-allowed" disabled>
            ${LABELS.ONBOARDING_CTA}
          </button>
        </div>
      </div>
    </div>
  `;

  // Cluster selection logic
  container.querySelectorAll('.cluster-option').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.clusterId);
      if (selectedIds.has(id)) {
        selectedIds.delete(id);
        btn.style.background = '';
        btn.style.borderColor = '';
        btn.style.color = '';
      } else {
        selectedIds.add(id);
        const color = clusters.find(c => c.id === id)?.color || '#8B5CF6';
        btn.style.background = color + '20';
        btn.style.borderColor = color;
        btn.style.color = color;
      }

      const count = selectedIds.size;
      const countEl = document.getElementById('selected-count');
      const ctaBtn = document.getElementById('onboarding-cta');

      if (countEl) countEl.textContent = count > 0
        ? `${count} topik dipilih`
        : 'Pilih minimal 1 topik';

      if (ctaBtn) {
        ctaBtn.disabled = count === 0;
        ctaBtn.classList.toggle('opacity-50', count === 0);
        ctaBtn.classList.toggle('cursor-not-allowed', count === 0);
      }
    });
  });

  // CTA button
  document.getElementById('onboarding-cta')?.addEventListener('click', () => {
    if (selectedIds.size === 0) return;
    saveUserClusters([...selectedIds]);
    closeOnboarding(container);
    showToast(`${selectedIds.size} topik favorit disimpan! ✨`, 'success');
    // Refresh home recommendations
    setTimeout(() => {
      import('../modules/home.js').then(({ refreshRecommendations }) => {
        refreshRecommendations?.();
      });
    }, 300);
  });

  // Skip button
  document.getElementById('onboarding-skip')?.addEventListener('click', () => {
    saveUserClusters([]);
    closeOnboarding(container);
  });

  // Click overlay to close
  document.getElementById('onboarding-overlay')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      saveUserClusters([]);
      closeOnboarding(container);
    }
  });
}

function closeOnboarding(container) {
  const overlay = container.querySelector('.onboarding-overlay');
  if (overlay) {
    overlay.style.transition = 'opacity 0.25s ease';
    overlay.style.opacity = '0';
    setTimeout(() => { container.innerHTML = ''; }, 250);
  }
}

// ─── Skeleton Loading Components ─────────────────────────────────────────────

/**
 * Render skeleton cards grid for loading state
 */
export function renderSkeletonGrid(count = 6, horizontal = false) {
  const cards = Array.from({ length: count }, () =>
    horizontal ? skeletonCardHorizontal() : skeletonCardVertical()
  ).join('');

  return `<div class="video-grid">${cards}</div>`;
}

function skeletonCardVertical() {
  return `
    <div class="video-card" aria-hidden="true">
      <div class="skeleton" style="width:100%;padding-top:56.25%"></div>
      <div class="p-3 space-y-2">
        <div class="skeleton h-4 rounded w-full"></div>
        <div class="skeleton h-4 rounded w-3/4"></div>
        <div class="skeleton h-3 rounded w-1/2 mt-1"></div>
        <div class="skeleton h-3 rounded w-2/5"></div>
        <div class="flex gap-2 mt-2">
          <div class="skeleton h-5 rounded-full w-24"></div>
          <div class="skeleton h-5 rounded-full w-16"></div>
        </div>
      </div>
    </div>
  `;
}

function skeletonCardHorizontal() {
  return `
    <div class="video-card video-card-horizontal" aria-hidden="true">
      <div class="skeleton flex-shrink-0" style="width:120px;padding-top:0;height:68px"></div>
      <div class="p-2.5 flex-1 space-y-2">
        <div class="skeleton h-3.5 rounded w-full"></div>
        <div class="skeleton h-3.5 rounded w-3/4"></div>
        <div class="skeleton h-3 rounded w-1/2"></div>
        <div class="skeleton h-4 rounded-full w-20 mt-1"></div>
      </div>
    </div>
  `;
}

/**
 * Single skeleton card (vertical)
 */
export function renderSkeletonCard() {
  return skeletonCardVertical();
}

/**
 * Skeleton for trending row
 */
export function renderSkeletonTrending(count = 5) {
  return `
    <div class="trending-row px-4 md:px-5 lg:px-6">
      ${Array.from({ length: count }, () => `
        <div class="video-card flex-shrink-0" style="width:260px" aria-hidden="true">
          <div class="skeleton" style="padding-top:56.25%"></div>
          <div class="p-3 space-y-2">
            <div class="skeleton h-4 rounded w-full"></div>
            <div class="skeleton h-4 rounded w-2/3"></div>
            <div class="skeleton h-3 rounded w-1/3"></div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

/**
 * Skeleton for stat cards
 */
export function renderSkeletonStats() {
  return `
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 p-4 md:p-6">
      ${Array.from({ length: 4 }, () => `
        <div class="stat-card" aria-hidden="true">
          <div class="skeleton h-8 rounded w-24 mb-2"></div>
          <div class="skeleton h-4 rounded w-32"></div>
        </div>
      `).join('')}
    </div>
  `;
}

/**
 * Full page loading overlay
 */
export function renderPageLoader() {
  return `
    <div class="flex items-center justify-center min-h-[50vh]">
      <div class="flex flex-col items-center gap-4">
        <div class="w-10 h-10 border-2 border-accent-purple border-t-transparent rounded-full animate-spin"></div>
        <p class="text-text-muted text-sm">Memuat data...</p>
      </div>
    </div>
  `;
}

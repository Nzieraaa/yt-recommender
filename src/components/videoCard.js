// ─── Video Card Component ─────────────────────────────────────────────────────

import { formatViews, formatRelativeTime, formatSimilarity, highlightKeywords } from '../utils/formatter.js';
import { LABELS } from '../utils/labels.js';

/**
 * Determine badge to show (priority: trending > popular > new)
 */
function getBadge(video) {
  if ((video.viral_score || 0) > 1000) return { cls: 'badge-trending', text: LABELS.BADGE_TRENDING };
  if ((video.view_count || 0) > 1_000_000) return { cls: 'badge-popular', text: LABELS.BADGE_POPULAR };
  if ((video.days_since_upload || 999) < 30) return { cls: 'badge-new', text: LABELS.BADGE_NEW };
  return null;
}

/**
 * Render a vertical video card (tablet/desktop)
 */
export function renderVideoCardVertical(video, options = {}) {
  const { showSimilarity = false, keywords = [] } = options;
  const badge = getBadge(video);
  const title = keywords.length ? highlightKeywords(video.title, keywords) : video.title;

  return `
    <div class="video-card"
         data-video-id="${video.video_id}"
         onclick="window.open('${video.youtube_url}', '_blank')"
         role="article"
         aria-label="${video.title}">
      <!-- Thumbnail -->
      <div class="thumbnail-wrapper">
        <img
          src="${video.thumbnail_url}"
          alt="${video.title}"
          loading="lazy"
          onerror="this.src='/images/thumbnail-fallback.svg'"
        />
        <!-- Duration badge -->
        <div class="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-semibold px-1.5 py-0.5 rounded font-mono">
          ${video.duration_label || '0:00'}
        </div>
        <!-- Trending/New badge overlay -->
        ${badge ? `<div class="absolute top-2 left-2"><span class="badge ${badge.cls}">${badge.text}</span></div>` : ''}
      </div>

      <!-- Info -->
      <div class="p-3">
        <!-- Title -->
        <h3 class="line-clamp-2 text-[13.5px] font-semibold text-text-primary leading-snug mb-2" title="${video.title}">
          ${title}
        </h3>

        <!-- Channel -->
        <p class="line-clamp-1 text-[12px] text-text-muted mb-1.5">
          📺 ${video.channel_title}
        </p>

        <!-- Views & Time -->
        <p class="text-[12px] text-text-muted mb-2">
          ${formatViews(video.view_count)} penonton • ${formatRelativeTime(video.days_since_upload)}
        </p>

        <!-- Cluster + Similarity -->
        <div class="flex items-center gap-1.5 flex-wrap">
          <span class="badge text-[11px] px-2 py-0.5 rounded-full font-medium"
                style="background:${video.cluster_color}22;color:${video.cluster_color};border:1px solid ${video.cluster_color}44">
            ${getClusterIcon(video.cluster_key)} ${video.cluster_label_id}
          </span>
          ${showSimilarity ? `<span class="badge text-[11px] px-2 py-0.5 rounded-full" style="background:rgba(139,92,246,0.15);color:#a78bfa;border:1px solid rgba(139,92,246,0.3)">⭐ ${formatSimilarity(video.similarity_score)}%</span>` : ''}
        </div>
      </div>
    </div>
  `;
}

/**
 * Render a horizontal video card (mobile)
 */
export function renderVideoCardHorizontal(video, options = {}) {
  const { showSimilarity = false, keywords = [] } = options;
  const badge = getBadge(video);
  const title = keywords.length ? highlightKeywords(video.title, keywords) : video.title;

  return `
    <div class="video-card video-card-horizontal"
         data-video-id="${video.video_id}"
         onclick="window.open('${video.youtube_url}', '_blank')"
         role="article"
         aria-label="${video.title}">
      <!-- Thumbnail (fixed 120px) -->
      <div class="relative flex-shrink-0" style="width:120px">
        <div style="padding-top:56.25%;position:relative;background:var(--bg-elevated)">
          <img
            src="${video.thumbnail_url}"
            alt="${video.title}"
            loading="lazy"
            onerror="this.src='/images/thumbnail-fallback.svg'"
            style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"
          />
        </div>
        <div class="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] font-semibold px-1 py-0.5 rounded font-mono">
          ${video.duration_label || '0:00'}
        </div>
        ${badge ? `<div class="absolute top-1 left-1"><span class="badge text-[9px] px-1.5 py-0.5 ${badge.cls}">${badge.text}</span></div>` : ''}
      </div>

      <!-- Info -->
      <div class="p-2.5 flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <h3 class="line-clamp-2 text-[12.5px] font-semibold text-text-primary leading-snug mb-1" title="${video.title}">
            ${title}
          </h3>
          <p class="line-clamp-1 text-[11px] text-text-muted mb-1">📺 ${video.channel_title}</p>
          <p class="text-[11px] text-text-muted">${formatViews(video.view_count)} • ${formatRelativeTime(video.days_since_upload)}</p>
        </div>
        <div class="flex items-center gap-1 flex-wrap mt-1.5">
          <span class="text-[10px] px-1.5 py-0.5 rounded-full font-medium"
                style="background:${video.cluster_color}22;color:${video.cluster_color}">
            ${getClusterIcon(video.cluster_key)}
          </span>
          ${showSimilarity ? `<span class="text-[10px] px-1.5 py-0.5 rounded-full" style="background:rgba(139,92,246,0.15);color:#a78bfa">⭐ ${formatSimilarity(video.similarity_score)}%</span>` : ''}
        </div>
      </div>
    </div>
  `;
}

/**
 * Auto-detect screen size and render appropriate card
 */
export function renderVideoCard(video, options = {}) {
  if (window.innerWidth < 768) {
    return renderVideoCardHorizontal(video, options);
  }
  return renderVideoCardVertical(video, options);
}

/**
 * Render a compact trending card (horizontal scroll)
 */
export function renderTrendingCard(video) {
  return `
    <div class="video-card flex-shrink-0" style="width:260px"
         onclick="window.open('${video.youtube_url}', '_blank')"
         role="article">
      <div class="thumbnail-wrapper" style="border-radius:0">
        <img src="${video.thumbnail_url}" alt="${video.title}" loading="lazy" onerror="this.src='/images/thumbnail-fallback.svg'" />
        <div class="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-semibold px-1.5 py-0.5 rounded font-mono">
          ${video.duration_label || '0:00'}
        </div>
        <div class="absolute top-2 left-2">
          <span class="badge badge-trending">${LABELS.BADGE_TRENDING}</span>
        </div>
      </div>
      <div class="p-3">
        <h3 class="line-clamp-2 text-[13px] font-semibold text-text-primary leading-snug mb-1.5">${video.title}</h3>
        <p class="text-[11.5px] text-text-muted">${formatViews(video.view_count)} penonton</p>
      </div>
    </div>
  `;
}

/**
 * Get cluster emoji icon by key
 */
export function getClusterIcon(key) {
  const icons = {
    chef: '👨‍🍳', cooking: '🍳', kids: '🧒', academic: '📐',
    tech: '💻', design: '🎨', motivation: '💡', lifestyle: '🚗',
    music: '🎵', culinary: '🍜',
  };
  return icons[key] || '📺';
}

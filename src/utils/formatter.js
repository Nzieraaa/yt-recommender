// ─── Formatter Utilities ──────────────────────────────────────────────────────

/**
 * Format large numbers to Indonesian short form
 * 1200000 → "1,2 Jt" | 150000 → "150 Rb" | 999 → "999"
 */
export function formatViews(num) {
  if (!num || isNaN(num)) return '0';
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1).replace('.', ',')} M`;
  if (num >= 1_000_000)     return `${(num / 1_000_000).toFixed(1).replace('.', ',')} Jt`;
  if (num >= 1_000)         return `${(num / 1_000).toFixed(0)} Rb`;
  return num.toLocaleString('id-ID');
}

/**
 * Format full number with thousand separators
 * 4638 → "4.638"
 */
export function formatNumber(num) {
  if (!num && num !== 0) return '0';
  return Math.round(num).toLocaleString('id-ID');
}

/**
 * Format duration seconds to M:SS or H:MM:SS
 * 367 → "6:07" | 3672 → "1:01:12"
 */
export function formatDuration(seconds) {
  if (!seconds) return '0:00';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Format relative time
 * days_since_upload → "2 bln lalu" | "3 hari lalu" | "1 thn lalu"
 */
export function formatRelativeTime(days) {
  if (!days || days < 0) return 'Baru saja';
  if (days === 0) return 'Hari ini';
  if (days < 7)  return `${days} hari lalu`;
  if (days < 30) return `${Math.floor(days / 7)} mgg lalu`;
  if (days < 365) return `${Math.floor(days / 30)} bln lalu`;
  const years = Math.floor(days / 365);
  return `${years} thn lalu`;
}

/**
 * Format date ISO string to localized date
 * "2023-03-15T00:00:00Z" → "15 Mar 2023"
 */
export function formatDate(isoString) {
  if (!isoString) return '-';
  try {
    return new Date(isoString).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  } catch {
    return '-';
  }
}

/**
 * Format percentage
 * 0.847 → "84.7%"
 */
export function formatPercent(value, decimals = 1) {
  if (value === null || value === undefined) return '0%';
  return `${(value * 100).toFixed(decimals)}%`;
}

/**
 * Format engagement score to display label
 * 0.0259 → "2.6%"
 */
export function formatEngagement(value) {
  if (!value) return '0%';
  return `${(value * 100).toFixed(1)}%`;
}

/**
 * Format similarity score to percentage
 * 0.847 → "84.7"
 */
export function formatSimilarity(value) {
  if (!value) return '0';
  return (value * 100).toFixed(1);
}

/**
 * Format subscriber count
 * 4650000 → "4,65 Jt subscriber"
 */
export function formatSubscribers(num) {
  if (!num) return '-';
  return formatViews(num) + ' sub';
}

/**
 * Truncate string with ellipsis
 * "Long title here..." (maxLen = 60)
 */
export function truncate(str, maxLen = 60) {
  if (!str) return '';
  return str.length > maxLen ? str.slice(0, maxLen - 1) + '…' : str;
}

/**
 * Format silhouette score
 * 0.0625 → "0.0625"
 */
export function formatScore(value, decimals = 4) {
  if (value === null || value === undefined) return '0';
  return value.toFixed(decimals);
}

/**
 * Highlight keyword matches in text
 * Returns HTML string with <mark> spans
 */
export function highlightKeywords(text, keywords = []) {
  if (!text || !keywords.length) return text;
  const escaped = keywords.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  return text.replace(regex, '<span class="match-highlight">$1</span>');
}

/**
 * Get duration category
 */
export function getDurationCategory(seconds) {
  if (seconds < 300)  return 'short';   // < 5 min
  if (seconds < 1200) return 'medium';  // 5–20 min
  return 'long';                         // > 20 min
}

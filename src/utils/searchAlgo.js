// ─── Search Algorithm ─────────────────────────────────────────────────────────

import { getDurationCategory } from './formatter.js';

const PER_PAGE = 24;

/**
 * Main search function
 * @param {string} query
 * @param {Object} searchIndex - from search_index.json
 * @param {Array} allVideos - from videos_result.json
 * @param {Object} filters - { clusters, duration, dateRange, sort }
 * @param {number} page - 1-based
 * @returns {{ results: Array, total: number, pages: number, relevantCluster: Object|null }}
 */
export function searchVideos(query, searchIndex, allVideos, filters = {}, page = 1) {
  let candidates = [];
  const words = tokenize(query);

  if (words.length === 0) {
    // No query → return all videos (filtered)
    candidates = allVideos.map(v => ({ ...v, _matchCount: 0, _score: v.engagement_score || 0 }));
  } else {
    // Step 1: Find matching video IDs from search index
    const matchMap = new Map(); // video_id → matchCount

    words.forEach(word => {
      const wordLower = word.toLowerCase();
      // Exact match
      if (searchIndex[wordLower]) {
        searchIndex[wordLower].forEach(id => {
          matchMap.set(id, (matchMap.get(id) || 0) + 2);
        });
      }
      // Partial match (starts with)
      Object.keys(searchIndex).forEach(key => {
        if (key !== wordLower && key.startsWith(wordLower)) {
          searchIndex[key].forEach(id => {
            matchMap.set(id, (matchMap.get(id) || 0) + 1);
          });
        }
      });
    });

    // Step 2: Also search in video titles directly
    const queryLower = query.toLowerCase();
    allVideos.forEach(v => {
      if (v.title.toLowerCase().includes(queryLower)) {
        matchMap.set(v.video_id, (matchMap.get(v.video_id) || 0) + 3);
      }
      // Check channel title
      if (v.channel_title.toLowerCase().includes(queryLower)) {
        matchMap.set(v.video_id, (matchMap.get(v.video_id) || 0) + 1);
      }
      // Check tfidf_keywords
      if (v.tfidf_keywords) {
        const kwMatches = v.tfidf_keywords.filter(kw =>
          words.some(w => kw.toLowerCase().includes(w.toLowerCase()))
        );
        if (kwMatches.length > 0) {
          matchMap.set(v.video_id, (matchMap.get(v.video_id) || 0) + kwMatches.length);
        }
      }
    });

    if (matchMap.size === 0) {
      return { results: [], total: 0, pages: 0, relevantCluster: null, query };
    }

    // Step 3: Fetch full video objects
    const videoMap = new Map(allVideos.map(v => [v.video_id, v]));
    matchMap.forEach((count, id) => {
      const video = videoMap.get(id);
      if (video) candidates.push({ ...video, _matchCount: count, _score: count });
    });
  }

  // Step 4: Apply filters
  candidates = applyFilters(candidates, filters);

  // Step 5: Sort
  candidates = sortResults(candidates, filters.sort || 'relevant', words.length > 0);

  // Step 6: Determine most relevant cluster
  const relevantCluster = getMostRelevantCluster(candidates);

  // Step 7: Paginate
  const total = candidates.length;
  const pages = Math.ceil(total / PER_PAGE);
  const startIdx = (page - 1) * PER_PAGE;
  const results = candidates.slice(startIdx, startIdx + PER_PAGE);

  return { results, total, pages, relevantCluster, query };
}

/**
 * Tokenize query string into words
 */
export function tokenize(query) {
  if (!query || typeof query !== 'string') return [];
  return query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(w => w.length >= 2 && !STOPWORDS.has(w));
}

/**
 * Apply all active filters to candidates array
 */
export function applyFilters(videos, filters = {}) {
  let result = [...videos];

  // Cluster filter
  if (filters.clusters && filters.clusters.length > 0) {
    result = result.filter(v => filters.clusters.includes(v.cluster_id));
  }

  // Duration filter
  if (filters.duration && filters.duration !== 'all') {
    result = result.filter(v => getDurationCategory(v.duration_seconds) === filters.duration);
  }

  // Date range filter
  if (filters.dateRange && filters.dateRange !== 'all') {
    const maxDays = {
      month: 30,
      '6months': 180,
      year: 365,
    }[filters.dateRange];
    if (maxDays) {
      result = result.filter(v => (v.days_since_upload || 0) <= maxDays);
    }
  }

  return result;
}

/**
 * Sort results by chosen strategy
 */
export function sortResults(videos, sort = 'relevant', hasQuery = false) {
  const arr = [...videos];
  switch (sort) {
    case 'relevant':
      if (hasQuery) {
        arr.sort((a, b) => {
          const matchDiff = (b._matchCount || 0) - (a._matchCount || 0);
          if (matchDiff !== 0) return matchDiff;
          return (b.similarity_score || 0) - (a.similarity_score || 0);
        });
      } else {
        arr.sort((a, b) => (b.viral_score || 0) - (a.viral_score || 0));
      }
      break;
    case 'popular':
      arr.sort((a, b) => (b.view_count || 0) - (a.view_count || 0));
      break;
    case 'newest':
      arr.sort((a, b) => (a.days_since_upload || 0) - (b.days_since_upload || 0));
      break;
    case 'engagement':
      arr.sort((a, b) => (b.engagement_score || 0) - (a.engagement_score || 0));
      break;
    default:
      arr.sort((a, b) => (b.viral_score || 0) - (a.viral_score || 0));
  }
  return arr;
}

/**
 * Get the most frequently occurring cluster in results
 */
function getMostRelevantCluster(videos) {
  if (!videos.length) return null;
  const counts = {};
  videos.slice(0, 50).forEach(v => {
    counts[v.cluster_id] = (counts[v.cluster_id] || 0) + 1;
  });
  const topId = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
  if (topId === undefined) return null;
  const sample = videos.find(v => v.cluster_id === parseInt(topId));
  return sample ? { id: parseInt(topId), label: sample.cluster_label_id, color: sample.cluster_color, key: sample.cluster_key } : null;
}

/**
 * Get trending videos (top by viral_score)
 */
export function getTrendingVideos(videos, limit = 10) {
  return [...videos]
    .sort((a, b) => (b.viral_score || 0) - (a.viral_score || 0))
    .slice(0, limit);
}

/**
 * Get recommended videos based on user's preferred cluster IDs
 */
export function getRecommendedVideos(videos, clusterIds = [], limit = 24) {
  if (!clusterIds.length) return [];
  return [...videos]
    .filter(v => clusterIds.includes(v.cluster_id))
    .sort((a, b) => (b.engagement_score || 0) - (a.engagement_score || 0))
    .slice(0, limit);
}

/**
 * Get random popular videos for empty state fallback
 */
export function getRandomPopularVideos(videos, limit = 3) {
  const top = [...videos]
    .sort((a, b) => (b.view_count || 0) - (a.view_count || 0))
    .slice(0, 50);
  const shuffled = top.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, limit);
}

// Common Indonesian stopwords (don't index these)
const STOPWORDS = new Set([
  'dan', 'atau', 'yang', 'ini', 'itu', 'di', 'ke', 'dari', 'pada', 'untuk',
  'dengan', 'adalah', 'ada', 'juga', 'sudah', 'saya', 'kamu', 'dia', 'kami',
  'kita', 'mereka', 'akan', 'bisa', 'tidak', 'ya', 'si', 'se', 'the', 'of',
  'in', 'and', 'to', 'a', 'is', 'it', 'for', 'on', 'with',
]);

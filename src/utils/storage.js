// ─── LocalStorage Utilities ───────────────────────────────────────────────────

const STORAGE_KEY = 'yt_recommender_prefs';
const MAX_HISTORY = 10;

const DEFAULT_PREFS = {
  user_clusters: [],
  search_history: [],
  sort_preference: 'relevant',
  chapters_done: [],
  onboarding_done: false,
};

/**
 * Get all preferences from localStorage
 */
export function getPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch (err) {
    console.error('Failed to read preferences from localStorage:', err);
    return { ...DEFAULT_PREFS };
  }
}

/**
 * Save preferences to localStorage
 */
export function savePrefs(prefs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch (err) {
    console.error('Failed to save preferences to localStorage:', err);
  }
}

/**
 * Get user's preferred cluster IDs
 */
export function getUserClusters() {
  return getPrefs().user_clusters || [];
}

/**
 * Save user's preferred cluster IDs
 */
export function saveUserClusters(clusterIds) {
  const prefs = getPrefs();
  prefs.user_clusters = clusterIds;
  prefs.onboarding_done = true;
  savePrefs(prefs);
}

/**
 * Get search history array
 */
export function getSearchHistory() {
  return getPrefs().search_history || [];
}

/**
 * Add query to search history
 */
export function addSearchHistory(query) {
  if (!query || typeof query !== 'string' || query.trim().length < 2) return;
  const prefs = getPrefs();
  const history = prefs.search_history || [];
  const cleaned = query.trim().toLowerCase();

  // Remove duplicate
  const filtered = history.filter(h => h !== cleaned);
  // Prepend new entry, max 10
  prefs.search_history = [cleaned, ...filtered].slice(0, MAX_HISTORY);
  savePrefs(prefs);
}

/**
 * Clear search history
 */
export function clearSearchHistory() {
  const prefs = getPrefs();
  prefs.search_history = [];
  savePrefs(prefs);
}

/**
 * Get sort preference
 */
export function getSortPreference() {
  return getPrefs().sort_preference || 'relevant';
}

/**
 * Save sort preference
 */
export function saveSortPreference(sort) {
  const prefs = getPrefs();
  prefs.sort_preference = sort;
  savePrefs(prefs);
}

/**
 * Get chapters done array
 */
export function getChaptersDone() {
  return getPrefs().chapters_done || [];
}

/**
 * Mark chapter as done (or undo)
 */
export function toggleChapterDone(chapterNum) {
  const prefs = getPrefs();
  const done = prefs.chapters_done || [];
  const idx = done.indexOf(chapterNum);
  if (idx === -1) {
    prefs.chapters_done = [...done, chapterNum].sort((a, b) => a - b);
  } else {
    prefs.chapters_done = done.filter(n => n !== chapterNum);
  }
  savePrefs(prefs);
  return prefs.chapters_done;
}

/**
 * Check if onboarding was completed
 */
export function isOnboardingDone() {
  return getPrefs().onboarding_done === true;
}

/**
 * Mark onboarding as done
 */
export function markOnboardingDone() {
  const prefs = getPrefs();
  prefs.onboarding_done = true;
  savePrefs(prefs);
}

/**
 * Clear all stored data
 */
export function clearAllData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('Failed to clear localStorage:', err);
  }
}

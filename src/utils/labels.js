// ─── UI Labels (Bahasa Indonesia) ────────────────────────────────────────────

export const LABELS = {
  // Navigation
  NAV_HOME: 'Beranda',
  NAV_SEARCH: 'Cari',
  NAV_REPORT: 'Laporan',
  NAV_LEARNING: 'Belajar',
  NAV_SETTINGS: 'Pengaturan',

  // Hero
  HERO_TITLE: 'Sistem Rekomendasi Video YouTube',
  HERO_SUBTITLE: 'Berbasis K-Means Clustering Machine Learning',
  HERO_STAT_VIDEOS: 'Video Dianalisis',
  HERO_STAT_CHANNELS: 'Channel Terkurasi',
  HERO_STAT_CLUSTERS: 'Cluster Terbentuk',
  HERO_STAT_SCORE: 'Silhouette Score',

  // Search
  SEARCH_PLACEHOLDER: 'Cari video... cth: tutorial python, resep ayam',
  SEARCH_HINT: 'Tekan / untuk fokus pencarian',
  SEARCH_RESULTS: (n, q) => `Menampilkan ${n} hasil untuk "${q}"`,
  SEARCH_RESULTS_ALL: (n) => `Menampilkan ${n} video`,
  SEARCH_EMPTY_TITLE: 'Video tidak ditemukan 🔍',
  SEARCH_EMPTY_DESC: 'Coba kata kunci lain atau hapus beberapa filter',
  SEARCH_HISTORY_TITLE: 'Pencarian Terbaru',
  SEARCH_CLEAR_HISTORY: 'Hapus semua',
  SEARCH_SUGGESTION: 'Saran pencarian:',

  // Sections
  TRENDING_TITLE: '🔥 Sedang Trending',
  RECOMMENDATION_TITLE: '✨ Rekomendasi Berdasarkan Topik Favoritmu',
  CATEGORY_TITLE: '🎯 Jelajahi Semua Kategori',
  SEE_ALL: 'Lihat semua →',

  // Video Card
  BADGE_TRENDING: '🔥 TRENDING',
  BADGE_POPULAR: '✨ POPULER',
  BADGE_NEW: '🆕 BARU',
  VIEWS: (n) => `${n} penonton`,
  SIMILARITY: (n) => `⭐ ${n}%`,
  WATCH_ON_YOUTUBE: 'Tonton di YouTube',

  // Filters
  FILTER_TITLE: 'Filter & Urutkan',
  FILTER_CLUSTER: 'Cluster / Topik',
  FILTER_DURATION: 'Durasi',
  FILTER_DURATION_SHORT: 'Pendek (< 5 menit)',
  FILTER_DURATION_MEDIUM: 'Sedang (5–20 menit)',
  FILTER_DURATION_LONG: 'Panjang (> 20 menit)',
  FILTER_DATE: 'Tanggal Upload',
  FILTER_DATE_MONTH: 'Bulan ini',
  FILTER_DATE_6MONTHS: '6 bulan terakhir',
  FILTER_DATE_YEAR: '1 tahun terakhir',
  FILTER_DATE_ALL: 'Semua waktu',
  FILTER_SORT: 'Urutkan',
  FILTER_SORT_RELEVANT: 'Paling Relevan',
  FILTER_SORT_POPULAR: 'Terpopuler',
  FILTER_SORT_NEWEST: 'Terbaru',
  FILTER_SORT_ENGAGEMENT: 'Engagement Tertinggi',
  FILTER_RESET: 'Reset Semua Filter',
  FILTER_APPLY: 'Terapkan Filter',

  // Report
  REPORT_TITLE: 'Laporan & Analisis Data',
  REPORT_SUBTITLE: 'Visualisasi hasil K-Means Clustering dari 4.638 video YouTube',
  STAT_TOTAL_VIDEOS: 'Total Video',
  STAT_TOTAL_CLUSTERS: 'Total Cluster',
  STAT_SILHOUETTE: 'Silhouette Score',
  STAT_TOTAL_CHANNELS: 'Total Channel',
  DOWNLOAD_CSV: '⬇️ Download CSV',
  DOWNLOAD_JSON: '⬇️ Download JSON',
  RAW_DATA_TITLE: 'Data Mentah',
  RAW_SEARCH: 'Cari dalam data...',
  TABLE_TITLE: 'Judul',
  TABLE_CHANNEL: 'Channel',
  TABLE_CLUSTER: 'Cluster',
  TABLE_VIEWS: 'Views',
  TABLE_ENGAGEMENT: 'Engagement',
  TABLE_SORT_ASC: '↑',
  TABLE_SORT_DESC: '↓',
  CLUSTER_TABLE_TITLE: 'Ringkasan Cluster',

  // Learning
  LEARNING_TITLE: 'Panduan Teknis & Dokumentasi',
  LEARNING_SUBTITLE: 'Pelajari cara kerja sistem rekomendasi ini dari A hingga Z',
  CHAPTER_MARK_DONE: '✓ Tandai Selesai',
  CHAPTER_MARKED: '✅ Selesai',
  CHAPTER_PREV: '← Bab Sebelumnya',
  CHAPTER_NEXT: 'Bab Berikutnya →',
  READING_PROGRESS: (n) => `${n}% terbaca`,
  BACK_TO_TOP: '↑ Ke Atas',
  COPY_CODE: 'Salin',
  COPIED: 'Tersalin!',

  // Onboarding
  ONBOARDING_TITLE: '👋 Selamat Datang!',
  ONBOARDING_SUBTITLE: 'Pilih topik favoritmu untuk mendapatkan rekomendasi personal',
  ONBOARDING_CTA: 'Mulai Jelajahi →',
  ONBOARDING_SKIP: 'Lewati',

  // Errors & Empty
  ERROR_LOAD_DATA: 'Gagal memuat data',
  ERROR_RETRY: 'Coba Lagi',
  ERROR_NO_RESULTS: 'Tidak ada hasil',
  LOADING: 'Memuat...',

  // Pagination
  PAGE_PREV: '← Sebelumnya',
  PAGE_NEXT: 'Selanjutnya →',
  PAGE_OF: (cur, total) => `Halaman ${cur} dari ${total}`,
  PER_PAGE: 'per halaman',

  // Settings
  SETTINGS_TITLE: '⚙️ Pengaturan',
  SETTINGS_HISTORY: 'Riwayat Pencarian',
  SETTINGS_PREFS: 'Preferensi Topik',
  SETTINGS_PROGRESS: 'Kemajuan Belajar',
  CLEAR_HISTORY: 'Hapus Semua Riwayat',
  RESET_PREFS: 'Atur Ulang Preferensi',
  RESET_PROGRESS: 'Reset Progress Belajar',
  NO_HISTORY: 'Belum ada riwayat pencarian.',
};

export default LABELS;

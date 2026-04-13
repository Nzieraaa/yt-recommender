# 🎬 YTCluster — Sistem Rekomendasi Video YouTube

> Berbasis **K-Means Clustering Machine Learning** | SMK Negeri 5 Malang, XI PPLG 1

[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?logo=vite)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CDN-38BDF8?logo=tailwindcss)](https://tailwindcss.com)
[![Chart.js](https://img.shields.io/badge/Chart.js-4.x-FF6384?logo=chartdotjs)](https://chartjs.org)

---

## 📊 Dataset

| Metrik | Nilai |
|--------|-------|
| Total Video | 4.638 |
| Total Channel | 264 |
| Total Cluster | 10 |
| Silhouette Score | 0.0625 |

---

## 🚀 Cara Menjalankan (Local)

### Prasyarat
- Node.js >= 18
- npm >= 9

### Langkah

```bash
# 1. Clone atau extract project
cd yt-recommender

# 2. Install dependencies
npm install

# 3. Jalankan dev server
npm run dev
```

Buka browser di **http://localhost:5173**

---

## 📁 Struktur Folder

```
yt-recommender/
├── index.html              # Entry point HTML
├── package.json
├── vite.config.js
├── public/
│   ├── data/
│   │   ├── videos_result.json    # 4.638 video + cluster labels
│   │   ├── clusters_info.json    # 10 cluster info
│   │   ├── elbow_data.json       # Data elbow chart
│   │   └── search_index.json     # 24.746 kata terindeks
│   └── images/
│       └── thumbnail-fallback.svg
└── src/
    ├── main.js             # Router & bootstrap
    ├── style.css           # CSS variables & global styles
    ├── modules/
    │   ├── home.js         # Halaman Beranda
    │   ├── search.js       # Halaman Pencarian
    │   ├── report.js       # Halaman Laporan
    │   └── learning.js     # Halaman Belajar
    ├── components/
    │   ├── videoCard.js    # Komponen kartu video
    │   ├── navbar.js       # Navigasi atas & bawah
    │   ├── sidebar.js      # Filter sidebar
    │   ├── onboarding.js   # Popup pertama kali
    │   ├── skeleton.js     # Loading skeleton
    │   └── charts.js       # 8 chart Chart.js
    └── utils/
        ├── labels.js       # Semua teks UI (Bahasa Indonesia)
        ├── formatter.js    # Format angka, tanggal, durasi
        ├── searchAlgo.js   # Algoritma pencarian & filter
        └── storage.js      # LocalStorage utilities
```

---

## 🌐 Deploy ke Vercel

```bash
npm run build
npx vercel --prod
```

## 🌐 Deploy ke Netlify

```bash
npm run build
# Drag & drop folder dist/ ke netlify.com/drop
```

## 🌐 Deploy ke GitHub Pages

```bash
npm install --save-dev gh-pages
npm run build
npx gh-pages -d dist
```

> Jika subfolder, ubah `base: '/yt-recommender/'` di `vite.config.js`

---

## ✨ Fitur

- 🏠 **Beranda**: Hero animated counters, trending, rekomendasi personal, jelajahi kategori
- 🔍 **Pencarian**: Real-time search dengan TF-IDF index, filter cluster/durasi/tanggal
- 📊 **Laporan**: 8 chart interaktif (Elbow, Scatter, Doughnut, Bar, Line, Histogram, Silhouette, Heatmap)
- 📚 **Belajar**: 8 bab dokumentasi teknis lengkap dengan code examples
- 📱 **Responsif**: Mobile (1 col + bottom nav), Tablet (2 col), Desktop (3 col + sidebar)
- ⚡ **Performa**: JSON di-cache in-memory, lazy loading thumbnail, pagination 24/page
- 🎨 **Dark Mode**: Custom dark theme dengan CSS variables

---

## 📝 Teknologi

| Layer | Teknologi |
|-------|-----------|
| Frontend | Vite + Vanilla JS (ES Modules) |
| Styling | Tailwind CSS (CDN) |
| Charts | Chart.js 4 (CDN) |
| Icons | Lucide Icons (CDN) |
| Animation | GSAP 3 (CDN) |
| ML Backend | Python + scikit-learn (offline) |

---

*Proyek Akhir — SMK Negeri 5 Malang | XI PPLG 1 | 2026*

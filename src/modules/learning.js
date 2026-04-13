// ─── Learning Page Module ─────────────────────────────────────────────────────

import { LABELS } from '../utils/labels.js';
import { getChaptersDone, toggleChapterDone } from '../utils/storage.js';
import { loadData } from '../main.js';

const CHAPTERS = [
  { num: 1, icon: '📖', title: 'Pendahuluan',              subtitle: 'Latar belakang & teknologi' },
  { num: 2, icon: '📡', title: 'Pengumpulan Data',         subtitle: 'YouTube Data API v3' },
  { num: 3, icon: '🧹', title: 'Preprocessing Data',       subtitle: 'Pembersihan & normalisasi' },
  { num: 4, icon: '📐', title: 'TF-IDF Vectorization',     subtitle: 'Bobot kata & perhitungan' },
  { num: 5, icon: '🤖', title: 'K-Means Clustering',       subtitle: 'Algoritma & elbow method' },
  { num: 6, icon: '📊', title: 'Evaluasi Model',           subtitle: 'Silhouette score & interpretasi' },
  { num: 7, icon: '🌐', title: 'Integrasi Web App',        subtitle: 'Python → JSON → Vite JS' },
  { num: 8, icon: '🎓', title: 'Kesimpulan',               subtitle: 'Ringkasan & referensi' },
];

let currentChapter = 1;

export async function initLearning(container) {
  if (!container) return;

  const elbowData = await loadData('elbow');
  const done = getChaptersDone();

  container.innerHTML = `
    <!-- Reading Progress Bar -->
    <div id="reading-progress" class="reading-progress-bar" style="width:0%"></div>

    <div class="flex min-h-screen">
      <!-- Left Sidebar (desktop) -->
      <aside class="hidden lg:flex flex-col w-60 flex-shrink-0 sticky top-[60px] h-[calc(100vh-60px)] border-r border-border bg-bg-primary overflow-y-auto">
        <div class="p-4 border-b border-border">
          <p class="font-display text-xs font-bold text-text-muted uppercase tracking-widest">Daftar Isi</p>
        </div>
        <nav id="chapter-nav" class="p-3 flex-1">
          ${CHAPTERS.map(c => `
            <button class="chapter-nav-item w-full text-left ${c.num === 1 ? 'active' : ''} ${done.includes(c.num) ? 'done' : ''}"
                    data-chapter="${c.num}">
              <span class="text-lg leading-none">${c.icon}</span>
              <div class="min-w-0">
                <p class="text-[12.5px] font-semibold leading-tight line-clamp-1">Bab ${c.num}. ${c.title}</p>
                <p class="text-[10.5px] text-text-muted line-clamp-1">${c.subtitle}</p>
              </div>
              ${done.includes(c.num) ? '<i data-lucide="check-circle" class="w-3.5 h-3.5 text-green-500 flex-shrink-0 ml-auto"></i>' : ''}
            </button>
          `).join('')}
        </nav>
        <!-- Progress -->
        <div class="p-4 border-t border-border">
          <div class="flex justify-between text-xs text-text-muted mb-1.5">
            <span>Kemajuan</span>
            <span id="sidebar-progress">${done.length}/8 bab</span>
          </div>
          <div class="h-1.5 bg-bg-elevated rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-accent-purple to-accent-cyan rounded-full transition-all duration-500"
                 style="width:${(done.length / 8) * 100}%"></div>
          </div>
        </div>
      </aside>

      <!-- Main Content -->
      <div class="flex-1 min-w-0">
        <!-- Mobile Chapter Selector -->
        <div class="lg:hidden sticky top-[49px] z-10 px-4 py-3 bg-bg-primary border-b border-border">
          <select id="mobile-chapter-select" class="w-full bg-bg-elevated border border-border rounded-lg px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-purple">
            ${CHAPTERS.map(c => `<option value="${c.num}" ${c.num === 1 ? 'selected' : ''}>${c.icon} Bab ${c.num}: ${c.title}</option>`).join('')}
          </select>
        </div>

        <!-- Chapter Content -->
        <div id="chapter-content" class="max-w-3xl mx-auto px-4 md:px-6 py-8">
          ${buildChapterContent(1, elbowData)}
        </div>

        <!-- Prev/Next Navigation -->
        <div class="max-w-3xl mx-auto px-4 md:px-6 pb-12">
          <div class="flex items-center justify-between pt-6 border-t border-border gap-4">
            <button id="btn-prev-chapter" class="btn-ghost" ${currentChapter === 1 ? 'disabled style="opacity:0.3;pointer-events:none"' : ''}>
              <i data-lucide="arrow-left" class="w-4 h-4"></i>
              ${LABELS.CHAPTER_PREV}
            </button>
            <button id="btn-mark-done" class="btn-ghost text-sm">
              ${getChaptersDone().includes(currentChapter) ? LABELS.CHAPTER_MARKED : LABELS.CHAPTER_MARK_DONE}
            </button>
            <button id="btn-next-chapter" class="btn-primary" ${currentChapter === 8 ? 'disabled style="opacity:0.3;pointer-events:none"' : ''}>
              ${LABELS.CHAPTER_NEXT}
              <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  lucide.createIcons();
  initReadingProgress();
  setupChapterNav(elbowData);
  setupCodeCopy();
}

// ─── Chapter Navigation ───────────────────────────────────────────────────────
function setupChapterNav(elbowData) {
  // Desktop nav
  document.querySelectorAll('.chapter-nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const num = parseInt(btn.dataset.chapter);
      navigateToChapter(num, elbowData);
    });
  });

  // Mobile select
  document.getElementById('mobile-chapter-select')?.addEventListener('change', e => {
    navigateToChapter(parseInt(e.target.value), elbowData);
  });

  // Prev/Next
  document.getElementById('btn-prev-chapter')?.addEventListener('click', () => {
    if (currentChapter > 1) navigateToChapter(currentChapter - 1, elbowData);
  });

  document.getElementById('btn-next-chapter')?.addEventListener('click', () => {
    if (currentChapter < 8) navigateToChapter(currentChapter + 1, elbowData);
  });

  // Mark done
  document.getElementById('btn-mark-done')?.addEventListener('click', () => {
    const done = toggleChapterDone(currentChapter);
    const btn = document.getElementById('btn-mark-done');
    if (btn) btn.textContent = done.includes(currentChapter) ? LABELS.CHAPTER_MARKED : LABELS.CHAPTER_MARK_DONE;
    updateProgressUI(done);
  });
}

function navigateToChapter(num, elbowData) {
  currentChapter = num;
  const content = document.getElementById('chapter-content');
  if (!content) return;

  content.style.opacity = '0';
  content.style.transform = 'translateY(8px)';

  setTimeout(() => {
    content.innerHTML = buildChapterContent(num, elbowData);
    content.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
    content.style.opacity = '1';
    content.style.transform = 'translateY(0)';
    lucide.createIcons();
    setupCodeCopy();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Update nav active
    document.querySelectorAll('.chapter-nav-item').forEach(btn => {
      btn.classList.toggle('active', parseInt(btn.dataset.chapter) === num);
    });

    // Mobile select
    const sel = document.getElementById('mobile-chapter-select');
    if (sel) sel.value = num;

    // Update prev/next buttons
    const prev = document.getElementById('btn-prev-chapter');
    const next = document.getElementById('btn-next-chapter');
    const markDone = document.getElementById('btn-mark-done');

    if (prev) { prev.disabled = num === 1; prev.style.opacity = num === 1 ? '0.3' : '1'; prev.style.pointerEvents = num === 1 ? 'none' : ''; }
    if (next) { next.disabled = num === 8; next.style.opacity = num === 8 ? '0.3' : '1'; next.style.pointerEvents = num === 8 ? 'none' : ''; }
    if (markDone) markDone.textContent = getChaptersDone().includes(num) ? LABELS.CHAPTER_MARKED : LABELS.CHAPTER_MARK_DONE;

    // Render elbow chart in chapter 5
    if (num === 5 && typeof Chart !== 'undefined') {
      setTimeout(() => {
        import('../components/charts.js').then(({ renderElbowChart }) => {
          renderElbowChart('learning-elbow-chart', elbowData || {
            k_values:[3,4,5,6,7,8,9,10,11,12],
            inertia:[2028,1991,1956,1921,1898,1878,1843,1812,1785,1768],
            k_optimal:10
          });
        });
      }, 200);
    }
  }, 200);
}

function updateProgressUI(done) {
  const el = document.getElementById('sidebar-progress');
  if (el) el.textContent = `${done.length}/8 bab`;
  const bar = document.querySelector('.bg-gradient-to-r.from-accent-purple');
  if (bar) bar.style.width = `${(done.length / 8) * 100}%`;

  // Update nav items
  document.querySelectorAll('.chapter-nav-item').forEach(btn => {
    const num = parseInt(btn.dataset.chapter);
    btn.classList.toggle('done', done.includes(num));
  });
}

// ─── Reading Progress ─────────────────────────────────────────────────────────
function initReadingProgress() {
  const bar = document.getElementById('reading-progress');
  if (!bar) return;

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const pct = total > 0 ? (scrolled / total) * 100 : 0;
    bar.style.width = `${Math.min(100, pct)}%`;
  }, { passive: true });
}

// ─── Code Copy ────────────────────────────────────────────────────────────────
function setupCodeCopy() {
  document.querySelectorAll('.code-block').forEach(block => {
    const copyBtn = block.querySelector('.copy-btn');
    const pre = block.querySelector('pre');
    if (!copyBtn || !pre) return;

    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(pre.textContent || '').then(() => {
        copyBtn.textContent = LABELS.COPIED;
        setTimeout(() => { copyBtn.textContent = LABELS.COPY_CODE; }, 2000);
      });
    });
  });
}

// ─── Chapter Content Builder ──────────────────────────────────────────────────
function buildChapterContent(num, elbowData) {
  const chapter = CHAPTERS.find(c => c.num === num);
  if (!chapter) return '';

  const content = CHAPTER_CONTENTS[num] || '<p>Konten dalam pengembangan.</p>';
  const done = getChaptersDone().includes(num);

  return `
    <div class="chapter-wrapper animate-fade-in">
      <!-- Chapter Header -->
      <div class="mb-8">
        <div class="flex items-center gap-2 mb-3">
          <span class="text-xs font-display font-bold text-text-muted uppercase tracking-widest">Bab ${num} dari 8</span>
          ${done ? '<span class="badge badge-new">✅ Selesai</span>' : ''}
        </div>
        <h1 class="font-display text-2xl md:text-3xl font-extrabold text-text-primary mb-2">
          ${chapter.icon} ${chapter.title}
        </h1>
        <p class="text-text-secondary">${chapter.subtitle}</p>
      </div>

      <!-- Progress Bar (chapter) -->
      <div class="h-1 w-full bg-bg-elevated rounded-full mb-8 overflow-hidden">
        <div class="h-full bg-gradient-to-r from-accent-purple to-accent-cyan rounded-full"
             style="width:${(num / 8) * 100}%"></div>
      </div>

      <!-- Content -->
      <div class="prose-custom">
        ${content}
      </div>

      ${num === 5 ? `
        <div class="mt-6">
          <p class="chart-title">📈 Elbow Chart (Data Aktual)</p>
          <div style="height:260px"><canvas id="learning-elbow-chart"></canvas></div>
        </div>
      ` : ''}
    </div>
  `;
}

// ─── Chapter Contents ─────────────────────────────────────────────────────────
const h2 = (t) => `<h2 class="font-display text-xl font-bold text-text-primary mt-8 mb-3">${t}</h2>`;
const h3 = (t) => `<h3 class="font-display text-base font-bold text-text-primary mt-5 mb-2">${t}</h3>`;
const p  = (t) => `<p class="text-text-secondary leading-relaxed mb-4">${t}</p>`;
const li = (...items) => `<ul class="list-disc list-inside space-y-1 text-text-secondary mb-4 ml-2">${items.map(i=>`<li>${i}</li>`).join('')}</ul>`;
const code = (lang, label, code) => `
  <div class="code-block my-4">
    <div class="code-block-header">
      <span>${lang} — ${label}</span>
      <button class="copy-btn text-xs hover:text-text-primary transition-colors">${LABELS.COPY_CODE}</button>
    </div>
    <pre><code>${escapeHtml(code)}</code></pre>
  </div>`;
const table = (headers, rows) => `
  <div class="overflow-x-auto my-4 rounded-xl border border-border">
    <table class="data-table">
      <thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>
  </div>`;
const info = (t) => `<div class="bg-accent-purple/10 border border-accent-purple/30 rounded-xl p-4 my-4 text-sm text-text-secondary"><span class="text-accent-purple font-semibold">💡 Info:</span> ${t}</div>`;

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

const CHAPTER_CONTENTS = {
  1: `
    ${h2('Latar Belakang')}
    ${p('Platform YouTube memiliki miliaran video yang diunggah setiap hari. Pengguna sering kesulitan menemukan konten yang relevan tanpa sistem rekomendasi yang cerdas. Proyek ini membangun sistem rekomendasi berbasis <strong class="text-text-primary">K-Means Clustering</strong> untuk mengelompokkan video berdasarkan konten dan performa.')}
    ${h2('Tujuan Sistem')}
    ${li('Mengelompokkan 4.638 video dari 264 channel ke dalam 10 cluster topik', 'Membangun search engine berbasis TF-IDF yang cepat tanpa backend', 'Menyajikan rekomendasi personal berdasarkan preferensi pengguna', 'Memberikan visualisasi analitik mendalam tentang dataset')}
    ${h2('Arsitektur Sistem')}
    ${p('Sistem terdiri dari dua lapisan utama: <strong class="text-text-primary">ML Pipeline (Python)</strong> dan <strong class="text-text-primary">Web App (Vite JS)</strong>.')}
    <div class="bg-bg-elevated border border-border rounded-xl p-5 my-4 font-mono text-sm text-text-secondary">
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-3">
          <span class="text-accent-cyan">📡</span>
          <span>YouTube Data API v3 → <span class="text-accent-purple">scraper.py</span></span>
        </div>
        <div class="ml-6 text-text-muted">↓</div>
        <div class="flex items-center gap-3">
          <span class="text-accent-cyan">🧹</span>
          <span><span class="text-accent-purple">preprocess.py</span> → TF-IDF + Normalisasi</span>
        </div>
        <div class="ml-6 text-text-muted">↓</div>
        <div class="flex items-center gap-3">
          <span class="text-accent-cyan">🤖</span>
          <span><span class="text-accent-purple">ml_pipeline.py</span> → K-Means → JSON output</span>
        </div>
        <div class="ml-6 text-text-muted">↓</div>
        <div class="flex items-center gap-3">
          <span class="text-accent-cyan">🌐</span>
          <span><span class="text-accent-purple">Vite JS</span> → Static JSON → Web App</span>
        </div>
      </div>
    </div>
    ${h2('Stack Teknologi')}
    ${table(['Layer','Teknologi','Fungsi'],
      [['ML Backend','Python 3.x + scikit-learn','Clustering & preprocessing'],
       ['Data Fetch','youtube-data-api v3','Scraping video metadata'],
       ['Web Frontend','Vite + Vanilla JS','SPA tanpa framework berat'],
       ['Styling','Tailwind CSS CDN','Utility-first dark theme'],
       ['Charts','Chart.js 4','8 jenis visualisasi data'],
       ['Animation','GSAP 3','Counter & scroll animations']])}
  `,

  2: `
    ${h2('YouTube Data API v3')}
    ${p('Data dikumpulkan menggunakan <strong class="text-text-primary">YouTube Data API v3</strong> melalui script <code class="bg-bg-elevated px-1.5 py-0.5 rounded text-accent-cyan text-xs">scraper.py</code>. Setiap channel di-query untuk mendapatkan daftar video terbaru beserta statistiknya.')}
    ${h3('Batasan API')}
    ${li('Quota harian: 10.000 unit per project', 'Maksimum 50 video per request (pageToken untuk pagination)', 'Field yang diambil: snippet, statistics, contentDetails')}
    ${code('Python','scraper.py (snippet)',`# Ambil video dari satu channel
def get_channel_videos(channel_id, max_results=20):
    request = youtube.search().list(
        part="snippet",
        channelId=channel_id,
        maxResults=max_results,
        order="viewCount",
        type="video"
    )
    response = request.execute()
    return response.get("items", [])`)}
    ${h2('Dataset Overview')}
    ${table(['Metrik','Nilai'],
      [['Total Video','4.638'],['Total Channel','264'],['Periode Data','2018–2026'],['Rata-rata Video/Channel','~17 video']])}
    ${h2('Kategori Channel')}
    ${p('Channel dipilih secara manual untuk merepresentasikan 10 topik yang berbeda:')}
    ${table(['Topik','Contoh Channel','Jumlah Channel'],
      [['Masakan Internasional','Taste Show, Maangchi','~5'],
       ['Resep Indonesia','Devina Hermawan, PAP COOK','~6'],
       ['Konten Anak','Cocomelon, iToonz','~5'],
       ['Bimbel','BIG Course, Le GuruLes','~8'],
       ['Teknologi','Dea Afrizal, WPU, Brackeys','~7'],
       ['Desain','Figma, Malewicz, The Futur','~6'],
       ['Motivasi','Christina Lie, Toko Film','~5'],
       ['Lifestyle/Vlog','Arief Muhammad, GadgetIn','~8'],
       ['Musik/Religi','AN-NAWAWI, DJ Nansuya','~5'],
       ['Kuliner','Nex Carlos, tanboy kun','~5']])}
  `,

  3: `
    ${h2('Pipeline Preprocessing')}
    ${p('Sebelum dimasukkan ke algoritma clustering, data mentah harus dibersihkan dan dinormalisasi. Ada dua jenis fitur yang diproses: <strong class="text-text-primary">fitur teks</strong> (judul, tag, deskripsi) dan <strong class="text-text-primary">fitur numerik</strong> (views, likes, durasi).')}
    ${h3('Text Cleaning')}
    ${table(['Sebelum','Sesudah'],
      [['Tutorial Python 3 untuk Pemula!! 🔥','tutorial python pemula'],
       ['RESEP AYAM GORENG (VIRAL‼️)','resep ayam goreng viral'],
       ['Lagu Anak - Balonku Ada Lima','lagu anak balonku ada lima'],
       ['DIY Room Decor 2024 🏠✨ #shorts','diy room decor']])}
    ${code('Python','preprocess.py',`import re

def clean_text(text):
    text = text.lower()
    text = re.sub(r'[^\w\s]', ' ', text)  # hapus simbol
    text = re.sub(r'\s+', ' ', text)       # normalisasi spasi
    text = text.strip()
    return text`)}
    ${h2('Normalisasi Fitur Numerik')}
    ${p('Fitur numerik dinormalisasi menggunakan <strong class="text-text-primary">Min-Max Normalization</strong> agar semua fitur berada dalam skala [0, 1]:')}
    <div class="bg-bg-elevated border border-border rounded-xl p-5 my-4 text-center font-mono">
      <p class="text-text-secondary text-sm mb-2">Formula Min-Max Normalization:</p>
      <p class="text-lg text-text-primary">X<sub>norm</sub> = (X − X<sub>min</sub>) / (X<sub>max</sub> − X<sub>min</sub>)</p>
    </div>
    ${h2('Fitur Engineered')}
    ${table(['Fitur','Formula','Keterangan'],
      [['like_ratio','likes / views','Rasio suka terhadap penonton'],
       ['engagement_score','(likes + comments) / views','Tingkat keterlibatan penonton'],
       ['viral_score','view_count / days_since_upload','Kecepatan viral per hari']])}
    ${info('Fitur <code>viral_score</code> membantu membedakan video yang baru viral dari video lawas dengan total views tinggi.')}
  `,

  4: `
    ${h2('Apa itu TF-IDF?')}
    ${p('<strong class="text-text-primary">TF-IDF</strong> (Term Frequency–Inverse Document Frequency) adalah metode untuk mengukur seberapa penting sebuah kata dalam sebuah dokumen relatif terhadap kumpulan dokumen (corpus).')}
    ${h2('Formula')}
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 my-4">
      <div class="bg-bg-elevated border border-border rounded-xl p-4 text-center">
        <p class="text-xs text-text-muted mb-2 font-display font-semibold">TF (Term Frequency)</p>
        <p class="font-mono text-sm text-text-primary">TF(t,d) = f(t,d) / |d|</p>
        <p class="text-xs text-text-muted mt-2">Frekuensi kata t dalam dokumen d</p>
      </div>
      <div class="bg-bg-elevated border border-border rounded-xl p-4 text-center">
        <p class="text-xs text-text-muted mb-2 font-display font-semibold">IDF (Inverse Doc Freq)</p>
        <p class="font-mono text-sm text-text-primary">IDF(t) = log(N / df(t))</p>
        <p class="text-xs text-text-muted mt-2">N = total dokumen, df = dokumen yang mengandung t</p>
      </div>
      <div class="bg-bg-elevated border border-border rounded-xl p-4 text-center">
        <p class="text-xs text-text-muted mb-2 font-display font-semibold">TF-IDF</p>
        <p class="font-mono text-sm text-text-primary">TF-IDF = TF × IDF</p>
        <p class="text-xs text-text-muted mt-2">Skor kepentingan kata</p>
      </div>
    </div>
    ${h2('Bobot Teks')}
    ${p('Tidak semua bagian teks memiliki bobot sama. Judul lebih informatif daripada deskripsi:')}
    ${table(['Sumber Teks','Bobot','Alasan'],
      [['Judul Video','3×','Paling representatif'],
       ['Tags','2×','Kata kunci eksplisit dari pembuat'],
       ['Deskripsi','1×','Sering berisi link & hashtag tidak relevan']])}
    ${code('Python','ml_pipeline.py (TF-IDF)',`from sklearn.feature_extraction.text import TfidfVectorizer

# Gabungkan teks dengan bobot
def build_weighted_text(row):
    title  = (row['title'] + ' ') * 3
    tags   = (row.get('tags','') + ' ') * 2
    desc   = row.get('description','') * 1
    return title + tags + desc

vectorizer = TfidfVectorizer(
    max_features=5000,
    ngram_range=(1, 2),  # unigram + bigram
    min_df=2
)
tfidf_matrix = vectorizer.fit_transform(texts)`)}
    ${h2('Contoh Perhitungan Manual')}
    ${table(['Kata','TF','IDF','TF-IDF'],
      [['tutorial','0.15','2.30','0.345'],['python','0.10','3.10','0.310'],['cara','0.20','1.20','0.240'],['dan','0.25','0.10','0.025 (stopword)']])}
    ${info('Kata umum seperti "dan", "yang", "untuk" mendapat IDF rendah karena muncul di hampir semua dokumen, sehingga TF-IDF-nya kecil dan pengaruhnya minimal.')}
  `,

  5: `
    ${h2('Algoritma K-Means')}
    ${p('K-Means adalah algoritma clustering yang mengelompokkan data ke dalam K cluster dengan meminimalkan <strong class="text-text-primary">Within-Cluster Sum of Squares (WCSS/Inertia)</strong>.')}
    ${h3('Langkah-Langkah Algoritma')}
    <ol class="list-decimal list-inside space-y-2 text-text-secondary mb-4 ml-2">
      <li>Inisialisasi K centroid secara acak (K-Means++)</li>
      <li>Assign setiap data point ke centroid terdekat</li>
      <li>Hitung ulang posisi centroid (rata-rata anggota)</li>
      <li>Ulangi langkah 2–3 hingga konvergen (tidak ada perubahan)</li>
    </ol>
    ${code('Python','ml_pipeline.py (K-Means)',`from sklearn.cluster import KMeans
from sklearn.preprocessing import normalize

# Gabungkan fitur TF-IDF + numerik
X_combined = hstack([
    tfidf_matrix * 0.7,  # bobot teks 70%
    numeric_matrix * 0.3  # bobot numerik 30%
])

kmeans = KMeans(
    n_clusters=10,
    init='k-means++',
    n_init=10,
    random_state=42,
    max_iter=300
)
labels = kmeans.fit_predict(X_combined)`)}
    ${h2('Elbow Method')}
    ${p('Elbow Method digunakan untuk menentukan nilai K optimal. K dipilih di titik "siku" — di mana penambahan cluster tidak lagi signifikan mengurangi inertia.')}
    <!-- Chart rendered dynamically -->
    ${h2('Hasil Clustering')}
    ${table(['Cluster','Topik','Video','% Dataset','Avg Views'],
      [['0 👨‍🍳','Masakan & Chef International','139','3.0%','12.1 Jt'],
       ['1 🍳','Resep Masakan Indonesia','152','3.3%','5.8 Jt'],
       ['2 🧒','Konten Anak & Animasi','388','8.4%','251.9 Jt'],
       ['3 📐','Bimbel & Akademik','218','4.7%','735 Rb'],
       ['4 💻','Teknologi & Programming','210','4.5%','5.7 Jt'],
       ['5 🎨','Desain & Kreatif','216','4.7%','655 Rb'],
       ['6 💡','Motivasi & Self-Development','444','9.6%','6.7 Jt'],
       ['7 🚗','Vlog, Otomotif & Lifestyle','975','21.0%','17.9 Jt'],
       ['8 🎵','Musik, Religi & Hiburan','1.623','35.0%','28.8 Jt'],
       ['9 🍜','Kuliner & Mukbang','273','5.9%','15.8 Jt']])}
  `,

  6: `
    ${h2('Silhouette Score')}
    ${p('Silhouette Score mengukur seberapa baik sebuah data point cocok dengan clusternya dibandingkan cluster lain. Nilainya berkisar antara <strong class="text-text-primary">-1 (sangat buruk)</strong> hingga <strong class="text-text-primary">+1 (sempurna)</strong>.')}
    <div class="bg-bg-elevated border border-border rounded-xl p-5 my-4 text-center font-mono">
      <p class="text-text-secondary text-sm mb-3">Formula Silhouette Score:</p>
      <p class="text-base text-text-primary mb-2">s(i) = (b(i) − a(i)) / max(a(i), b(i))</p>
      <div class="grid grid-cols-2 gap-3 text-xs text-left mt-3">
        <div class="bg-bg-card rounded-lg p-3">
          <span class="text-accent-cyan font-semibold">a(i)</span> = rata-rata jarak ke semua anggota cluster sendiri
        </div>
        <div class="bg-bg-card rounded-lg p-3">
          <span class="text-accent-cyan font-semibold">b(i)</span> = rata-rata jarak ke cluster terdekat lainnya
        </div>
      </div>
    </div>
    ${h2('Hasil Evaluasi')}
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 my-4">
      <div class="bg-bg-elevated border border-border rounded-xl p-5 text-center">
        <div class="font-display text-3xl font-extrabold text-accent-purple mb-1">0.0625</div>
        <p class="text-text-muted text-sm">Silhouette Score K=10</p>
      </div>
      <div class="bg-bg-elevated border border-border rounded-xl p-5 text-center">
        <div class="font-display text-3xl font-extrabold text-accent-cyan mb-1">10</div>
        <p class="text-text-muted text-sm">K Optimal</p>
      </div>
      <div class="bg-bg-elevated border border-border rounded-xl p-5 text-center">
        <div class="font-display text-3xl font-extrabold text-green-400 mb-1">4.638</div>
        <p class="text-text-muted text-sm">Video Dianalisis</p>
      </div>
    </div>
    ${h2('Interpretasi Nilai 0.0625')}
    <div class="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-5 my-4">
      <p class="font-display font-bold text-yellow-400 mb-2">⚠️ Mengapa Nilainya Rendah?</p>
      <p class="text-text-secondary text-sm leading-relaxed">Nilai 0.0625 tergolong rendah, tetapi ini <strong class="text-text-primary">wajar dan dapat dimaklumi</strong> untuk dataset seperti ini karena:</p>
      <ul class="list-disc list-inside space-y-1 text-text-secondary text-sm mt-3 ml-2">
        <li><strong class="text-text-primary">Multi-domain:</strong> Data mencakup 10 topik berbeda yang benar-benar berbeda (masakan, musik, teknologi...)</li>
        <li><strong class="text-text-primary">Multi-bahasa:</strong> Mix Bahasa Indonesia dan Inggris membuat TF-IDF kurang kohesif</li>
        <li><strong class="text-text-primary">Tumpang tindih topik:</strong> Video "tutorial memasak" bisa masuk cluster masakan ATAU tutorial</li>
        <li><strong class="text-text-primary">High-dimensional sparse data:</strong> TF-IDF menghasilkan ruang vektor sangat sparse</li>
      </ul>
    </div>
    ${info('Untuk perbandingan: Silhouette Score 0.0–0.2 masih dianggap valid untuk data teks multi-domain. Score > 0.5 biasanya hanya pada data yang sangat terstruktur (misal: data angka/sensor).')}
  `,

  7: `
    ${h2('Arsitektur Integrasi')}
    ${p('Web app ini menggunakan pendekatan <strong class="text-text-primary">Static JSON</strong> — semua hasil ML disimpan sebagai file JSON statis yang dimuat oleh browser. Tidak ada server backend atau API call ke Python saat runtime.')}
    <div class="bg-bg-elevated border border-border rounded-xl p-5 my-4 font-mono text-sm">
      <div class="flex flex-col gap-3">
        <div class="flex items-center gap-3">
          <span class="bg-accent-purple/20 text-accent-purple px-2 py-0.5 rounded text-xs">Python</span>
          <span class="text-text-secondary">ml_pipeline.py → output_json/</span>
        </div>
        <div class="ml-4 flex flex-col gap-1 text-text-muted text-xs">
          <span>├── videos_result.json (4.4 MB)</span>
          <span>├── clusters_info.json (7 KB)</span>
          <span>├── elbow_data.json (1 KB)</span>
          <span>└── search_index.json (1.9 MB)</span>
        </div>
        <div class="flex items-center gap-3">
          <span class="bg-accent-cyan/20 text-accent-cyan px-2 py-0.5 rounded text-xs">Copy</span>
          <span class="text-text-secondary">→ web/public/data/</span>
        </div>
        <div class="flex items-center gap-3">
          <span class="bg-green-500/20 text-green-400 px-2 py-0.5 rounded text-xs">Vite</span>
          <span class="text-text-secondary">fetch('/data/*.json') → in-memory cache</span>
        </div>
      </div>
    </div>
    ${h2('Cara Kerja Search Index')}
    ${p('<code class="bg-bg-elevated px-1.5 py-0.5 rounded text-accent-cyan text-xs">search_index.json</code> memetakan setiap kata ke array video ID yang relevan. Ini memungkinkan pencarian O(1) tanpa perlu iterasi semua 4.638 video.')}
    ${code('JSON','search_index.json (contoh)',`{
  "python":   ["abc123", "def456", "ghi789"],
  "tutorial": ["abc123", "xyz999", "def456"],
  "resep":    ["jkl111", "mno222"]
}`)}
    ${code('JavaScript','searchAlgo.js (logika pencarian)',`function searchVideos(query, searchIndex, allVideos) {
  const words = query.toLowerCase().split(' ');
  const matchMap = new Map();

  words.forEach(word => {
    const ids = searchIndex[word] || [];
    ids.forEach(id => matchMap.set(id, (matchMap.get(id)||0) + 1));
  });

  // Sort by match count → fetch full video objects
  return [...matchMap.entries()]
    .sort((a,b) => b[1]-a[1])
    .map(([id]) => videoMap.get(id))
    .filter(Boolean);
}`)}
    ${h2('Cara Deploy')}
    ${table(['Platform','Langkah','Gratis'],
      [['Vercel','npm run build → vercel deploy','✅'],
       ['Netlify','npm run build → drag dist/ folder','✅'],
       ['GitHub Pages','npm run build → gh-pages -d dist','✅'],
       ['XAMPP/Local','npm run dev (localhost:5173)','✅']])}
  `,

  8: `
    ${h2('Ringkasan Proyek')}
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3 my-4">
      ${[['4.638','Video Dianalisis'],['264','Channel YouTube'],['10','Cluster Topik'],['0.0625','Silhouette Score']].map(([val,lbl])=>`
        <div class="bg-bg-elevated border border-border rounded-xl p-4 text-center">
          <div class="font-display text-2xl font-extrabold text-accent-purple">${val}</div>
          <div class="text-text-muted text-xs mt-1">${lbl}</div>
        </div>
      `).join('')}
    </div>
    ${h2('Saran Pengembangan')}
    ${li(
      '<strong class="text-text-primary">Real-time Data:</strong> Integrasikan YouTube API langsung untuk data selalu terbaru',
      '<strong class="text-text-primary">Collaborative Filtering:</strong> Tambahkan user behavior tracking untuk rekomendasi yang lebih personal',
      '<strong class="text-text-primary">Better NLP:</strong> Gunakan word embeddings (Word2Vec/FastText) untuk pemahaman semantik lebih dalam',
      '<strong class="text-text-primary">Hierarchical Clustering:</strong> Eksplorasi sub-cluster untuk kategori besar seperti Musik (35% dataset)',
      '<strong class="text-text-primary">User Ratings:</strong> Tambahkan sistem rating agar rekomendasi makin akurat'
    )}
    ${h2('Daftar Referensi')}
    ${table(['Sumber','Link/Keterangan'],
      [['scikit-learn KMeans','sklearn.cluster.KMeans documentation'],
       ['YouTube Data API','developers.google.com/youtube/v3'],
       ['TF-IDF Explained','Manning et al., Introduction to Information Retrieval'],
       ['Silhouette Analysis','Rousseeuw (1987), Silhouettes: a graphical aid...'],
       ['Chart.js 4','chartjs.org/docs/latest'],
       ['Vite.js','vitejs.dev'],
       ['Tailwind CSS','tailwindcss.com/docs'],
       ['GSAP','greensock.com/gsap']])}
    <div class="mt-8 bg-accent-purple/10 border border-accent-purple/30 rounded-xl p-6 text-center">
      <div class="text-3xl mb-3">🎓</div>
      <h3 class="font-display text-lg font-bold text-text-primary mb-2">Selamat! Kamu telah menyelesaikan semua bab.</h3>
      <p class="text-text-secondary text-sm">Proyek YTCluster — SMK Negeri 5 Malang, XI PPLG 1, 2026</p>
    </div>
  `,
};

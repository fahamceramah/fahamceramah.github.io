/**
 * FahamCeramah - Home Page Controller (Multi-Collection Support)
 */
document.addEventListener('DOMContentLoaded', async () => {
  const videoGrid = document.getElementById('video-grid');
  const searchInput = document.getElementById('search-input');
  const totalVideosEl = document.getElementById('stat-total-videos');
  const totalHoursEl = document.getElementById('stat-total-hours');
  const totalHadithEl = document.getElementById('stat-total-hadith');
  const heroBadgeEl = document.getElementById('hero-badge');
  const heroLocationEl = document.getElementById('hero-location');
  const heroTitleEl = document.getElementById('hero-title');
  const heroSubtitleEl = document.getElementById('hero-subtitle');
  const sectionHeadingEl = document.getElementById('section-heading');
  const aboutIntegrityEl = document.getElementById('about-integrity');
  const footerDisclaimerEl = document.getElementById('footer-disclaimer-text');
  const switcherBtns = document.querySelectorAll('.collection-tab');
  const countFirandaRiyadushEl = document.getElementById('count-firanda-riyadush');
  const countFirandaBaqarahEl = document.getElementById('count-firanda-baqarah');
  const countFirandaEl = document.getElementById('count-firanda');
  const countMazaEl = document.getElementById('count-maza');

  // Load Theme Preference & Dark Mode Toggle
  const darkModeBtn = document.getElementById('btn-dark-mode-toggle');
  const darkModeIcon = document.getElementById('dark-mode-icon');
  const darkModeLabel = document.getElementById('dark-mode-label');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('fahamceramah_theme', theme);
    const isDark = theme === 'dark';
    if (darkModeBtn) darkModeBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    if (darkModeIcon) darkModeIcon.textContent = isDark ? '☀️' : '🌙';
    if (darkModeLabel) darkModeLabel.textContent = isDark ? 'Terang' : 'Gelap';
  }

  const savedTheme = localStorage.getItem('fahamceramah_theme') || 'light';
  applyTheme(savedTheme);

  if (darkModeBtn) {
    darkModeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  const SERIES_CONFIG = {
    'firanda-riyadush': {
      badge: 'Pengajian Syarah Hadis & Akhlak',
      location: 'Bahagian 1 & 2 (Bermula Bab 1) • Bacaan Mendalam > 5 Minit',
      title: 'Kitab Riyadush Shalihin (Imam An-Nawawi)',
      subtitle: 'Ringkasan bertulis mendalam (>5 minit bacaan) kuliah Syarah Kitab Riyadush Shalihin bermula dari Bab 1 (Ikhlas & Niat), Taubat, Sabar, Akhlak Mulia hingga Adab Islam dalam Bahasa Melayu oleh <strong>Ustaz Dr. Firanda Andirja, Lc., M.A.</strong> Diformat khusus untuk memudahkan pembacaan golongan pekak, sukar mendengar, dan rujukan pencinta ilmu.',
      placeholder: 'Cari bab atau topik (contoh: ikhlas, niat, taubat, sabar, jujur, tawakal, ibu bapa, akhlak, adab makan)...',
      heading: 'Senarai Siri Kitab Riyadush Shalihin (Bahagian 1 & 2)',
      dalilLabel: 'Bacaan > 5 Minit • Al-Quran & Hadis',
      about: '<strong>Prinsip Integriti Ilmu:</strong> Aplikasi ini bukanlah penjana fatwa. Segala ringkasan, ayat Al-Quran, hadis sahih, dan huraian syarah diekstrak secara setia daripada penyampaian Ustaz Dr. Firanda Andirja, Lc., M.A. serta kitab syarah Riyadush Shalihin muktabar tanpa sebarang rekaan atau tokok tambah dalil.',
      disclaimer: 'Hak cipta dan pemilikan penuh bagi semua rakaman video kuliah asal serta kandungan ilmu Syarah Kitab Riyadush Shalihin yang diringkaskan di laman ini adalah milik <strong>Ustaz Dr. Firanda Andirja, Lc., M.A.</strong> dan seluruh barisan pasukan penerbitan beliau (<strong>Firanda Andirja Official / Bekal Islam</strong>). FahamCeramah hanya menyediakan ringkasan bertulis dalam Bahasa Melayu, susunan dalil Al-Quran dan hadis, serta carian topik semata-mata untuk memudahkan rujukan dan memberi manfaat bersama kepada semua pencinta ilmu, khususnya golongan pekak dan sukar mendengar. Semoga Allah SWT membalas sebaik-baik ganjaran atas segala usaha dakwah Ustaz Dr. Firanda Andirja dan pasukan beliau.'
    },
    'firanda-baqarah': {
      badge: 'Pengajian Tafsir Al-Quran',
      location: 'Juzuk 1, 2 & 3 • Bacaan Mendalam > 5 Minit',
      title: 'Tafsir Al-Fatihah, Al-Baqarah & Ayat Kursi',
      subtitle: 'Ringkasan bertulis mendalam (>5 minit bacaan) kuliah Tafsir Surah Al-Fatihah, Surah Al-Baqarah (Juzuk 1, 2 & 3) dan Ayat Kursi dalam Bahasa Melayu oleh <strong>Ustaz Dr. Firanda Andirja, Lc., M.A.</strong> Diformat khusus untuk memudahkan pembacaan golongan pekak, sukar mendengar, dan rujukan pencinta ilmu.',
      placeholder: 'Cari ayat atau topik (contoh: Al-Fatihah, Ayat Kursi, puasa, kiblat, riba, Nabi Ibrahim, Bani Israel)...',
      heading: 'Senarai Siri Tafsir Al-Fatihah, Al-Baqarah & Ayat Kursi',
      dalilLabel: 'Bacaan > 5 Minit • Al-Quran & Hadis',
      about: '<strong>Prinsip Integriti Ilmu:</strong> Aplikasi ini bukanlah penjana fatwa. Segala ringkasan, ayat Al-Quran, hadis sahih, dan huraian tafsir diekstrak secara setia daripada penyampaian Ustaz Dr. Firanda Andirja, Lc., M.A. serta kitab tafsir muktabar tanpa sebarang rekaan atau tokok tambah dalil.',
      disclaimer: 'Hak cipta dan pemilikan penuh bagi semua rakaman video kuliah asal serta kandungan ilmu Tafsir Al-Fatihah, Al-Baqarah dan Ayat Kursi yang diringkaskan di laman ini adalah milik <strong>Ustaz Dr. Firanda Andirja, Lc., M.A.</strong> dan seluruh barisan pasukan penerbitan beliau (<strong>Firanda Andirja Official / Bekal Islam</strong>). FahamCeramah hanya menyediakan ringkasan bertulis dalam Bahasa Melayu, susunan dalil Al-Quran dan hadis, serta carian topik semata-mata untuk memudahkan rujukan dan memberi manfaat bersama kepada semua pencinta ilmu, khususnya golongan pekak dan sukar mendengar. Semoga Allah SWT membalas sebaik-baik ganjaran atas segala usaha dakwah Ustaz Dr. Firanda Andirja dan pasukan beliau.'
    },
    firanda: {
      badge: 'Pengajian Tafsir Al-Quran',
      location: 'Juzuk 30 • Bacaan Mendalam > 5 Minit',
      title: 'Tafsir Juz Amma',
      subtitle: 'Ringkasan bertulis mendalam (>5 minit bacaan) kuliah Tafsir Juzuk 30 dalam Bahasa Melayu oleh <strong>Ustaz Dr. Firanda Andirja, Lc., M.A.</strong> Diformat khusus untuk memudahkan pembacaan golongan pekak, sukar mendengar, dan rujukan pencinta ilmu.',
      placeholder: "Cari surah atau topik (contoh: An-Naba, An-Nazi'at, Abasa, Al-Fajr, Al-Qadr, hari kiamat)...",
      heading: 'Senarai Siri Tafsir Juz Amma (Juzuk 30)',
      dalilLabel: 'Bacaan > 5 Minit • Al-Quran & Hadis',
      about: '<strong>Prinsip Integriti Ilmu:</strong> Aplikasi ini bukanlah penjana fatwa. Segala ringkasan, ayat Al-Quran, hadis sahih, dan huraian tafsir diekstrak secara setia daripada penyampaian Ustaz Dr. Firanda Andirja, Lc., M.A. serta kitab tafsir muktabar tanpa sebarang rekaan atau tokok tambah dalil.',
      disclaimer: 'Hak cipta dan pemilikan penuh bagi semua rakaman video kuliah asal serta kandungan ilmu Tafsir Juz Amma yang diringkaskan di laman ini adalah milik <strong>Ustaz Dr. Firanda Andirja, Lc., M.A.</strong> dan seluruh barisan pasukan penerbitan beliau (<strong>Firanda Andirja Official / Bekal Islam</strong>). FahamCeramah hanya menyediakan ringkasan bertulis dalam Bahasa Melayu, susunan dalil Al-Quran dan hadis, serta carian topik semata-mata untuk memudahkan rujukan dan memberi manfaat bersama kepada semua pencinta ilmu, khususnya golongan pekak dan sukar mendengar. Semoga Allah SWT membalas sebaik-baik ganjaran atas segala usaha dakwah Ustaz Dr. Firanda Andirja dan pasukan beliau.'
    },
    maza: {
      badge: 'Pengajian Kitab',
      location: 'Masjid Alwi, Kangar, Perlis',
      title: 'Syarah Bulughul Maram',
      subtitle: 'Ringkasan bertulis komprehensif kuliah hadis ahkam oleh <strong>SS Dato\' Dr. Mohd Asri Zainul Abidin (Dr. MAZA)</strong>. Diformat khusus untuk memudahkan pembacaan golongan pekak, sukar mendengar, dan rujukan pencinta ilmu.',
      placeholder: 'Cari topik (contoh: air dua kolah, anjing, air laut, bangkai, emas)...',
      heading: 'Senarai Siri Pengajian (Kitab Thaharah & Solat)',
      dalilLabel: 'Hadis & Al-Quran Disemak',
      about: '<strong>Prinsip Integriti Ilmu:</strong> Aplikasi ini bukanlah penjana fatwa. Segala ringkasan, matan hadis, dan huraian fiqh diekstrak secara setia daripada penyampaian SS Dr. MAZA dan kitab himpunan hadis hukum Al-Hafiz Ibn Hajar Al-Asqalani tanpa sebarang rekaan atau tokok tambah dalil.',
      disclaimer: 'Semua rakaman video kuliah asal yang diringkaskan di laman ini adalah hasil usaha gigih dan komitmen berterusan pihak <strong>PROmediaTAJDID</strong>, <strong>Pejabat Mufti Negeri Perlis</strong>, dan seluruh barisan pasukan penerbitan yang bertungkus-lumus merakam serta menyiarkan kuliah pengajian ini secara istiqamah. FahamCeramah hanya menyediakan ringkasan bertulis, susunan dalil hadis, dan carian topik semata-mata untuk memudahkan rujukan serta memberi manfaat bersama kepada semua pencinta ilmu, khususnya golongan yang memerlukan bahan bacaan boleh akses (seperti rakan-rakan pekak dan sukar mendengar). Semoga Allah SWT membalas sebaik-baik ganjaran atas segala usaha pihak penerbit asal.'
    }
  };

  // Determine initial active series from URL query param (?series=firanda-riyadush|firanda-baqarah|firanda|maza)
  const urlParams = new URLSearchParams(window.location.search);
  let activeSeries = urlParams.get('series') || 'firanda-riyadush';
  if (!SERIES_CONFIG[activeSeries]) activeSeries = 'firanda-riyadush';

  let allVideos = [];

  function isFirandaRiyadushVideo(v) {
    return (v.series_name || '') === 'Kitab Riyadush Shalihin';
  }

  function isFirandaBaqarahVideo(v) {
    return (v.series_name || '') === 'Tafsir Al-Fatihah & Al-Baqarah';
  }

  function isFirandaJuzAmmaVideo(v) {
    return (v.series_name || '') === 'Tafsir Juz Amma';
  }

  function isFirandaVideo(v) {
    return isFirandaRiyadushVideo(v) || isFirandaBaqarahVideo(v) || isFirandaJuzAmmaVideo(v) ||
           (v.speaker || '').toLowerCase().includes('firanda');
  }

  function getFilteredBySeries() {
    if (activeSeries === 'firanda-riyadush') return allVideos.filter(isFirandaRiyadushVideo);
    if (activeSeries === 'firanda-baqarah') return allVideos.filter(isFirandaBaqarahVideo);
    if (activeSeries === 'firanda') return allVideos.filter(isFirandaJuzAmmaVideo);
    if (activeSeries === 'maza') return allVideos.filter(v => !isFirandaVideo(v));
    return allVideos;
  }

  function applySeriesUI() {
    const cfg = SERIES_CONFIG[activeSeries];
    if (heroBadgeEl) heroBadgeEl.textContent = cfg.badge;
    if (heroLocationEl) heroLocationEl.textContent = cfg.location;
    if (heroTitleEl) heroTitleEl.textContent = cfg.title;
    if (heroSubtitleEl) heroSubtitleEl.innerHTML = cfg.subtitle;
    if (sectionHeadingEl) sectionHeadingEl.textContent = cfg.heading;
    if (aboutIntegrityEl) aboutIntegrityEl.innerHTML = cfg.about;
    if (footerDisclaimerEl) footerDisclaimerEl.innerHTML = cfg.disclaimer;
    if (searchInput) searchInput.placeholder = cfg.placeholder;

    switcherBtns.forEach(btn => {
      const isActive = btn.dataset.series === activeSeries;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    const scoped = getFilteredBySeries();
    const totalHours = (scoped.reduce((acc, v) => acc + (v.duration_sec || 0), 0) / 3600).toFixed(1);
    if (totalVideosEl) totalVideosEl.textContent = `${scoped.length} Kuliah`;
    if (totalHoursEl) totalHoursEl.textContent = `~${totalHours} Jam`;
    if (totalHadithEl) totalHadithEl.textContent = cfg.dalilLabel;

    if (searchInput && searchInput.value.trim()) {
      handleSearch(searchInput.value.trim());
    } else {
      renderVideos(scoped);
    }
  }

  function renderVideos(videos) {
    if (!videos || videos.length === 0) {
      videoGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 48px; color: var(--text-muted);">
          <p>Tiada ceramah dijumpai.</p>
        </div>
      `;
      return;
    }

    videoGrid.innerHTML = videos.map(v => {
      const durationMin = Math.round((v.duration_sec || 0) / 60);
      const excerpt = v.summary_short ? v.summary_short.slice(0, 165) + '...' : `Ringkasan komprehensif kuliah ${v.series_name}.`;
      const isFiranda = isFirandaVideo(v);
      const readBadge = v.reading_time_min
        ? `<span class="reading-time-tag">📖 ~${v.reading_time_min} min bacaan</span>`
        : '';
      const seriesTag = activeSeries === 'all'
        ? `${v.series_name} • Siri ${v.series_no}`
        : `Siri ${v.series_no}`;

      return `
        <a href="ceramah.html?id=${encodeURIComponent(v.video_id)}" class="ceramah-card" aria-label="Buka ringkasan siri ${v.series_no}: ${v.short_title}">
          <div class="card-badge-row">
            <span class="siri-badge">${seriesTag}</span>
            <span class="duration-tag">${durationMin} minit</span>
          </div>
          ${isFiranda && readBadge ? `<div style="margin-bottom: var(--space-xs);">${readBadge}</div>` : ''}
          <h3 class="card-title">${v.short_title}</h3>
          <p class="card-excerpt">${excerpt}</p>
          <div class="card-footer">
            <span>${v.book_section}</span>
            <span class="card-action-btn">Baca Ringkasan →</span>
          </div>
        </a>
      `;
    }).join('');
  }

  async function handleSearch(q) {
    const scoped = getFilteredBySeries();
    if (!q) {
      renderVideos(scoped);
      return;
    }
    if (q.length >= 2) {
      const ql = q.toLowerCase();
      const res = await API.searchVideos(q);
      const matchedIds = new Set((res.results || []).map(r => r.video_id));
      const filtered = scoped.filter(v =>
        matchedIds.has(v.video_id) ||
        (v.title || '').toLowerCase().includes(ql) ||
        (v.short_title || '').toLowerCase().includes(ql) ||
        (v.book_section || '').toLowerCase().includes(ql)
      );
      renderVideos(filtered);
    }
  }

  // Collection Switcher Events
  switcherBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      activeSeries = btn.dataset.series;
      const newUrl = new URL(window.location);
      newUrl.searchParams.set('series', activeSeries);
      window.history.replaceState({}, '', newUrl);
      applySeriesUI();
    });
  });

  // Search Interaction (Debounced)
  let searchTimer;
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      clearTimeout(searchTimer);
      const q = e.target.value.trim();
      searchTimer = setTimeout(() => handleSearch(q), 200);
    });
  }

  // Load Videos
  videoGrid.innerHTML = `
    <div style="grid-column: 1/-1; text-align: center; padding: 48px; color: var(--text-muted);">
      <p>Sedang memuatkan senarai ceramah...</p>
    </div>
  `;

  const data = await API.getVideos();
  allVideos = data.videos || [];
  if (countFirandaRiyadushEl) countFirandaRiyadushEl.textContent = allVideos.filter(isFirandaRiyadushVideo).length;
  if (countFirandaBaqarahEl) countFirandaBaqarahEl.textContent = allVideos.filter(isFirandaBaqarahVideo).length;
  if (countFirandaEl) countFirandaEl.textContent = allVideos.filter(isFirandaJuzAmmaVideo).length;
  if (countMazaEl) countMazaEl.textContent = allVideos.filter(v => !isFirandaVideo(v)).length;
  applySeriesUI();
});

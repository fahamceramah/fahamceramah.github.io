/**
 * FahamCeramah - Dedicated Ceramah Reading Page Controller (Universal GitHub Pages & Local)
 */
document.addEventListener('DOMContentLoaded', async () => {
  // Wire static header/bottom buttons (CSP-safe, no inline onclick)
  const printTopBtn = document.getElementById('btn-print-top');
  if (printTopBtn) {
    printTopBtn.addEventListener('click', () => window.print());
  }
  const scrollTopBtn = document.getElementById('btn-scroll-top');
  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  const urlParams = new URLSearchParams(window.location.search);
  const videoId = urlParams.get('id') || 'sg2LSuC8ATQ'; // Default to Siri 1 if none provided

  const ceramahContent = document.getElementById('ceramah-content');
  const loadingState = document.getElementById('loading-state');
  const errorState = document.getElementById('error-state');

  // Fetch Video Detail
  const res = await API.getVideoDetail(videoId);
  if (res.status === 'error' || !res.video) {
    if (loadingState) loadingState.style.display = 'none';
    if (errorState) errorState.style.display = 'block';
    return;
  }

  const v = res.video;
  document.title = `${v.short_title} (Siri ${v.series_no}) — FahamCeramah`;
  updateArticleSeoMetadata(v);

  // Render Full Content
  renderCeramahPage(v);

  if (loadingState) loadingState.style.display = 'none';
  if (ceramahContent) ceramahContent.style.display = 'block';

  // Setup Bottom Actions
  setupBottomActions(v);

  // Load Related Sequential Lectures (same collection, non-blocking)
  renderRelatedLectures(v);
});

function updateArticleSeoMetadata(v) {
  const canonicalUrl = `https://fahamceramah.github.io/ceramah.html?id=${encodeURIComponent(v.video_id)}`;
  const desc = (v.summary && v.summary.short)
    ? v.summary.short.slice(0, 160).replace(/\s+/g, ' ').trim()
    : `Ringkasan bertulis ${v.title} oleh ${v.speaker}.`;

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', desc);
  const canLink = document.getElementById('canonical-link');
  if (canLink) canLink.setAttribute('href', canonicalUrl);
  const ogTitle = document.getElementById('og-title');
  if (ogTitle) ogTitle.setAttribute('content', `${v.short_title} — FahamCeramah`);
  const ogDesc = document.getElementById('og-desc');
  if (ogDesc) ogDesc.setAttribute('content', desc);

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: v.title,
    description: desc,
    inLanguage: 'ms',
    author: { '@type': 'Person', name: v.speaker },
    publisher: { '@type': 'Organization', name: 'FahamCeramah' },
    mainEntityOfPage: canonicalUrl,
    isPartOf: { '@type': 'CreativeWorkSeries', name: v.series_name }
  };
  let scriptEl = document.getElementById('article-jsonld');
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'article-jsonld';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(ld);
}

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeExternalUrl(url) {
  const raw = String(url || '').trim();
  if (/^https?:\/\//i.test(raw)) return raw;
  return '#';
}

function safeYoutubeId(id) {
  const clean = String(id || '').trim();
  return /^[A-Za-z0-9_-]{6,32}$/.test(clean) ? clean : '';
}

async function renderRelatedLectures(v) {
  const container = document.getElementById('ceramah-content');
  if (!container || !window.API || !window.FahamCollections) return;
  try {
    const res = await API.getVideos();
    const all = res.videos || [];
    const col = window.FahamCollections.getCollectionForVideo(v);
    const sameSeries = window.FahamCollections.getVideosForCollection(all, col.id);
    const idx = sameSeries.findIndex((item) => item.video_id === v.video_id);
    if (idx === -1) return;

    const prev = idx > 0 ? sameSeries[idx - 1] : null;
    const next = idx < sameSeries.length - 1 ? sameSeries[idx + 1] : null;
    if (!prev && !next) return;

    const section = document.createElement('section');
    section.className = 'related-lectures-box no-print';
    section.setAttribute('aria-label', 'Navigasi Siri Kuliah Berkaitan');
    section.innerHTML = `
      <div class="related-header-row">
        <h2 class="related-heading">Kuliah Berkaitan dalam ${escapeHtml(col.shortLabel)}</h2>
        <a href="dalil.html" class="card-action-btn" style="text-decoration: none;">Terokai Indeks Dalil →</a>
      </div>
      <div class="related-nav-grid">
        ${prev ? `
          <a href="ceramah.html?id=${encodeURIComponent(prev.video_id)}" class="related-nav-card">
            <span class="related-dir-label">← Siri Sebelumnya (Siri ${escapeHtml(prev.series_no)})</span>
            <span class="related-card-title">${escapeHtml(prev.short_title)}</span>
          </a>
        ` : '<div></div>'}
        ${next ? `
          <a href="ceramah.html?id=${encodeURIComponent(next.video_id)}" class="related-nav-card related-nav-next">
            <span class="related-dir-label">Siri Seterusnya (Siri ${escapeHtml(next.series_no)}) →</span>
            <span class="related-card-title">${escapeHtml(next.short_title)}</span>
          </a>
        ` : ''}
      </div>
    `;
    container.appendChild(section);
  } catch (e) {}
}

function getCollectionMeta(v) {
  if (window.FahamCollections) {
    return window.FahamCollections.getCollectionForVideo(v);
  }
  return null;
}

function isFirandaVideo(v) {
  const col = getCollectionMeta(v);
  if (col) return col.id !== 'maza';
  return (v.series_name || '').toLowerCase().includes('tafsir') ||
         (v.speaker || '').toLowerCase().includes('firanda');
}

function getDisclaimerHtml(v) {
  const col = getCollectionMeta(v);
  if (col && col.disclaimerHtml) return col.disclaimerHtml;
  return `Semua rakaman video kuliah asal yang diringkaskan di laman ini adalah milik penuh penceramah dan pasukan penerbitan asal. FahamCeramah hanya menyediakan ringkasan bertulis dalam Bahasa Melayu, susunan dalil Al-Quran dan hadis, serta carian topik semata-mata untuk tujuan pendidikan dan memudahkan rujukan.`;
}

function getDisclaimerMarkdown(v) {
  const col = getCollectionMeta(v);
  if (col && col.disclaimerMd) return col.disclaimerMd;
  return `Semua rakaman video kuliah asal yang diringkaskan di sini adalah milik penuh penceramah dan pasukan penerbitan asal. FahamCeramah hanya menyediakan ringkasan bertulis semata-mata untuk memudahkan capaian ilmu dan rujukan pendidikan.`;
}

/**
 * Formats paragraphs into semantic HTML without altering any religious text.
 * Detects numbered section headings (e.g., "1. Pendahuluan...") and standalone Arabic paragraphs.
 * Returns { html, headings } when collectHeadings is true.
 */
function formatProseParagraphs(text, collectHeadings) {
  if (!text) return collectHeadings ? { html: '', headings: [] } : '';
  const headings = [];
  let headingCounter = 0;

  const html = text
    .split(/\n\n+/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      // Standalone Arabic-only paragraph (contains Arabic letters, no Latin letters)
      const hasArabic = /[\u0600-\u06FF]/.test(block);
      const hasLatin = /[A-Za-z]/.test(block);
      if (hasArabic && !hasLatin) {
        return `<div class="arabic-text" dir="rtl" lang="ar">${escapeHtml(block)}</div>`;
      }

      // Short numbered section heading line (no linebreaks, does not end with a full stop)
      if (/^\d+\.\s+\S/.test(block) && !block.includes('\n') && block.length <= 160 && !block.endsWith('.')) {
        headingCounter += 1;
        const id = `sec-${headingCounter}`;
        if (collectHeadings) {
          headings.push({ id, text: block });
          return `
            <div class="prose-heading-wrap">
              <h3 id="${id}" class="prose-section-heading" tabindex="-1">${escapeHtml(block)}</h3>
              <div class="prose-heading-actions no-print">
                <button type="button" class="section-action-btn" data-sec-bookmark="${id}" aria-pressed="false" aria-label="Tanda buku bahagian ini" title="Simpan penanda buku bahagian ini">☆</button>
                <button type="button" class="section-action-btn" data-sec-share="${id}" aria-label="Salin pautan bahagian ini" title="Salin pautan bahagian ini">#</button>
              </div>
            </div>
          `;
        }
        return `<h3 class="prose-section-heading">${escapeHtml(block)}</h3>`;
      }

      return `<p>${escapeHtml(block)}</p>`;
    })
    .join('');

  return collectHeadings ? { html, headings } : html;
}

function buildTocHtml(headings) {
  if (!headings || headings.length < 3) return '';
  const openAttr = window.innerWidth >= 960 ? ' open' : '';
  const items = headings.map((h) => `
    <li>
      <a href="#${escapeHtml(h.id)}" class="toc-link" data-toc-target="${escapeHtml(h.id)}">${escapeHtml(h.text)}</a>
    </li>
  `).join('');

  return `
    <details class="article-toc" id="article-toc"${openAttr}>
      <summary class="toc-summary">
        <span>📑 Isi Kandungan (${headings.length} Bahagian)</span>
        <span class="toc-chevron" aria-hidden="true">▾</span>
      </summary>
      <nav aria-label="Isi Kandungan Artikel">
        <ol class="toc-list">
          ${items}
        </ol>
      </nav>
    </details>
  `;
}

function renderCeramahPage(v) {
  const container = document.getElementById('ceramah-content');
  const durationMin = Math.round((v.duration_sec || 0) / 60);
  const col = getCollectionMeta(v);
  const isFiranda = isFirandaVideo(v);
  const seriesParam = col ? col.id : 'maza';
  const backUrl = `index.html?series=${encodeURIComponent(seriesParam)}`;

  // Update footer disclaimer & back links dynamically from single source of truth
  const footerDisclaimerEl = document.getElementById('footer-disclaimer-text');
  if (footerDisclaimerEl) {
    footerDisclaimerEl.innerHTML = getDisclaimerHtml(v);
  }
  const footerBackLink = document.getElementById('footer-back-link');
  if (footerBackLink) {
    footerBackLink.href = backUrl;
    if (col) footerBackLink.textContent = `← Kembali ke ${col.shortLabel}`;
  }

  // Estimate reading time if not explicitly saved
  const wordCount = v.word_count || ((v.summary.short || '') + ' ' + (v.summary.detailed || '')).split(/\s+/).filter(Boolean).length;
  const readingMin = v.reading_time_min || Math.max(2, Math.ceil(wordCount / 200));

  const isLongRead = isFiranda || readingMin >= 6;

  const safeYtUrl = escapeHtml(safeExternalUrl(v.youtube_url));
  const safeEmbedId = safeYoutubeId(v.youtube_id || v.video_id);

  const sourceLine = isFiranda
    ? `Kuliah asal ${escapeHtml(v.series_name)} oleh <strong>${escapeHtml(v.speaker)}</strong>. Sumber YouTube: <a href="${safeYtUrl}" target="_blank" rel="noopener noreferrer">Tonton di YouTube ↗</a>`
    : `Kuliah asal dirakam di ${escapeHtml(col && col.location ? col.location : 'Masjid Alwi, Kangar, Perlis')}. Sumber YouTube: <a href="${safeYtUrl}" target="_blank" rel="noopener noreferrer">Tonton di YouTube ↗</a>`;

  const detailedHeading = col
    ? (isLongRead ? `${col.detailedHeadingPrefix} (~${readingMin} Minit Bacaan)` : col.detailedHeadingPrefix)
    : `Huraian Terperinci`;

  const shortHeading = col ? col.shortHeading : `Ringkasan Eksekutif`;

  const references = v.religious_references || [];
  const topics = v.topics || [];
  const terminology = v.terminology || [];
  const FI = window.FahamIntegrity;
  const meta = FI ? FI.normalizeLectureMetadata(v, col) : null;
  const integrityCardHtml = (FI && meta) ? FI.renderSourceAttributionCard(meta) : '';
  const originEditorial = FI ? FI.renderOriginTag('editorial_summary') : '';
  const originScholar = FI ? FI.renderOriginTag('scholar_explanation') : '';
  const originEditorialNote = FI ? FI.renderOriginTag('editorial_note') : '';

  const detailedFormatted = formatProseParagraphs(v.summary.detailed, true);
  const tocHtml = buildTocHtml(detailedFormatted.headings);

  function renderQuranCard(qRef) {
    const surahMeta = (qRef.surah_name && qRef.surah_number != null && qRef.ayah_number != null)
      ? `<p class="ref-meta-line"><strong>Surah:</strong> ${escapeHtml(qRef.surah_name)} (Surah ke-${escapeHtml(qRef.surah_number)}, Ayat ${escapeHtml(qRef.ayah_number)}) | <strong>Sumber:</strong> ${escapeHtml(qRef.source_attribution)}</p>`
      : `<p class="ref-meta-line"><strong>Sumber:</strong> ${escapeHtml(qRef.source_attribution)}</p>`;

    return `
      <article class="reference-card ref-type-quran">
        <div class="ref-header">
          <div class="ref-title-group">
            ${FI ? FI.renderOriginTag('quran_evidence') : '<span class="ref-type-badge">Al-Quran</span>'}
            <h3 class="ref-title">${escapeHtml(qRef.reference)}</h3>
          </div>
          ${qRef.lecture_timestamp ? `<button type="button" class="timestamp-badge" data-seek-ts="${escapeHtml(qRef.lecture_timestamp)}" aria-label="Lompat ke minit ${escapeHtml(qRef.lecture_timestamp)}">⏱ ${escapeHtml(qRef.lecture_timestamp)}</button>` : ''}
        </div>
        ${surahMeta}
        ${qRef.text_ar ? `<div class="arabic-text" dir="rtl" lang="ar" aria-label="Teks Arab Ayat Al-Quran">${escapeHtml(qRef.text_ar)}</div>` : ''}
        ${qRef.text_ms ? `<div class="dalil-translation" dir="ltr" lang="ms"><strong>Terjemahan:</strong> "${escapeHtml(qRef.text_ms)}"</div>` : ''}
      </article>
    `;
  }

  function renderHadithCard(hRef) {
    const attributionParts = [];
    if (hRef.narrator) attributionParts.push(`<strong>Perawi:</strong> ${escapeHtml(hRef.narrator)}`);
    if (hRef.source_book) attributionParts.push(`<strong>Kitab / Sumber:</strong> ${escapeHtml(hRef.source_book)}`);
    if (hRef.kitab) attributionParts.push(`<strong>Kitab:</strong> ${escapeHtml(hRef.kitab)}`);
    if (hRef.bab) attributionParts.push(`<strong>Bab:</strong> ${escapeHtml(hRef.bab)}`);
    if (hRef.hadith_number) attributionParts.push(`<strong>No. Hadis:</strong> ${escapeHtml(hRef.hadith_number)}`);
    if (hRef.edition) attributionParts.push(`<strong>Edisi:</strong> ${escapeHtml(hRef.edition)}`);

    const authHtml = hRef.grade
      ? `<div class="ref-auth-row"><strong>Darjat / Penilaian:</strong> <span class="ref-grade">${escapeHtml(hRef.grade)}</span>${hRef.grading_source ? ` <span class="ref-grading-source">(${escapeHtml(hRef.grading_source)})</span>` : ''}</div>`
      : `<div class="ref-auth-row ref-auth-unverified"><strong>Darjat / Penilaian:</strong> <span>Tidak dinyatakan dalam data — perlu semakan rujukan asal</span></div>`;

    return `
      <article class="reference-card ref-type-hadith">
        <div class="ref-header">
          <div class="ref-title-group">
            ${FI ? FI.renderOriginTag('hadith_evidence') : '<span class="ref-type-badge">Hadis</span>'}
            <h3 class="ref-title">${escapeHtml(hRef.reference)}</h3>
          </div>
          ${hRef.lecture_timestamp ? `<button type="button" class="timestamp-badge" data-seek-ts="${escapeHtml(hRef.lecture_timestamp)}" aria-label="Lompat ke minit ${escapeHtml(hRef.lecture_timestamp)}">⏱ ${escapeHtml(hRef.lecture_timestamp)}</button>` : ''}
        </div>

        ${attributionParts.length > 0 ? `<p class="ref-meta-line">${attributionParts.join(' | ')}</p>` : ''}
        ${authHtml}
        ${hRef.text_ar ? `<div class="arabic-text" dir="rtl" lang="ar" aria-label="Teks Arab Hadis">${escapeHtml(hRef.text_ar)}</div>` : ''}
        ${hRef.text_ms ? `<div class="dalil-translation" dir="ltr" lang="ms"><strong>Terjemahan:</strong> "${escapeHtml(hRef.text_ms)}"</div>` : ''}
      </article>
    `;
  }

  const quranCardsHtml = meta && meta.references.quran.length > 0
    ? `<section class="dalil-group" aria-labelledby="heading-dalil-quran">
         <h3 id="heading-dalil-quran" class="dalil-group-heading">📖 Dalil Al-Quran (${meta.references.quran.length})</h3>
         ${meta.references.quran.map(renderQuranCard).join('')}
       </section>`
    : '';

  const hadithCardsHtml = meta && meta.references.hadith.length > 0
    ? `<section class="dalil-group" aria-labelledby="heading-dalil-hadith">
         <h3 id="heading-dalil-hadith" class="dalil-group-heading">📜 Dalil Hadis (${meta.references.hadith.length})</h3>
         ${meta.references.hadith.map(renderHadithCard).join('')}
       </section>`
    : '';

  const editorialNotesHtml = meta && meta.editorial_notes.length > 0
    ? `<aside class="editorial-notes-panel" aria-label="Nota Editorial">
         <div class="section-origin-row">${originEditorialNote}</div>
         <ul>${meta.editorial_notes.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}</ul>
       </aside>`
    : '';

  container.innerHTML = `
    <!-- Header & Metadata -->
    <header class="ceramah-header-meta">
      <nav class="ceramah-breadcrumb" aria-label="Breadcrumb">
        <a href="index.html">Utama</a>
        <span aria-hidden="true">›</span>
        <a href="${escapeHtml(backUrl)}">${escapeHtml(v.series_name)}</a>
        <span aria-hidden="true">›</span>
        <span aria-current="page">Siri ${escapeHtml(v.series_no)}</span>
      </nav>

      <div class="meta-tags-row">
        <span class="siri-badge">Siri ${escapeHtml(v.series_no)}</span>
        <span class="meta-badge">${escapeHtml(v.book_section)}</span>
        <span class="meta-badge">Durasi: ~${durationMin} minit</span>
        <span class="reading-time-tag">📖 Anggaran Bacaan: ~${readingMin} minit (${wordCount.toLocaleString()} patah perkataan)</span>
        <span class="meta-badge">Penceramah: ${escapeHtml(v.speaker)}</span>
      </div>

      <h1 id="ceramah-title">${escapeHtml(v.title)}</h1>
      <p style="color: var(--text-muted); font-size: var(--font-sm); margin-bottom: 0;">
        ${sourceLine}
      </p>
    </header>

    ${integrityCardHtml}

    <!-- Compact Reading Toolbar -->
    <div class="reading-toolbar no-print" role="toolbar" aria-label="Kawalan Pembacaan">
      <div class="toolbar-group" role="group" aria-label="Kawalan saiz teks">
        <button type="button" class="tb-btn" id="tb-font-dec" aria-label="Kecilkan saiz teks" title="Kecilkan saiz teks">A−</button>
        <button type="button" class="tb-btn" id="tb-font-inc" aria-label="Besarkan saiz teks" title="Besarkan saiz teks">A+</button>
        <button type="button" class="tb-btn" id="tb-font-reset" aria-label="Tetapkan semula tipografi" title="Tetapkan semula saiz dan jarak baris">Reset</button>
      </div>

      <div class="toolbar-group" role="group" aria-label="Pilihan tema bacaan">
        <button type="button" class="tb-btn" data-tb-theme="light" aria-pressed="false" title="Mod Terang">☀️ <span class="tb-label">Terang</span></button>
        <button type="button" class="tb-btn" data-tb-theme="sepia" aria-pressed="false" title="Mod Sepia">📜 <span class="tb-label">Sepia</span></button>
        <button type="button" class="tb-btn" data-tb-theme="dark" aria-pressed="false" title="Mod Gelap">🌙 <span class="tb-label">Gelap</span></button>
      </div>

      <div class="toolbar-group" role="group" aria-label="Tindakan artikel">
        <button type="button" class="tb-btn" id="tb-bookmark-lecture" aria-pressed="false" aria-label="Simpan penanda buku kuliah ini">☆ <span id="tb-bookmark-label">Simpan</span></button>
        <button type="button" class="tb-btn" id="tb-share-article" aria-label="Kongsi atau salin pautan artikel">↗ <span id="tb-share-label">Kongsi</span></button>
        <button type="button" class="tb-btn" id="tb-copy-link" aria-label="Salin pautan artikel">🔗 <span id="tb-copy-label">Salin Pautan</span></button>
        <button type="button" class="tb-btn" id="tb-print" aria-label="Cetak atau simpan PDF">🖨️ <span class="tb-label">Cetak</span></button>
      </div>
    </div>

    <!-- Collapsible Video Player -->
    <section class="video-collapsible-bar" aria-label="Pemain Video Kuliah">
      <button type="button" class="video-toggle-btn" id="video-toggle-btn" aria-expanded="false" aria-controls="video-player-container">
        <span>▶ Tunjuk / Sembunyikan Rakaman Video YouTube</span>
        <span id="video-toggle-icon" aria-hidden="true">▼</span>
      </button>
      <div class="video-frame-container" id="video-player-container">
        <iframe
          id="yt-iframe"
          src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(safeEmbedId)}?enablejsapi=1${v.segment_start_sec ? `&start=${Math.floor(v.segment_start_sec)}` : ''}"
          title="Rakaman Video Kuliah ${escapeHtml(v.short_title)}"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen>
        </iframe>
      </div>
    </section>

    <!-- Scrollable Tab Bar -->
    <div class="tab-nav-wrapper" id="ceramah-tablist" role="tablist" aria-label="Bahagian Kandungan Kuliah">
      <button type="button" class="tab-btn active" id="btn-tab-pantas" role="tab" aria-selected="true" aria-controls="tab-pantas" data-tab="tab-pantas">Ringkasan Pantas</button>
      <button type="button" class="tab-btn" id="btn-tab-penuh" role="tab" aria-selected="false" aria-controls="tab-penuh" data-tab="tab-penuh">${isLongRead ? `Bacaan Penuh (~${readingMin} Min)` : 'Ringkasan Penuh'}</button>
      <button type="button" class="tab-btn" id="btn-tab-topik" role="tab" aria-selected="false" aria-controls="tab-topik" data-tab="tab-topik">Topik &amp; Cap Masa (${topics.length})</button>
      <button type="button" class="tab-btn" id="btn-tab-dalil" role="tab" aria-selected="false" aria-controls="tab-dalil" data-tab="tab-dalil">Dalil &amp; Hadis (${references.length})</button>
      <button type="button" class="tab-btn" id="btn-tab-glosari" role="tab" aria-selected="false" aria-controls="tab-glosari" data-tab="tab-glosari">Glosari Istilah (${terminology.length})</button>
    </div>

    <!-- TAB 1: Ringkasan Pantas -->
    <div id="tab-pantas" class="tab-pane active" role="tabpanel" aria-labelledby="btn-tab-pantas">
      <div class="content-box">
        <div class="reading-prose">
          <div class="section-origin-row">${originEditorial}</div>
          <h2>${escapeHtml(shortHeading)}</h2>
          <div class="prose-body">
            ${formatProseParagraphs(v.summary.short, false)}
          </div>

          <h3 class="takeaways-heading">
            Pengajaran &amp; Amalan Utama
          </h3>
          <ul class="takeaway-list">
            ${(v.summary.key_takeaways || []).map(t => `<li class="takeaway-item">${escapeHtml(t)}</li>`).join('')}
          </ul>
        </div>
      </div>
    </div>

    <!-- TAB 2: Ringkasan Penuh -->
    <div id="tab-penuh" class="tab-pane" role="tabpanel" aria-labelledby="btn-tab-penuh">
      <div class="content-box">
        <div class="reading-prose">
          <div class="section-origin-row">${originScholar}</div>
          <h2>${escapeHtml(detailedHeading)}</h2>
          ${tocHtml}
          <div class="prose-body prose-detailed">
            ${detailedFormatted.html}
          </div>
          ${editorialNotesHtml}
        </div>
      </div>
    </div>

    <!-- TAB 3: Topik & Cap Masa -->
    <div id="tab-topik" class="tab-pane" role="tabpanel" aria-labelledby="btn-tab-topik">
      <div class="content-box">
        <h2>Navigasi Mengikut Topik &amp; Cap Masa</h2>
        <p style="color: var(--text-muted); font-size: var(--font-sm); margin-bottom: var(--space-md);">
          Klik mana-mana cap masa untuk melompat terus ke bahagian perbincangan dalam pemain video.
        </p>

        <div class="topic-timeline">
          ${topics.map(t => `
            <article class="topic-card">
              <div class="topic-header">
                <button type="button" class="timestamp-badge" data-seek-ts="${escapeHtml(t.timestamp)}" data-seek-sec="${Number.isFinite(Number(t.start_time)) ? Math.floor(Number(t.start_time)) : ''}" aria-label="Lompat ke minit ${escapeHtml(t.timestamp)}">
                  ⏱ ${escapeHtml(t.timestamp)}
                </button>
                <h3 style="font-size: var(--font-md); margin-bottom: 0;">${escapeHtml(t.title)}</h3>
              </div>
              <p style="color: var(--text-muted); font-size: var(--font-sm); margin-top: 4px; margin-bottom: 0;">${escapeHtml(t.summary)}</p>
              ${t.key_points && t.key_points.length > 0 ? `
                <ul style="padding-left: 20px; font-size: var(--font-xs); color: var(--text-soft); margin-top: 6px;">
                  ${t.key_points.map(kp => `<li>${escapeHtml(kp)}</li>`).join('')}
                </ul>
              ` : ''}
            </article>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- TAB 4: Dalil & Rujukan Agama -->
    <div id="tab-dalil" class="tab-pane" role="tabpanel" aria-labelledby="btn-tab-dalil">
      <div class="content-box">
        <div class="reading-prose">
          <h2>Dalil Al-Quran &amp; Hadis</h2>
          <p style="color: var(--text-muted); font-size: var(--font-sm); margin-bottom: var(--space-lg);">
            Rujukan ayat Al-Quran dan matan hadis dipisahkan secara jelas antara atribusi sumber dengan penilaian darjat hadis sebagaimana disebut dalam kuliah.
          </p>

          ${quranCardsHtml}
          ${hadithCardsHtml}
          ${(!quranCardsHtml && !hadithCardsHtml) ? '<p style="color: var(--text-muted);">Tiada dalil berstruktur direkodkan bagi kuliah ini.</p>' : ''}
        </div>
      </div>
    </div>

    <!-- TAB 5: Glosari Istilah -->
    <div id="tab-glosari" class="tab-pane" role="tabpanel" aria-labelledby="btn-tab-glosari">
      <div class="content-box">
        <div class="section-origin-row">${originEditorial}</div>
        <h2>Glosari Istilah Agama &amp; Dialek</h2>
        <div class="glosari-grid">
          ${terminology.map(term => `
            <div class="term-card">
              <span class="term-badge">${escapeHtml(term.category)}</span>
              <h3 style="font-size: var(--font-md); margin-bottom: 4px;">${escapeHtml(term.term)}</h3>
              <p style="color: var(--text-muted); font-size: var(--font-sm); margin-bottom: 0;">${escapeHtml(term.explanation)}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  // Delegated click handler for timestamp seek buttons (CSP-safe, no inline onclick)
  container.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-seek-ts]');
    if (!btn) return;
    const ts = btn.dataset.seekTs || '';
    const secAttr = btn.dataset.seekSec;
    const sec = secAttr !== undefined && secAttr !== '' ? Number(secAttr) : undefined;
    window.seekVideo(ts, sec);
  });

  // Setup Tabs & WAI-ARIA Roving Keyboard Navigation
  const tabBtns = container.querySelectorAll('.tab-btn');
  const tabPanes = container.querySelectorAll('.tab-pane');

  function activateTab(btn, skipRecord) {
    tabBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    tabPanes.forEach(p => p.classList.remove('active'));

    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    const target = document.getElementById(btn.dataset.tab);
    if (target) target.classList.add('active');

    if (!skipRecord && window.FahamLearning) {
      window.FahamLearning.updateProgress(v.video_id, { last_tab: btn.dataset.tab });
    }
  }

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => activateTab(btn));
  });

  if (window.FahamPrefs) {
    window.FahamPrefs.setupRovingTabs(document.getElementById('ceramah-tablist'), activateTab);
  }

  // Setup Reading Toolbar (including Bookmark & Share)
  setupReadingToolbar(v, col);

  // Setup Table of Contents interaction, active section highlight & section bookmarks/shares
  setupTocHighlight(detailedFormatted.headings, v, col);

  // Setup Personal Learning (Reading History, Progress Bar & Deep-Link Restore)
  setupPersonalLearning(v, col, activateTab, tabBtns);

  // Setup Video Player Collapsible
  const videoToggleBtn = document.getElementById('video-toggle-btn');
  const videoPlayerContainer = document.getElementById('video-player-container');
  const videoToggleIcon = document.getElementById('video-toggle-icon');

  if (videoToggleBtn && videoPlayerContainer) {
    videoToggleBtn.addEventListener('click', () => {
      const isOpen = videoPlayerContainer.classList.toggle('is-open');
      videoToggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      videoToggleIcon.textContent = isOpen ? '▲' : '▼';
    });
  }
}

function setupReadingToolbar(v, col) {
  const FP = window.FahamPrefs;
  const FL = window.FahamLearning;
  const decBtn = document.getElementById('tb-font-dec');
  const incBtn = document.getElementById('tb-font-inc');
  const resetBtn = document.getElementById('tb-font-reset');
  const bookmarkBtn = document.getElementById('tb-bookmark-lecture');
  const bookmarkLabel = document.getElementById('tb-bookmark-label');
  const shareBtn = document.getElementById('tb-share-article');
  const shareLabel = document.getElementById('tb-share-label');
  const copyBtn = document.getElementById('tb-copy-link');
  const copyLabel = document.getElementById('tb-copy-label');
  const printBtn = document.getElementById('tb-print');
  const themeBtns = document.querySelectorAll('[data-tb-theme]');

  function syncToolbarState(state) {
    themeBtns.forEach((btn) => {
      const active = btn.dataset.tbTheme === state.theme;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (decBtn && FP) {
      decBtn.disabled = state.fontScale <= FP.FONT_SCALES[0];
    }
    if (incBtn && FP) {
      incBtn.disabled = state.fontScale >= FP.FONT_SCALES[FP.FONT_SCALES.length - 1];
    }
  }

  if (FP) {
    FP.subscribe(syncToolbarState);
    syncToolbarState(FP.getState());
  }

  if (decBtn && FP) decBtn.addEventListener('click', () => FP.stepFontScale(-1));
  if (incBtn && FP) incBtn.addEventListener('click', () => FP.stepFontScale(1));
  if (resetBtn && FP) resetBtn.addEventListener('click', () => FP.resetTypography());

  themeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (FP) FP.setTheme(btn.dataset.tbTheme);
    });
  });

  if (bookmarkBtn && FL && v) {
    function syncBookmarkBtn() {
      const saved = FL.isBookmarked(v.video_id, null);
      bookmarkBtn.classList.toggle('active', saved);
      bookmarkBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      bookmarkBtn.firstChild.textContent = saved ? '★ ' : '☆ ';
      if (bookmarkLabel) bookmarkLabel.textContent = saved ? 'Disimpan' : 'Simpan';
    }
    syncBookmarkBtn();
    bookmarkBtn.addEventListener('click', () => {
      const saved = FL.toggleBookmark({
        video_id: v.video_id,
        title: v.short_title || v.title,
        series_no: v.series_no,
        collection_id: col ? col.id : '',
        collection_label: col ? col.shortLabel : (v.series_name || ''),
        scholar_short: col ? col.scholarShort : (v.speaker || '')
      });
      syncBookmarkBtn();
      if (FP) FP.announce(saved ? 'Kuliah disimpan dalam penanda buku.' : 'Kuliah dibuang daripada penanda buku.');
    });
  }

  if (shareBtn && FL && v) {
    shareBtn.addEventListener('click', async () => {
      const res = await FL.shareOrCopy({
        title: `${v.short_title} — FahamCeramah`,
        text: `${v.title} (${v.speaker})`,
        url: window.location.href
      });
      if (res.ok && res.method === 'copy') {
        if (shareLabel) shareLabel.textContent = 'Pautan Disalin ✓';
        if (FP) FP.announce('Pautan artikel telah disalin untuk dikongsi.');
        window.setTimeout(() => {
          if (shareLabel) shareLabel.textContent = 'Kongsi';
        }, 2200);
      }
    });
  }

  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const copied = FL ? await FL.copyText(window.location.href) : false;
      if (copied) {
        if (copyLabel) copyLabel.textContent = 'Disalin ✓';
        if (FP) FP.announce('Pautan artikel telah disalin ke papan keratan.');
        window.setTimeout(() => {
          if (copyLabel) copyLabel.textContent = 'Salin Pautan';
        }, 2200);
      }
    });
  }
}

function setupTocHighlight(headings, v, col) {
  const FL = window.FahamLearning;
  const FP = window.FahamPrefs;

  if (!headings || headings.length === 0) return;

  const headingById = new Map(headings.map((h) => [h.id, h]));

  // Wire section-level bookmark & share buttons
  document.querySelectorAll('[data-sec-bookmark]').forEach((btn) => {
    const secId = btn.dataset.secBookmark;
    const hInfo = headingById.get(secId);
    if (!FL || !v || !hInfo) return;

    function syncSecBtn() {
      const saved = FL.isBookmarked(v.video_id, secId);
      btn.classList.toggle('active', saved);
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      btn.textContent = saved ? '★' : '☆';
    }
    syncSecBtn();

    btn.addEventListener('click', () => {
      const saved = FL.toggleBookmark({
        video_id: v.video_id,
        title: v.short_title || v.title,
        series_no: v.series_no,
        collection_id: col ? col.id : '',
        collection_label: col ? col.shortLabel : (v.series_name || ''),
        scholar_short: col ? col.scholarShort : (v.speaker || ''),
        section_id: secId,
        section_title: hInfo.text,
        tab: 'tab-penuh'
      });
      syncSecBtn();
      if (FP) FP.announce(saved ? `Bahagian "${hInfo.text}" disimpan dalam penanda buku.` : 'Penanda buku bahagian dibuang.');
    });
  });

  document.querySelectorAll('[data-sec-share]').forEach((btn) => {
    const secId = btn.dataset.secShare;
    const hInfo = headingById.get(secId);
    if (!FL || !v || !hInfo) return;

    btn.addEventListener('click', async () => {
      const urlObj = new URL(window.location.href);
      urlObj.searchParams.set('id', v.video_id);
      urlObj.searchParams.set('tab', 'tab-penuh');
      urlObj.hash = secId;
      const res = await FL.shareOrCopy({
        title: `${hInfo.text} — ${v.short_title}`,
        text: `${hInfo.text} (${v.title})`,
        url: urlObj.toString()
      });
      if (res.ok && res.method === 'copy') {
        btn.textContent = '✓';
        if (FP) FP.announce('Pautan bahagian disalin ke papan keratan.');
        window.setTimeout(() => { btn.textContent = '#'; }, 1800);
      }
    });
  });

  if (headings.length < 3) return;

  const tocLinks = Array.from(document.querySelectorAll('.toc-link'));
  const tocDetails = document.getElementById('article-toc');
  if (tocLinks.length === 0) return;

  tocLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.dataset.tocTarget;
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        targetEl.focus({ preventScroll: true });
        if (FL && v) {
          const hInfo = headingById.get(targetId);
          FL.updateProgress(v.video_id, {
            last_tab: 'tab-penuh',
            last_section_id: targetId,
            last_section_title: hInfo ? hInfo.text : null
          });
        }
        if (window.innerWidth < 960 && tocDetails) {
          tocDetails.removeAttribute('open');
        }
      }
    });
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          tocLinks.forEach((l) => {
            const isMatch = l.dataset.tocTarget === id;
            l.classList.toggle('is-current', isMatch);
            if (isMatch) l.setAttribute('aria-current', 'location');
            else l.removeAttribute('aria-current');
          });
          if (FL && v) {
            const hInfo = headingById.get(id);
            FL.updateProgress(v.video_id, {
              last_tab: 'tab-penuh',
              last_section_id: id,
              last_section_title: hInfo ? hInfo.text : null
            });
          }
        }
      });
    }, { rootMargin: '-120px 0px -65% 0px', threshold: 0 });

    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });
  }
}

function setupPersonalLearning(v, col, activateTab, tabBtns) {
  const FL = window.FahamLearning;
  const progressFill = document.getElementById('reading-progress-fill');

  // Deep-link restoration (?tab=... and #sec-...)
  const params = new URLSearchParams(window.location.search);
  const requestedTab = params.get('tab');
  const requestedHash = (window.location.hash || '').replace(/^#/, '');

  const targetTabId = requestedTab || (requestedHash.startsWith('sec-') ? 'tab-penuh' : null);
  if (targetTabId) {
    const matchBtn = Array.from(tabBtns).find((b) => b.dataset.tab === targetTabId);
    if (matchBtn) activateTab(matchBtn, true);
  }

  if (requestedHash) {
    window.setTimeout(() => {
      const targetEl = document.getElementById(requestedHash);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        targetEl.focus({ preventScroll: true });
      }
    }, 120);
  }

  if (!FL || !v) return;

  FL.recordVisit({
    video_id: v.video_id,
    title: v.short_title || v.title,
    series_no: v.series_no,
    collection_id: col ? col.id : '',
    collection_label: col ? col.shortLabel : (v.series_name || ''),
    scholar_short: col ? col.scholarShort : (v.speaker || ''),
    last_tab: targetTabId || undefined
  });

  // Throttled scroll progress bar & localStorage progress persistence
  let lastSavedPct = -1;
  let scrollTicking = false;

  function updateScrollProgress() {
    scrollTicking = false;
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100))) : 0;

    if (progressFill) {
      progressFill.style.width = `${pct}%`;
    }

    if (Math.abs(pct - lastSavedPct) >= 5 || pct === 100) {
      lastSavedPct = pct;
      FL.updateProgress(v.video_id, { progress_pct: pct });
    }
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollProgress);
    }
  }, { passive: true });

  updateScrollProgress();
}

// Seek video to specific timestamp
window.seekVideo = function(timestampStr, seconds) {
  const container = document.getElementById('video-player-container');
  const iframe = document.getElementById('yt-iframe');
  const toggleBtn = document.getElementById('video-toggle-btn');
  const toggleIcon = document.getElementById('video-toggle-icon');

  if (container && !container.classList.contains('is-open')) {
    container.classList.add('is-open');
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'true');
    if (toggleIcon) toggleIcon.textContent = '▲';
  }

  // Calculate seconds from timestamp if not passed
  let sec = seconds;
  if (!sec && timestampStr) {
    const parts = timestampStr.split(':').map(Number);
    if (parts.length === 3) sec = parts[0] * 3600 + parts[1] * 60 + parts[2];
    else if (parts.length === 2) sec = parts[0] * 60 + parts[1];
  }

  if (iframe) {
    const baseUrl = iframe.src.split('?')[0];
    iframe.src = `${baseUrl}?start=${Math.floor(sec)}&autoplay=1`;
    container.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
};

// Bottom Control Bar
function setupBottomActions(v) {
  const FP = window.FahamPrefs;
  const fontBtn = document.getElementById('btn-font-scale');
  if (fontBtn && FP) {
    fontBtn.addEventListener('click', () => FP.cycleFontScale());
  }

  const themeBtn = document.getElementById('btn-theme-toggle');
  if (themeBtn && FP) {
    themeBtn.addEventListener('click', () => FP.cycleTheme());
  }

  // Export Markdown (Client-side download, works serverlessly!)
  const exportBtn = document.getElementById('btn-export-md');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      downloadMarkdown(v);
    });
  }
}

function downloadMarkdown(v) {
  const col = getCollectionMeta(v);
  const meta = window.FahamIntegrity ? window.FahamIntegrity.normalizeLectureMetadata(v, col) : null;
  let md = `# ${v.title}\n`;
  md += `**Siri:** ${v.series_no} | **Penceramah:** ${v.speaker}\n`;
  md += `**Kitab:** ${v.series_name} - ${v.book_section}\n`;
  md += `**Pautan YouTube:** ${v.youtube_url}\n`;
  md += `**Tarikh Kuliah:** ${v.date_recorded} | **Durasi:** ${Math.round((v.duration_sec || 0) / 60)} minit\n`;
  if (meta) {
    md += `**Status Semakan:** ${meta.statusInfo.label} | **Pemilik Hak Cipta Asal:** ${meta.rights_holder}\n`;
  }
  md += `\n---\n\n`;

  md += `## 1. Ringkasan Pantas\n${v.summary.short}\n\n### Pengajaran & Amalan Utama\n`;
  (v.summary.key_takeaways || []).forEach(pt => {
    md += `- ${pt}\n`;
  });

  md += `\n---\n\n## 2. Huraian Terperinci\n${v.summary.detailed}\n\n---\n\n`;

  md += `## 3. Dalil & Rujukan Agama\n`;
  (v.religious_references || []).forEach(ref => {
    const gradeSuffix = ref.grade ? ` (${ref.grade})` : '';
    md += `### ${ref.reference}${gradeSuffix}\n`;
    if (ref.narrator || ref.source_book) {
      md += `**Perawi / Sumber:** ${ref.narrator || '-'} | **Kitab:** ${ref.source_book || '-'}\n\n`;
    }
    if (ref.text_ar) md += `> **Matan Arab:**\n> ${ref.text_ar}\n\n`;
    if (ref.text_ms) md += `**Terjemahan:** "${ref.text_ms}"\n\n`;
  });

  md += `\n---\n\n## 4. Topik Perbincangan & Cap Masa\n| Masa | Topik | Huraian Ringkas |\n|---|---|---|\n`;
  (v.topics || []).forEach(t => {
    md += `| ${t.timestamp} | ${t.title} | ${t.summary} |\n`;
  });

  md += `\n---\n\n## 5. Glosari Istilah\n`;
  (v.terminology || []).forEach(term => {
    md += `- **${term.term}** *(${term.category})*: ${term.explanation}\n`;
  });

  md += `\n---\n\n## Penafian & Penghargaan\n${getDisclaimerMarkdown(v)}\n`;

  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `ceramah-siri-${v.series_no}-${v.video_id}.md`;
  a.click();
  URL.revokeObjectURL(a.href);
}

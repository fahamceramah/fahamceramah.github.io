/**
 * FahamCeramah - Dalil Explorer Controller (Phase 6)
 * Connects explicitly cited Quranic verses and Hadith references to their source lectures.
 */
document.addEventListener('DOMContentLoaded', async () => {
  const resultsEl = document.getElementById('dalil-results');
  const searchInput = document.getElementById('dalil-search-input');
  const clearBtn = document.getElementById('dalil-search-clear');
  const statusEl = document.getElementById('dalil-status-text');
  const countQuranEl = document.getElementById('count-dalil-quran');
  const countHadithEl = document.getElementById('count-dalil-hadith');
  const loadMoreWrap = document.getElementById('dalil-load-more-wrap');
  const loadMoreBtn = document.getElementById('dalil-load-more-btn');
  const typeBtns = document.querySelectorAll('[data-dalil-type]');

  const PAGE_SIZE = 24;
  let dalilData = { quran: [], hadith: [] };
  let activeType = 'quran';
  let visibleCount = PAGE_SIZE;

  const urlParams = new URLSearchParams(window.location.search);
  const initialType = urlParams.get('type');
  const initialQuery = urlParams.get('q') || '';
  if (initialType === 'hadith') activeType = 'hadith';
  if (initialQuery && searchInput) {
    searchInput.value = initialQuery;
    if (clearBtn) clearBtn.hidden = false;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeForSearch(text) {
    return String(text || '')
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function syncTypeButtons() {
    typeBtns.forEach((btn) => {
      const isAct = btn.dataset.dalilType === activeType;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });
  }

  function getFilteredItems() {
    const pool = activeType === 'quran' ? dalilData.quran : dalilData.hadith;
    const rawQ = (searchInput ? searchInput.value : '').trim();
    if (!rawQ) return pool;

    const tokens = normalizeForSearch(rawQ).split(' ').filter((t) => t.length >= 2 || /^\d+$/.test(t));
    if (tokens.length === 0) return pool;

    return pool.filter((item) => {
      const hay = normalizeForSearch(
        `${item.ref} ${item.ms} ${item.ar} ${item.narrator} ${item.source} ${item.grade} ${(item.lectures || []).map((l) => `${l.t} ${l.c} ${l.sp}`).join(' ')}`
      );
      return tokens.every((tok) => hay.includes(tok));
    });
  }

  function render() {
    const filtered = getFilteredItems();
    const slice = filtered.slice(0, visibleCount);
    const labelType = activeType === 'quran' ? 'rujukan Al-Quran' : 'rujukan Hadis';

    if (statusEl) {
      statusEl.textContent = `Memaparkan ${slice.length} daripada ${filtered.length} ${labelType}.`;
    }

    if (filtered.length === 0) {
      resultsEl.innerHTML = `
        <div class="empty-state-box">
          <p class="empty-state-title">Tiada dalil sepadan ditemui.</p>
          <p class="empty-state-sub">Cuba tukar kata kunci atau beralih antara tab Al-Quran dan Hadis.</p>
        </div>
      `;
      if (loadMoreWrap) loadMoreWrap.hidden = true;
      return;
    }

    resultsEl.innerHTML = slice.map((item) => {
      const isQuran = item.type === 'quran';
      const arabicLabel = isQuran ? 'Teks Arab Ayat Al-Quran' : 'Teks Arab Hadis';
      const gradeRow = !isQuran
        ? (item.grade
            ? `<div class="ref-auth-row"><strong>Darjat / Penilaian:</strong> <span class="ref-grade">${escapeHtml(item.grade)}</span></div>`
            : `<div class="ref-auth-row ref-auth-unverified"><strong>Darjat / Penilaian:</strong> <span>Tidak dinyatakan — rujuk kuliah asal</span></div>`)
        : '';

      const lecturesHtml = (item.lectures || []).map((lec) => `
        <a href="ceramah.html?id=${encodeURIComponent(lec.id)}&tab=tab-dalil" class="dalil-lecture-link">
          <span class="dalil-lecture-col">${escapeHtml(lec.c)} • Siri ${escapeHtml(lec.s)}</span>
          <span class="dalil-lecture-title">${escapeHtml(lec.t)} →</span>
        </a>
      `).join('');

      return `
        <article class="reference-card ${isQuran ? 'ref-type-quran' : 'ref-type-hadith'}">
          <div class="ref-header">
            <div class="ref-title-group">
              <span class="origin-badge ${isQuran ? 'origin-quran_evidence' : 'origin-hadith_evidence'}">${isQuran ? 'Dalil Al-Quran' : 'Dalil Hadis'}</span>
              <h2 class="ref-title">${escapeHtml(item.ref)}</h2>
            </div>
            <span class="meta-badge">${(item.lectures || []).length} Kuliah Berkaitan</span>
          </div>

          ${(item.narrator || item.source) ? `
            <p class="ref-meta-line">
              ${item.narrator ? `<strong>Perawi / Sumber:</strong> ${escapeHtml(item.narrator)}` : ''}
              ${(item.narrator && item.source) ? ' | ' : ''}
              ${item.source ? `<strong>Kitab:</strong> ${escapeHtml(item.source)}` : ''}
            </p>
          ` : ''}

          ${gradeRow}

          ${item.ar ? `<div class="arabic-text" dir="rtl" lang="ar" aria-label="${arabicLabel}">${escapeHtml(item.ar)}</div>` : ''}
          ${item.ms ? `<div class="dalil-translation" dir="ltr" lang="ms"><strong>Terjemahan:</strong> "${escapeHtml(item.ms)}"</div>` : ''}

          <div class="dalil-lectures-box">
            <p class="dalil-lectures-heading">Dibincangkan dalam kuliah berikut:</p>
            <div class="dalil-lectures-grid">${lecturesHtml}</div>
          </div>
        </article>
      `;
    }).join('');

    if (loadMoreWrap) {
      loadMoreWrap.hidden = visibleCount >= filtered.length;
    }
  }

  typeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeType = btn.dataset.dalilType;
      visibleCount = PAGE_SIZE;
      syncTypeButtons();
      render();
    });
  });

  let searchTimer;
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimer);
      if (clearBtn) clearBtn.hidden = !searchInput.value.trim();
      searchTimer = setTimeout(() => {
        visibleCount = PAGE_SIZE;
        render();
      }, 180);
    });
  }

  if (clearBtn && searchInput) {
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      clearBtn.hidden = true;
      visibleCount = PAGE_SIZE;
      searchInput.focus();
      render();
    });
  }

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
      visibleCount += PAGE_SIZE;
      render();
    });
  }

  syncTypeButtons();

  try {
    const res = await fetch('data/dalil_index.json', { cache: 'no-cache' });
    if (res.ok) {
      dalilData = await res.json();
      if (countQuranEl) countQuranEl.textContent = dalilData.quran_count || dalilData.quran.length;
      if (countHadithEl) countHadithEl.textContent = dalilData.hadith_count || dalilData.hadith.length;
      render();
    } else {
      throw new Error(`HTTP ${res.status}`);
    }
  } catch (err) {
    if (statusEl) statusEl.textContent = 'Gagal memuatkan indeks dalil.';
    resultsEl.innerHTML = '<p style="color: var(--text-muted);">Indeks dalil tidak dapat dimuatkan buat masa ini.</p>';
  }
});

/**
 * FahamCeramah - Home Page Controller (Single Source of Truth Multi-Collection & Discovery)
 */
document.addEventListener('DOMContentLoaded', async () => {
  const FC = window.FahamCollections;
  if (!FC) return;

  // Core DOM references
  const videoGrid = document.getElementById('video-grid');
  const collectionsGrid = document.getElementById('collections-grid');
  const scholarsGrid = document.getElementById('scholars-grid');
  const topicsList = document.getElementById('topics-list');
  const recentGrid = document.getElementById('recent-grid');
  const pathwaysGrid = document.getElementById('pathways-grid');

  const searchInput = document.getElementById('search-input');
  const searchClearBtn = document.getElementById('search-clear-btn');
  const searchAllCheckbox = document.getElementById('search-all-collections');
  const searchStatusText = document.getElementById('search-status-text');
  const searchCategoryBar = document.getElementById('search-category-bar');
  const personalLearningSection = document.getElementById('pembelajaran-anda');
  const personalLearningGrid = document.getElementById('personal-learning-grid');
  const FS = window.FahamSearch;
  const FL = window.FahamLearning;

  const activeFilterBar = document.getElementById('active-filter-bar');
  const activeFilterLabel = document.getElementById('active-filter-label');
  const clearFilterBtn = document.getElementById('clear-filter-btn');

  const totalVideosEl = document.getElementById('stat-total-videos');
  const totalHoursEl = document.getElementById('stat-total-hours');
  const totalHadithEl = document.getElementById('stat-total-hadith');
  const heroBadgeEl = document.getElementById('hero-badge');
  const heroLocationEl = document.getElementById('hero-location');
  const heroTitleEl = document.getElementById('hero-title');
  const heroScholarEl = document.getElementById('hero-scholar');
  const heroBookEl = document.getElementById('hero-book');
  const heroSubtitleEl = document.getElementById('hero-subtitle');
  const sectionHeadingEl = document.getElementById('section-heading');
  const aboutIntegrityEl = document.getElementById('about-integrity');
  const footerDisclaimerCollectionEl = document.getElementById('footer-disclaimer-collection');
  const footerDisclaimerEl = document.getElementById('footer-disclaimer-text');
  const switcherBtns = document.querySelectorAll('.collection-tab');

  // Mobile Pocket Sheet references
  const mobileTriggerBtn = document.getElementById('mobile-collection-trigger');
  const mobileActiveTitleEl = document.getElementById('mobile-active-title');
  const mobileActiveSubEl = document.getElementById('mobile-active-sub');
  const mobileActiveCountEl = document.getElementById('mobile-active-count');
  const pocketDialog = document.getElementById('collection-pocket-dialog');
  const pocketCloseBtn = document.getElementById('pocket-close-btn');
  const pocketSearchInput = document.getElementById('pocket-search-input');
  const pocketFilterChipsEl = document.getElementById('pocket-filter-chips');
  const pocketListEl = document.getElementById('pocket-collection-list');
  const pocketTotalEl = document.getElementById('pocket-total-collections');

  const FP = window.FahamPrefs;

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Application State
  const urlParams = new URLSearchParams(window.location.search);
  const initialParam = urlParams.get('series');
  let activeSeries = FC.COLLECTIONS[initialParam] ? initialParam : FC.DEFAULT_COLLECTION_ID;
  let activeTopicId = null;
  let activeSearchCategory = 'all';
  let allVideos = [];
  let pocketSpeakerFilter = 'all';

  function getActiveCollection() {
    return FC.getCollection(activeSeries);
  }

  function getScopedVideos() {
    return FC.getVideosForCollection(allVideos, activeSeries);
  }

  function updateCollectionMetadataUI() {
    const cfg = getActiveCollection();

    if (heroBadgeEl) heroBadgeEl.textContent = cfg.badge;
    if (heroLocationEl) heroLocationEl.textContent = cfg.location;
    if (heroTitleEl) heroTitleEl.textContent = cfg.title;
    if (heroScholarEl) heroScholarEl.textContent = cfg.scholar;
    if (heroBookEl) heroBookEl.textContent = cfg.bookTitle;
    if (heroSubtitleEl) heroSubtitleEl.innerHTML = cfg.subtitle;
    if (aboutIntegrityEl) aboutIntegrityEl.innerHTML = cfg.about;
    if (footerDisclaimerCollectionEl) footerDisclaimerCollectionEl.textContent = cfg.shortLabel;
    if (footerDisclaimerEl) footerDisclaimerEl.innerHTML = cfg.disclaimerHtml;
    if (searchInput) {
      searchInput.placeholder = (searchAllCheckbox && searchAllCheckbox.checked)
        ? 'Cari tajuk, topik, surah, kitab atau penceramah merentas semua koleksi...'
        : cfg.placeholder;
    }

    if (mobileActiveTitleEl) mobileActiveTitleEl.textContent = cfg.shortLabel;
    if (mobileActiveSubEl) mobileActiveSubEl.textContent = cfg.scholarShort;

    switcherBtns.forEach((btn) => {
      const isActive = btn.dataset.series === activeSeries;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    if (collectionsGrid) {
      collectionsGrid.querySelectorAll('.collection-card').forEach((card) => {
        const isActive = card.dataset.series === activeSeries;
        card.classList.toggle('is-active', isActive);
        const btn = card.querySelector('.collection-card-btn');
        if (btn) btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
    }
  }

  function selectSeries(seriesKey, options) {
    if (!FC.COLLECTIONS[seriesKey]) return;
    activeSeries = seriesKey;
    activeTopicId = null;

    const newUrl = new URL(window.location);
    newUrl.searchParams.set('series', activeSeries);
    window.history.replaceState({}, '', newUrl);

    applySeriesUI();

    if (options && options.scrollToList) {
      const target = document.getElementById('senarai-kuliah');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function applySeriesUI() {
    const cfg = getActiveCollection();
    updateCollectionMetadataUI();

    const scoped = getScopedVideos();
    const totalHours = (scoped.reduce((acc, v) => acc + (v.duration_sec || 0), 0) / 3600).toFixed(1);

    if (mobileActiveCountEl) mobileActiveCountEl.textContent = scoped.length;
    if (totalVideosEl) totalVideosEl.textContent = `${scoped.length} Kuliah`;
    if (totalHoursEl) totalHoursEl.textContent = `~${totalHours} Jam`;
    if (totalHadithEl) totalHadithEl.textContent = cfg.dalilLabel;

    updateTopicChipsActiveState();

    const query = searchInput ? searchInput.value.trim() : '';
    if (query) {
      handleSearch(query);
    } else if (activeTopicId) {
      applyTopicFilter(activeTopicId);
    } else {
      hideFilterBar();
      if (sectionHeadingEl) sectionHeadingEl.textContent = cfg.heading;
      if (searchStatusText) searchStatusText.textContent = '';
      renderVideos(scoped, { showCollectionContext: false });
    }
  }

  function showFilterBar(labelText) {
    if (activeFilterBar && activeFilterLabel) {
      activeFilterLabel.textContent = labelText;
      activeFilterBar.hidden = false;
    }
  }

  function hideFilterBar() {
    if (activeFilterBar) activeFilterBar.hidden = true;
  }

  function updateTopicChipsActiveState() {
    if (!topicsList) return;
    topicsList.querySelectorAll('.topic-chip').forEach((chip) => {
      const isAct = chip.dataset.topic === activeTopicId;
      chip.classList.toggle('active', isAct);
      chip.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });
  }

  function applyTopicFilter(topicId, scrollToList) {
    const topic = FC.CURATED_TOPICS.find((t) => t.id === topicId);
    if (!topic) return;

    activeTopicId = topicId;
    if (searchInput) searchInput.value = '';
    if (searchClearBtn) searchClearBtn.hidden = true;

    const matched = allVideos.filter((v) => FC.matchesTopic(v, topic));
    updateTopicChipsActiveState();
    showFilterBar(`Menapis mengikut topik: ${topic.label} (${matched.length} kuliah merentas semua koleksi)`);
    if (sectionHeadingEl) sectionHeadingEl.textContent = `Kuliah Berkaitan Topik: ${topic.label}`;
    if (searchStatusText) searchStatusText.textContent = `${matched.length} kuliah ditemui bagi topik "${topic.label}".`;
    renderVideos(matched, { showCollectionContext: true });

    if (scrollToList) {
      const target = document.getElementById('senarai-kuliah');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function renderExploreCollections() {
    if (!collectionsGrid) return;
    const collections = FC.getAllCollections();
    collectionsGrid.innerHTML = collections.map((col) => {
      const count = FC.getVideosForCollection(allVideos, col.id).length;
      const isActive = col.id === activeSeries;
      return `
        <article class="collection-card${isActive ? ' is-active' : ''}" data-series="${escapeHtml(col.id)}">
          <div class="collection-card-top">
            <span class="collection-card-badge">${escapeHtml(col.badge)}</span>
            <span class="collection-card-count">${count} Kuliah</span>
          </div>
          <h3 class="collection-card-title">${escapeHtml(col.shortLabel)}</h3>
          <p class="collection-card-scholar">${escapeHtml(col.scholarShort)}</p>
          <p class="collection-card-desc">${escapeHtml(col.shortDescription)}</p>
          <div class="collection-card-footer">
            <button type="button" class="collection-card-btn" data-series="${escapeHtml(col.id)}" aria-pressed="${isActive ? 'true' : 'false'}">
              ${isActive ? 'Sedang Dipaparkan ✓' : 'Terokai Koleksi →'}
            </button>
          </div>
        </article>
      `;
    }).join('');

    collectionsGrid.querySelectorAll('.collection-card-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectSeries(btn.dataset.series, { scrollToList: true });
      });
    });
  }

  function renderScholars() {
    if (!scholarsGrid) return;
    const scholars = FC.getScholars(allVideos);
    scholarsGrid.innerHTML = scholars.map((sc) => {
      const collectionLinks = sc.collections.map((c) => `
        <button type="button" class="scholar-collection-pill" data-series="${escapeHtml(c.id)}">
          <span>${escapeHtml(c.shortLabel)}</span>
          <span class="scholar-pill-count">${c.count}</span>
        </button>
      `).join('');

      return `
        <article class="scholar-card">
          <div class="scholar-card-header">
            <h3 class="scholar-card-name">${escapeHtml(sc.name)}</h3>
            <span class="scholar-card-total">${sc.totalLectures} Kuliah • ${sc.collections.length} Koleksi</span>
          </div>
          <div class="scholar-collections-row" aria-label="Koleksi oleh ${escapeHtml(sc.shortName)}">
            ${collectionLinks}
          </div>
        </article>
      `;
    }).join('');

    scholarsGrid.querySelectorAll('.scholar-collection-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectSeries(btn.dataset.series, { scrollToList: true });
      });
    });
  }

  function renderTopics() {
    if (!topicsList) return;
    const topics = FC.getAvailableTopics(allVideos);
    if (topics.length === 0) {
      const sec = document.getElementById('topik');
      if (sec) sec.hidden = true;
      return;
    }

    topicsList.innerHTML = topics.map((t) => `
      <button type="button" class="topic-chip" role="listitem" data-topic="${escapeHtml(t.id)}" aria-pressed="${activeTopicId === t.id ? 'true' : 'false'}">
        <span class="topic-chip-label">${escapeHtml(t.label)}</span>
        <span class="topic-chip-count">${t.count}</span>
      </button>
    `).join('');

    topicsList.querySelectorAll('.topic-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const id = chip.dataset.topic;
        if (activeTopicId === id) {
          activeTopicId = null;
          applySeriesUI();
        } else {
          applyTopicFilter(id, true);
        }
      });
    });
  }

  function renderRecentlyAdded() {
    if (!recentGrid) return;
    const dated = allVideos
      .filter((v) => v.date_recorded && /^\d{8}$/.test(String(v.date_recorded)))
      .slice()
      .sort((a, b) => String(b.date_recorded).localeCompare(String(a.date_recorded)))
      .slice(0, 6);

    if (dated.length === 0) {
      const sec = document.getElementById('terkini');
      if (sec) sec.hidden = true;
      return;
    }

    recentGrid.innerHTML = dated.map((v) => {
      const col = FC.getCollectionForVideo(v);
      const formattedDate = FC.formatMalayDate(v.date_recorded);
      return `
        <a href="ceramah.html?id=${encodeURIComponent(v.video_id)}" class="recent-card" aria-label="Baca ${escapeHtml(v.short_title)} daripada ${escapeHtml(col.shortLabel)}">
          <div class="recent-card-meta">
            <span class="recent-collection-tag">${escapeHtml(col.shortLabel)}</span>
            <time class="recent-date" datetime="${escapeHtml(v.date_recorded)}">${escapeHtml(formattedDate)}</time>
          </div>
          <h3 class="recent-card-title">${escapeHtml(v.short_title)}</h3>
          <p class="recent-card-scholar">${escapeHtml(col.scholarShort)} • Siri ${escapeHtml(v.series_no)}</p>
        </a>
      `;
    }).join('');
  }

  function renderVideos(videos, options) {
    const showCollectionContext = !!(options && options.showCollectionContext);
    const searchMetaById = (options && options.searchMetaById) || null;

    if (!videos || videos.length === 0) {
      videoGrid.innerHTML = `
        <div class="empty-state-box">
          <p class="empty-state-title">Tiada kuliah yang sepadan ditemui.</p>
          <p class="empty-state-sub">Cuba kata kunci lain (cth: <em>Tauhid</em>, <em>Al-Baqarah 255</em>, <em>Sabar</em>, <em>Bulughul Maram</em>) atau tukar kategori carian kepada <strong>Semua</strong>.</p>
        </div>
      `;
      return;
    }

    videoGrid.innerHTML = videos.map((v) => {
      const col = FC.getCollectionForVideo(v);
      const durationMin = Math.round((v.duration_sec || 0) / 60);
      const meta = searchMetaById ? searchMetaById.get(v.video_id) : null;
      const excerptHtml = meta
        ? meta.excerptHtml
        : escapeHtml(
            v.summary_short
              ? v.summary_short.slice(0, 165) + (v.summary_short.length > 165 ? '...' : '')
              : `Ringkasan komprehensif kuliah ${v.series_name}.`
          );
      const matchBadgesHtml = (meta && meta.matchBadges && meta.matchBadges.length > 0)
        ? `<div class="search-match-badges">${meta.matchBadges.map((b) => `<span class="match-badge match-${escapeHtml(b.kind)}">${escapeHtml(b.label)}</span>`).join('')}</div>`
        : '';
      const readBadge = v.reading_time_min
        ? `<span class="reading-time-tag">📖 ~${v.reading_time_min} min bacaan</span>`
        : '';
      const seriesTag = showCollectionContext
        ? `${col.shortLabel} • Siri ${v.series_no}`
        : `Siri ${v.series_no}`;
      const dateStr = FC.formatMalayDate(v.date_recorded);

      return `
        <a href="ceramah.html?id=${encodeURIComponent(v.video_id)}" class="ceramah-card" aria-label="Buka ringkasan ${escapeHtml(seriesTag)}: ${escapeHtml(v.short_title)}">
          <div class="card-badge-row">
            <span class="siri-badge">${escapeHtml(seriesTag)}</span>
            <span class="duration-tag">${durationMin} minit</span>
          </div>
          ${showCollectionContext ? `<p class="card-scholar-line">${escapeHtml(col.scholarShort)}${dateStr ? ` • ${escapeHtml(dateStr)}` : ''}</p>` : ''}
          ${matchBadgesHtml}
          ${readBadge ? `<div style="margin-bottom: var(--space-xs);">${readBadge}</div>` : ''}
          <h4 class="card-title">${escapeHtml(v.short_title)}</h4>
          <p class="card-excerpt">${excerptHtml}</p>
          <div class="card-footer">
            <span>${escapeHtml(v.book_section)}</span>
            <span class="card-action-btn">Baca Ringkasan →</span>
          </div>
        </a>
      `;
    }).join('');
  }

  async function handleSearch(q) {
    if (searchClearBtn) searchClearBtn.hidden = !q;

    if (!q) {
      activeTopicId = null;
      applySeriesUI();
      return;
    }

    const searchAcrossAll = !!(searchAllCheckbox && searchAllCheckbox.checked);
    const pool = searchAcrossAll ? allVideos : getScopedVideos();
    const cfg = getActiveCollection();

    if (q.length >= 2) {
      activeTopicId = null;
      updateTopicChipsActiveState();

      const catLabels = {
        all: 'Semua',
        quran: 'Al-Quran',
        hadith: 'Hadis',
        topic: 'Topik',
        scholar: 'Penceramah'
      };
      const scopeLabel = searchAcrossAll ? 'semua koleksi' : cfg.shortLabel;
      const catSuffix = activeSearchCategory !== 'all' ? ` • Kategori: ${catLabels[activeSearchCategory]}` : '';

      let matchedVideos = [];
      let searchMetaById = null;

      if (FS) {
        const results = await FS.search(q, pool, { category: activeSearchCategory });
        matchedVideos = results.map((r) => r.video);
        searchMetaById = new Map(results.map((r) => [r.video.video_id, r]));
      } else {
        const ql = q.toLowerCase();
        const res = await API.searchVideos(q);
        const matchedIds = new Set((res.results || []).map((r) => r.video_id));
        matchedVideos = pool.filter((v) =>
          matchedIds.has(v.video_id) ||
          (v.title || '').toLowerCase().includes(ql) ||
          (v.short_title || '').toLowerCase().includes(ql) ||
          (v.book_section || '').toLowerCase().includes(ql)
        );
      }

      if (searchStatusText) {
        searchStatusText.textContent = `${matchedVideos.length} hasil ditemui bagi "${q}" dalam ${scopeLabel}${catSuffix}.`;
      }
      if (sectionHeadingEl) {
        sectionHeadingEl.textContent = `Hasil Carian: "${q}" (${matchedVideos.length})`;
      }
      showFilterBar(`Carian "${q}" dalam ${scopeLabel}${catSuffix} (${matchedVideos.length} kuliah)`);
      renderVideos(matchedVideos, {
        showCollectionContext: true,
        searchMetaById
      });
    }
  }

  // Mobile Pocket Bottom Sheet
  function renderPocketFilters() {
    if (!pocketFilterChipsEl) return;
    const speakers = ['all', ...new Set(FC.getAllCollections().map((c) => c.scholarShort))];
    pocketFilterChipsEl.innerHTML = speakers.map((sp) => {
      const label = sp === 'all' ? 'Semua Penceramah' : sp;
      const isAct = pocketSpeakerFilter === sp;
      return `<button type="button" class="pocket-chip${isAct ? ' active' : ''}" data-speaker="${escapeHtml(sp)}">${escapeHtml(label)}</button>`;
    }).join('');

    pocketFilterChipsEl.querySelectorAll('.pocket-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        pocketSpeakerFilter = chip.dataset.speaker;
        renderPocketFilters();
        renderPocketList();
      });
    });
  }

  function renderPocketList() {
    if (!pocketListEl) return;
    const q = (pocketSearchInput ? pocketSearchInput.value : '').trim().toLowerCase();
    const entries = FC.getAllCollections().filter((cfg) => {
      if (pocketSpeakerFilter !== 'all' && cfg.scholarShort !== pocketSpeakerFilter) return false;
      if (!q) return true;
      return (
        cfg.shortLabel.toLowerCase().includes(q) ||
        cfg.title.toLowerCase().includes(q) ||
        cfg.scholarShort.toLowerCase().includes(q) ||
        cfg.badge.toLowerCase().includes(q)
      );
    });

    if (pocketTotalEl) {
      pocketTotalEl.textContent = `${FC.getAllCollections().length} Koleksi Tersedia`;
    }

    if (entries.length === 0) {
      pocketListEl.innerHTML = `<p style="text-align:center; padding: 20px; color: var(--text-muted); margin: 0;">Tiada koleksi sepadan.</p>`;
      return;
    }

    pocketListEl.innerHTML = entries.map((cfg) => {
      const isActive = cfg.id === activeSeries;
      const count = FC.getVideosForCollection(allVideos, cfg.id).length;
      return `
        <button type="button" class="pocket-item${isActive ? ' active' : ''}" role="option" aria-selected="${isActive ? 'true' : 'false'}" data-series="${escapeHtml(cfg.id)}">
          <span class="pocket-item-info">
            <span class="pocket-item-title">${escapeHtml(cfg.shortLabel)}</span>
            <span class="pocket-item-meta">${escapeHtml(cfg.scholarShort)} • ${escapeHtml(cfg.badge)}</span>
          </span>
          <span class="pocket-item-right">
            <span class="collection-tab-count">${count}</span>
            ${isActive ? '<span class="pocket-item-check" aria-hidden="true">✓</span>' : ''}
          </span>
        </button>
      `;
    }).join('');

    pocketListEl.querySelectorAll('.pocket-item').forEach((item) => {
      item.addEventListener('click', () => {
        selectSeries(item.dataset.series, { scrollToList: true });
        if (pocketDialog && pocketDialog.open) pocketDialog.close();
      });
    });
  }

  if (mobileTriggerBtn && pocketDialog) {
    mobileTriggerBtn.addEventListener('click', () => {
      if (pocketSearchInput) pocketSearchInput.value = '';
      pocketSpeakerFilter = 'all';
      renderPocketFilters();
      renderPocketList();
      pocketDialog.showModal();
    });
  }

  if (pocketCloseBtn && pocketDialog) {
    pocketCloseBtn.addEventListener('click', () => pocketDialog.close());
  }

  if (pocketDialog) {
    pocketDialog.addEventListener('click', (e) => {
      if (e.target === pocketDialog) pocketDialog.close();
    });
  }

  if (pocketSearchInput) {
    pocketSearchInput.addEventListener('input', () => renderPocketList());
  }

  // Event Listeners
  switcherBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      selectSeries(btn.dataset.series, { scrollToList: true });
      if (FP) FP.announce(`Koleksi ditukar kepada ${getActiveCollection().shortLabel}.`);
    });
  });

  if (FP) {
    const collectionTablist = document.querySelector('.collection-tabs');
    FP.setupRovingTabs(collectionTablist, (tabEl) => {
      selectSeries(tabEl.dataset.series);
      FP.announce(`Koleksi ditukar kepada ${getActiveCollection().shortLabel}.`);
    });
  }

  let searchTimer;
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      clearTimeout(searchTimer);
      const q = e.target.value.trim();
      if (searchClearBtn) searchClearBtn.hidden = !q;
      searchTimer = setTimeout(() => handleSearch(q), 200);
    });
  }

  if (searchClearBtn && searchInput) {
    searchClearBtn.addEventListener('click', () => {
      searchInput.value = '';
      searchClearBtn.hidden = true;
      searchInput.focus();
      applySeriesUI();
    });
  }

  if (searchAllCheckbox) {
    searchAllCheckbox.addEventListener('change', () => {
      updateCollectionMetadataUI();
      const q = searchInput ? searchInput.value.trim() : '';
      if (q.length >= 2) handleSearch(q);
    });
  }

  if (searchCategoryBar) {
    searchCategoryBar.querySelectorAll('.search-cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSearchCategory = btn.dataset.searchCat || 'all';
        searchCategoryBar.querySelectorAll('.search-cat-btn').forEach((b) => {
          const isAct = b === btn;
          b.classList.toggle('active', isAct);
          b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
        });
        const q = searchInput ? searchInput.value.trim() : '';
        if (q.length >= 2) handleSearch(q);
      });
    });
  }

  if (clearFilterBtn) {
    clearFilterBtn.addEventListener('click', () => {
      activeTopicId = null;
      if (searchInput) searchInput.value = '';
      if (searchClearBtn) searchClearBtn.hidden = true;
      applySeriesUI();
    });
  }

  function renderPersonalLearning() {
    if (!FL || !personalLearningSection || !personalLearningGrid) return;
    const bookmarks = FL.getBookmarks();
    const history = FL.getHistory();

    if (bookmarks.length === 0 && history.length === 0) {
      personalLearningSection.hidden = true;
      return;
    }

    personalLearningSection.hidden = false;
    const cards = [];

    // 1. Continue Reading (most recent lecture)
    if (history.length > 0) {
      const latest = history[0];
      const resumeUrl = FL.buildLectureUrl(latest.video_id, {
        tab: latest.last_tab,
        sectionId: latest.last_section_id
      });
      const pct = typeof latest.progress_pct === 'number' ? latest.progress_pct : 0;

      cards.push(`
        <article class="learning-panel continue-panel">
          <div class="learning-panel-header">
            <h3 class="learning-panel-title">▶ Teruskan Membaca</h3>
            <span class="learning-pct-badge">${pct}%</span>
          </div>
          <p class="learning-item-meta">${escapeHtml(latest.collection_label)} • Siri ${escapeHtml(latest.series_no)}</p>
          <a href="${escapeHtml(resumeUrl)}" class="continue-title-link">${escapeHtml(latest.title)}</a>
          ${latest.last_section_title ? `<p class="learning-section-hint">Bahagian terakhir: ${escapeHtml(latest.last_section_title)}</p>` : ''}
          <div class="progress-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Kemajuan bacaan ${pct}%">
            <div class="progress-bar-fill" style="width: ${pct}%;"></div>
          </div>
          <div class="learning-panel-footer">
            <a href="${escapeHtml(resumeUrl)}" class="card-action-btn">Sambung Bacaan →</a>
          </div>
        </article>
      `);
    }

    // 2. Saved Bookmarks (lectures & sections)
    if (bookmarks.length > 0) {
      const itemsHtml = bookmarks.slice(0, 6).map((b) => {
        const href = FL.buildLectureUrl(b.video_id, {
          tab: b.tab,
          sectionId: b.section_id
        });
        return `
          <li class="learning-list-item">
            <a href="${escapeHtml(href)}" class="learning-list-link">
              <span class="learning-list-title">${escapeHtml(b.section_title || b.title)}</span>
              <span class="learning-list-sub">
                ${b.section_title ? `Bahagian dalam: ${escapeHtml(b.title)} • ` : ''}${escapeHtml(b.collection_label)}
              </span>
            </a>
            <button type="button" class="learning-remove-btn" data-remove-bm="${escapeHtml(b.key)}" aria-label="Buang penanda buku">✕</button>
          </li>
        `;
      }).join('');

      cards.push(`
        <article class="learning-panel">
          <div class="learning-panel-header">
            <h3 class="learning-panel-title">★ Penanda Buku (${bookmarks.length})</h3>
          </div>
          <ul class="learning-list">${itemsHtml}</ul>
        </article>
      `);
    }

    // 3. Recently Viewed (beyond latest, or all recent)
    if (history.length > 1) {
      const recentItems = history.slice(1, 6).map((h) => {
        const href = FL.buildLectureUrl(h.video_id, { tab: h.last_tab, sectionId: h.last_section_id });
        const pct = typeof h.progress_pct === 'number' ? h.progress_pct : 0;
        return `
          <li class="learning-list-item">
            <a href="${escapeHtml(href)}" class="learning-list-link">
              <span class="learning-list-title">${escapeHtml(h.title)}</span>
              <span class="learning-list-sub">${escapeHtml(h.collection_label)} • Siri ${escapeHtml(h.series_no)} • ${pct}% dibaca</span>
            </a>
          </li>
        `;
      }).join('');

      cards.push(`
        <article class="learning-panel">
          <div class="learning-panel-header">
            <h3 class="learning-panel-title">🕒 Baru Dibaca</h3>
            <button type="button" class="learning-clear-btn" id="btn-clear-history">Kosongkan</button>
          </div>
          <ul class="learning-list">${recentItems}</ul>
        </article>
      `);
    }

    personalLearningGrid.innerHTML = cards.join('');

    personalLearningGrid.querySelectorAll('[data-remove-bm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        FL.removeBookmark(btn.dataset.removeBm);
        if (FP) FP.announce('Penanda buku dibuang.');
        renderPersonalLearning();
      });
    });

    const clearHistoryBtn = document.getElementById('btn-clear-history');
    if (clearHistoryBtn) {
      clearHistoryBtn.addEventListener('click', () => {
        FL.clearHistory();
        if (FP) FP.announce('Sejarah bacaan dikosongkan.');
        renderPersonalLearning();
      });
    }
  }

  // Sync collection metadata immediately BEFORE videos.json finishes loading
  updateCollectionMetadataUI();
  renderPersonalLearning();

  // Loading state
  videoGrid.innerHTML = `
    <div style="grid-column: 1/-1; text-align: center; padding: 48px; color: var(--text-muted);" role="status" aria-live="polite">
      <p>Sedang memuatkan senarai ceramah...</p>
    </div>
  `;

  // Fetch data
  const data = await API.getVideos();
  allVideos = data.videos || [];

  // Populate real collection counts
  FC.getAllCollections().forEach((col) => {
    const countEl = document.getElementById(`count-${col.id}`);
    if (countEl) {
      countEl.textContent = FC.getVideosForCollection(allVideos, col.id).length;
    }
  });

  async function renderPathways() {
    if (!pathwaysGrid) return;
    try {
      const res = await fetch('data/pathways.json', { cache: 'no-cache' });
      if (!res.ok) return;
      const data = await res.json();
      const pathways = data.pathways || [];
      const videoById = new Map(allVideos.map((v) => [v.video_id, v]));

      function draw() {
        pathwaysGrid.innerHTML = pathways.map((pw) => {
          const steps = (pw.lecture_ids || [])
            .map((id) => videoById.get(id))
            .filter(Boolean);
          if (steps.length === 0) return '';

          const totalReadMin = steps.reduce((acc, s) => acc + (s.reading_time_min || 5), 0);
          const doneCount = FL ? steps.filter((s) => FL.isLectureCompleted(s.video_id)).length : 0;
          const pct = Math.round((doneCount / steps.length) * 100);

          const stepsHtml = steps.map((s, idx) => {
            const done = FL ? FL.isLectureCompleted(s.video_id) : false;
            return `
              <li class="pathway-step${done ? ' is-done' : ''}">
                <button type="button" class="pathway-check-btn" data-toggle-done="${escapeHtml(s.video_id)}" aria-pressed="${done ? 'true' : 'false'}" aria-label="${done ? 'Tandakan belum selesai' : 'Tandakan selesai'}: ${escapeHtml(s.short_title)}">
                  ${done ? '✓' : (idx + 1)}
                </button>
                <a href="ceramah.html?id=${encodeURIComponent(s.video_id)}" class="pathway-step-link">
                  <span class="pathway-step-title">${escapeHtml(s.short_title)}</span>
                  <span class="pathway-step-meta">Siri ${escapeHtml(s.series_no)}${s.reading_time_min ? ` • ~${s.reading_time_min} min` : ''}</span>
                </a>
              </li>
            `;
          }).join('');

          return `
            <article class="pathway-card">
              <div class="pathway-card-top">
                <span class="collection-card-badge">${escapeHtml((pw.collections || [])[0] || 'Laluan Ilmu')}</span>
                <span class="pathway-time-meta">~${totalReadMin} min bacaan • ${doneCount}/${steps.length} selesai</span>
              </div>
              <h3 class="pathway-title">${escapeHtml(pw.title)}</h3>
              <p class="pathway-objective">${escapeHtml(pw.objective)}</p>
              <div class="progress-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Kemajuan laluan ${pct}%">
                <div class="progress-bar-fill" style="width: ${pct}%;"></div>
              </div>
              <ol class="pathway-steps">${stepsHtml}</ol>
            </article>
          `;
        }).join('');

        pathwaysGrid.querySelectorAll('[data-toggle-done]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (!FL) return;
            const done = FL.toggleLectureCompleted(btn.dataset.toggleDone);
            if (FP) FP.announce(done ? 'Kuliah ditandakan selesai.' : 'Tanda selesai dibuang.');
            draw();
          });
        });
      }

      draw();
    } catch (e) {}
  }

  renderExploreCollections();
  renderScholars();
  renderTopics();
  renderRecentlyAdded();
  renderPathways();
  applySeriesUI();
});

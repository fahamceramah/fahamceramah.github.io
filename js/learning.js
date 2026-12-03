/**
 * FahamCeramah - Personal Learning Features (Phase 5)
 * Client-side Bookmarks (lectures & sections), Reading History, Reading Progress,
 * Continue Reading, and Web Share API with desktop clipboard fallback.
 * All data stays strictly in the user's browser localStorage — no account or tracking.
 */
(function (global) {
  'use strict';

  const KEYS = {
    bookmarks: 'fahamceramah_bookmarks_v1',
    history: 'fahamceramah_history_v1',
    completedLectures: 'fahamceramah_completed_v1'
  };

  const MAX_HISTORY = 10;

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  function makeBookmarkKey(videoId, sectionId) {
    return sectionId ? `${videoId}#${sectionId}` : String(videoId);
  }

  function getBookmarks() {
    return readJson(KEYS.bookmarks, []);
  }

  function isBookmarked(videoId, sectionId) {
    const key = makeBookmarkKey(videoId, sectionId);
    return getBookmarks().some((b) => b.key === key);
  }

  function toggleBookmark(item) {
    const key = makeBookmarkKey(item.video_id, item.section_id || null);
    const list = getBookmarks();
    const idx = list.findIndex((b) => b.key === key);
    let saved = false;

    if (idx !== -1) {
      list.splice(idx, 1);
      saved = false;
    } else {
      list.unshift({
        key,
        video_id: item.video_id,
        title: item.title || '',
        series_no: item.series_no || '',
        collection_id: item.collection_id || '',
        collection_label: item.collection_label || '',
        scholar_short: item.scholar_short || '',
        section_id: item.section_id || null,
        section_title: item.section_title || null,
        tab: item.tab || null,
        saved_at: Date.now()
      });
      saved = true;
    }

    writeJson(KEYS.bookmarks, list);
    return saved;
  }

  function removeBookmark(key) {
    const list = getBookmarks().filter((b) => b.key !== key);
    writeJson(KEYS.bookmarks, list);
    return list;
  }

  function getHistory() {
    return readJson(KEYS.history, []);
  }

  function getLectureProgress(videoId) {
    return getHistory().find((h) => h.video_id === videoId) || null;
  }

  function recordVisit(entry) {
    if (!entry || !entry.video_id) return;
    const list = getHistory();
    const existing = list.find((h) => h.video_id === entry.video_id);
    const filtered = list.filter((h) => h.video_id !== entry.video_id);

    const merged = {
      video_id: entry.video_id,
      title: entry.title || (existing && existing.title) || '',
      series_no: entry.series_no != null ? entry.series_no : (existing && existing.series_no),
      collection_id: entry.collection_id || (existing && existing.collection_id) || '',
      collection_label: entry.collection_label || (existing && existing.collection_label) || '',
      scholar_short: entry.scholar_short || (existing && existing.scholar_short) || '',
      progress_pct: existing && typeof existing.progress_pct === 'number' ? existing.progress_pct : 0,
      last_tab: entry.last_tab || (existing && existing.last_tab) || 'tab-pantas',
      last_section_id: entry.last_section_id || (existing && existing.last_section_id) || null,
      last_section_title: entry.last_section_title || (existing && existing.last_section_title) || null,
      updated_at: Date.now()
    };

    filtered.unshift(merged);
    writeJson(KEYS.history, filtered.slice(0, MAX_HISTORY));
    return merged;
  }

  function updateProgress(videoId, patch) {
    if (!videoId) return;
    const list = getHistory();
    const idx = list.findIndex((h) => h.video_id === videoId);
    if (idx === -1) return;

    const item = Object.assign({}, list[idx], patch, { updated_at: Date.now() });
    if (typeof item.progress_pct === 'number') {
      item.progress_pct = Math.max(0, Math.min(100, Math.round(item.progress_pct)));
    }
    list.splice(idx, 1);
    list.unshift(item);
    writeJson(KEYS.history, list.slice(0, MAX_HISTORY));
  }

  function clearHistory() {
    writeJson(KEYS.history, []);
  }

  function getCompletedLectures() {
    return readJson(KEYS.completedLectures, []);
  }

  function isLectureCompleted(videoId) {
    if (getCompletedLectures().includes(videoId)) return true;
    const h = getLectureProgress(videoId);
    return !!(h && h.progress_pct >= 80);
  }

  function toggleLectureCompleted(videoId) {
    const list = getCompletedLectures();
    const idx = list.indexOf(videoId);
    let done = false;
    if (idx !== -1) {
      list.splice(idx, 1);
      done = false;
    } else {
      list.push(videoId);
      done = true;
    }
    writeJson(KEYS.completedLectures, list);
    return done;
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) {}

    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'absolute';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }

  async function shareOrCopy(payload) {
    const url = payload.url || window.location.href;
    const title = payload.title || document.title;
    const text = payload.text || title;

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return { method: 'share', ok: true };
      } catch (err) {
        if (err && err.name === 'AbortError') {
          return { method: 'cancelled', ok: false };
        }
      }
    }

    const copied = await copyText(url);
    return { method: 'copy', ok: copied };
  }

  function buildLectureUrl(videoId, options) {
    const params = new URLSearchParams();
    params.set('id', videoId);
    if (options && options.tab) params.set('tab', options.tab);
    const hash = options && options.sectionId ? `#${options.sectionId}` : '';
    return `ceramah.html?${params.toString()}${hash}`;
  }

  global.FahamLearning = {
    makeBookmarkKey,
    getBookmarks,
    isBookmarked,
    toggleBookmark,
    removeBookmark,
    getHistory,
    getLectureProgress,
    recordVisit,
    updateProgress,
    clearHistory,
    getCompletedLectures,
    isLectureCompleted,
    toggleLectureCompleted,
    copyText,
    shareOrCopy,
    buildLectureUrl
  };
})(window);

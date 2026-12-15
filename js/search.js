/**
 * FahamCeramah - Unified Client-Side Search Engine (Phase 3)
 * Zero-dependency weighted multi-field search with lazy-loaded build-time index,
 * Malay/punctuation normalisation, separate Arabic diacritic normalisation,
 * contextual snippets, and Quran/Hadith/Topic match attribution.
 */
(function (global) {
  'use strict';

  const ARABIC_DIACRITICS_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  const PUNCT_RE = /[^\p{L}\p{N}\s]+/gu;

  let indexMap = null;
  let indexPromise = null;

  function normalizeArabic(text) {
    if (!text) return '';
    return String(text)
      .replace(ARABIC_DIACRITICS_RE, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeText(text) {
    if (!text) return '';
    const arNorm = normalizeArabic(text);
    return arNorm
      .toLowerCase()
      .replace(PUNCT_RE, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function tokenize(query) {
    const norm = normalizeText(query);
    if (!norm) return [];
    return norm.split(' ').filter((tok) => tok.length >= 2 || /^\d+$/.test(tok));
  }

  function hasArabicChars(str) {
    return /[\u0600-\u06FF]/.test(str || '');
  }

  async function ensureIndex() {
    if (indexMap) return indexMap;
    if (indexPromise) return indexPromise;

    indexPromise = (async () => {
      try {
        const res = await fetch('data/search_index.json', { cache: 'no-cache' });
        if (res.ok) {
          const data = await res.json();
          const map = new Map();
          (data.entries || []).forEach((entry) => {
            map.set(entry.id, entry);
          });
          indexMap = map;
          return indexMap;
        }
      } catch (e) {
        console.warn('Search index unavailable, falling back to basic video metadata:', e);
      }
      indexMap = new Map();
      return indexMap;
    })();

    return indexPromise;
  }

  function buildSnippet(text, tokens, maxLen) {
    const clean = String(text || '').trim();
    if (!clean) return '';
    const limit = maxLen || 190;
    const lower = clean.toLowerCase();

    let bestPos = -1;
    for (let i = 0; i < tokens.length; i++) {
      const idx = lower.indexOf(tokens[i]);
      if (idx !== -1 && (bestPos === -1 || idx < bestPos)) {
        bestPos = idx;
      }
    }

    if (bestPos === -1 || bestPos < 60) {
      return clean.length > limit ? clean.slice(0, limit).trim() + '...' : clean;
    }

    const start = Math.max(0, bestPos - 55);
    const end = Math.min(clean.length, start + limit);
    const prefix = start > 0 ? '...' : '';
    const suffix = end < clean.length ? '...' : '';
    return prefix + clean.slice(start, end).trim() + suffix;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function highlightTerms(plainText, rawQuery) {
    const safe = escapeHtml(plainText);
    const tokens = tokenize(rawQuery).filter((t) => t.length >= 2 && !hasArabicChars(t));
    if (tokens.length === 0) return safe;

    const escaped = tokens
      .slice()
      .sort((a, b) => b.length - a.length)
      .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp(`(${escaped.join('|')})`, 'gi');
    return safe.replace(re, '<mark class="search-highlight">$1</mark>');
  }

  function findBestListMatch(items, tokens, normQuery) {
    if (!items || items.length === 0) return null;
    let best = null;
    let bestHits = 0;

    for (let i = 0; i < items.length; i++) {
      const raw = items[i];
      const norm = normalizeText(raw);
      if (normQuery && norm.includes(normQuery)) {
        return raw;
      }
      let hits = 0;
      for (let j = 0; j < tokens.length; j++) {
        if (norm.includes(tokens[j])) hits++;
      }
      if (hits > bestHits) {
        bestHits = hits;
        best = raw;
      }
    }
    return bestHits > 0 ? best : null;
  }

  /**
   * Unified search across lectures.
   * @param {string} rawQuery
   * @param {Array} videos - pool of videos to search
   * @param {Object} options - { category: 'all'|'quran'|'hadith'|'topic'|'scholar' }
   */
  async function search(rawQuery, videos, options) {
    const q = String(rawQuery || '').trim();
    if (!q) return [];

    const category = (options && options.category) || 'all';
    const idxMap = await ensureIndex();

    const normQuery = normalizeText(q);
    const tokens = tokenize(q);
    if (tokens.length === 0) return [];

    const isArabicQuery = hasArabicChars(q);
    const results = [];

    for (let i = 0; i < (videos || []).length; i++) {
      const v = videos[i];
      const extra = idxMap.get(v.video_id) || { tp: [], qr: [], hd: [], tm: [], ar: '' };

      const titleNorm = normalizeText(`${v.title || ''} ${v.short_title || ''} ${v.book_section || ''}`);
      const scholarNorm = normalizeText(`${v.speaker || ''} ${v.series_name || ''}`);
      const summaryNorm = normalizeText(`${v.summary_short || ''} ${(v.key_takeaways || []).join(' ')}`);
      const topicsNorm = normalizeText((extra.tp || []).join(' '));
      const quranNorm = normalizeText((extra.qr || []).join(' '));
      const hadithNorm = normalizeText((extra.hd || []).join(' '));
      const termsNorm = normalizeText((extra.tm || []).join(' '));
      const arNorm = extra.ar || '';

      // Category-scoped haystack check
      let combinedForCoverage = '';
      if (category === 'quran') {
        combinedForCoverage = `${quranNorm} ${titleNorm}`;
      } else if (category === 'hadith') {
        combinedForCoverage = `${hadithNorm} ${titleNorm}`;
      } else if (category === 'topic') {
        combinedForCoverage = `${topicsNorm} ${titleNorm} ${termsNorm}`;
      } else if (category === 'scholar') {
        combinedForCoverage = scholarNorm;
      } else {
        combinedForCoverage = `${titleNorm} ${scholarNorm} ${quranNorm} ${hadithNorm} ${topicsNorm} ${termsNorm} ${summaryNorm} ${arNorm}`;
      }

      // Require all tokens to match somewhere in the scoped representation
      let allMatched = true;
      for (let t = 0; t < tokens.length; t++) {
        if (!combinedForCoverage.includes(tokens[t])) {
          allMatched = false;
          break;
        }
      }
      if (!allMatched) continue;

      // Enforce strict category relevance when a specific category is chosen
      if (category === 'quran' && !tokens.some((t) => quranNorm.includes(t))) continue;
      if (category === 'hadith' && !tokens.some((t) => hadithNorm.includes(t))) continue;
      if (category === 'topic' && !tokens.some((t) => topicsNorm.includes(t) || termsNorm.includes(t))) continue;

      // Compute weighted relevance score
      let score = 0;
      const addFieldScore = (fieldNorm, weight) => {
        if (!fieldNorm) return 0;
        let pts = 0;
        if (normQuery.length >= 3 && fieldNorm.includes(normQuery)) {
          pts += weight * 2.2;
        }
        for (let t = 0; t < tokens.length; t++) {
          if (fieldNorm.includes(tokens[t])) pts += weight;
        }
        return pts;
      };

      score += addFieldScore(titleNorm, 10);
      score += addFieldScore(quranNorm, 9);
      score += addFieldScore(hadithNorm, 8);
      score += addFieldScore(topicsNorm, 7);
      score += addFieldScore(scholarNorm, 6);
      score += addFieldScore(termsNorm, 5);
      score += addFieldScore(summaryNorm, 4);
      if (isArabicQuery) {
        score += addFieldScore(arNorm, 10);
      }

      // Build concrete attribution match badges
      const matchBadges = [];
      const quranMatch = findBestListMatch(extra.qr, tokens, normQuery);
      if (quranMatch) matchBadges.push({ kind: 'quran', label: `Al-Quran: ${quranMatch}` });

      const hadithMatch = findBestListMatch(extra.hd, tokens, normQuery);
      if (hadithMatch) matchBadges.push({ kind: 'hadith', label: `Hadis: ${hadithMatch}` });

      const topicMatch = findBestListMatch(extra.tp, tokens, normQuery);
      if (topicMatch && matchBadges.length < 2) {
        matchBadges.push({ kind: 'topic', label: `Topik: ${topicMatch}` });
      }

      if (isArabicQuery && tokens.every((t) => arNorm.includes(t)) && matchBadges.length < 2) {
        matchBadges.push({ kind: 'arabic', label: 'Padanan Teks Arab (Dalil)' });
      }

      const excerptText = buildSnippet(v.summary_short || (v.key_takeaways || [])[0] || '', tokens, 185);

      results.push({
        video: v,
        score,
        matchBadges: matchBadges.slice(0, 2),
        excerptHtml: highlightTerms(excerptText, q)
      });
    }

    results.sort((a, b) => b.score - a.score);
    return results;
  }

  global.FahamSearch = {
    ensureIndex,
    normalizeArabic,
    normalizeText,
    tokenize,
    highlightTerms,
    search
  };
})(window);

/**
 * FahamCeramah - Islamic Content Integrity & Source Attribution Module (Phase 4)
 * Adapts existing and future lecture JSONs into a structured attribution model
 * without altering religious content or inventing unverified references/gradings.
 */
(function (global) {
  'use strict';

  const CONTENT_STATUSES = {
    pending_review: {
      id: 'pending_review',
      label: 'Menunggu Semakan',
      tone: 'pending',
      description: 'Ringkasan ini masih menunggu semakan manual penuh. Sila rujuk rakaman kuliah asal untuk kepastian.'
    },
    reviewed: {
      id: 'reviewed',
      label: 'Telah Disemak',
      tone: 'reviewed',
      description: 'Kandungan dan rujukan telah disemak berbanding rakaman kuliah asal.'
    },
    needs_correction: {
      id: 'needs_correction',
      label: 'Perlu Pembetulan',
      tone: 'warning',
      description: 'Kandungan ini ditandakan untuk semakan dan pembetulan rujukan.'
    },
    published: {
      id: 'published',
      label: 'Diterbitkan',
      tone: 'published',
      description: 'Kandungan telah disemak dan diterbitkan untuk bacaan umum.'
    }
  };

  const CONTENT_ORIGINS = {
    editorial_summary: {
      id: 'editorial_summary',
      label: 'Ringkasan Editorial',
      note: 'Disusun sebagai bahan bacaan pendidikan daripada kuliah asal — bukan fatwa.'
    },
    scholar_explanation: {
      id: 'scholar_explanation',
      label: 'Huraian Penceramah',
      note: 'Ringkasan huraian berdasarkan penyampaian penceramah dalam kuliah asal.'
    },
    quran_evidence: {
      id: 'quran_evidence',
      label: 'Dalil Al-Quran',
      note: 'Ayat Al-Quran yang disebut dalam kuliah.'
    },
    hadith_evidence: {
      id: 'hadith_evidence',
      label: 'Dalil Hadis',
      note: 'Matan dan rujukan hadis sebagaimana disebut dalam kuliah.'
    },
    editorial_note: {
      id: 'editorial_note',
      label: 'Nota Editorial',
      note: 'Catatan tambahan oleh penyusun bagi konteks bacaan.'
    }
  };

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
    return '';
  }

  /**
   * Conservatively parses Surah name, Surah number, and Ayah number ONLY if explicitly present.
   * Never invents missing Surah or Ayah numbers.
   */
  function normalizeQuranReference(ref) {
    const rawRef = (ref.reference || '').trim();
    let surahName = ref.surah_name || null;
    let surahNumber = ref.surah_number != null ? ref.surah_number : null;
    let ayahNumber = ref.ayah_number != null ? ref.ayah_number : null;

    if ((!surahName || !surahNumber || !ayahNumber) && rawRef) {
      // Example: "Surah Al-Baqarah 2:255" or "Surah Al-Lail 92:1-4"
      const m = rawRef.match(/^(?:Surah\s+)?(.+?)\s+(\d+):([\d\-–,\s]+)$/i);
      if (m) {
        if (!surahName) surahName = m[1].trim();
        if (surahNumber == null) surahNumber = parseInt(m[2], 10);
        if (ayahNumber == null) ayahNumber = m[3].trim();
      }
    }

    return {
      type: 'quran',
      reference: rawRef,
      surah_name: surahName,
      surah_number: surahNumber,
      ayah_number: ayahNumber,
      text_ar: ref.text_ar || '',
      text_ms: ref.text_ms || '',
      source_attribution: ref.source_book || 'Al-Quran Al-Karim',
      narrator: ref.narrator || '',
      grade: ref.grade || '',
      lecture_timestamp: ref.lecture_timestamp || ref.timestamp || null
    };
  }

  /**
   * Normalizes Hadith reference, strictly separating attribution from authentication/grading.
   * Never fabricates a grading if absent.
   */
  function normalizeHadithReference(ref) {
    const grade = (ref.grade || '').trim();
    return {
      type: 'hadith',
      reference: (ref.reference || '').trim(),
      collection: ref.collection || ref.source_book || '',
      kitab: ref.kitab || null,
      bab: ref.bab || null,
      hadith_number: ref.hadith_number || null,
      edition: ref.edition || null,
      narrator: (ref.narrator || '').trim(),
      source_book: (ref.source_book || '').trim(),
      text_ar: ref.text_ar || '',
      text_ms: ref.text_ms || '',
      grade: grade || null,
      grading_source: ref.grading_source || null,
      lecture_timestamp: ref.lecture_timestamp || ref.timestamp || null,
      needs_grade_review: !grade
    };
  }

  /**
   * Normalizes an existing or future lecture JSON into the structured attribution model.
   * Existing lectures without an explicit `content_status` default to `pending_review`.
   */
  function normalizeLectureMetadata(v, collection) {
    const rawStatus = v.content_status && CONTENT_STATUSES[v.content_status]
      ? v.content_status
      : 'pending_review';
    const statusObj = CONTENT_STATUSES[rawStatus];

    const quranList = [];
    const hadithList = [];

    if (v.references && (Array.isArray(v.references.quran) || Array.isArray(v.references.hadith))) {
      (v.references.quran || []).forEach((r) => quranList.push(normalizeQuranReference(r)));
      (v.references.hadith || []).forEach((r) => hadithList.push(normalizeHadithReference(r)));
    } else {
      (v.religious_references || []).forEach((r) => {
        if ((r.type || '').toLowerCase() === 'quran') {
          quranList.push(normalizeQuranReference(r));
        } else {
          hadithList.push(normalizeHadithReference(r));
        }
      });
    }

    return {
      id: v.id || v.video_id || '',
      title: v.title || '',
      scholar: v.scholar || v.speaker || (collection ? collection.scholar : ''),
      collection: v.collection || v.series_name || (collection ? collection.seriesName : ''),
      book: v.book || (collection ? collection.bookTitle : v.series_name || ''),
      chapter: v.chapter || v.book_section || '',
      source_url: v.source_url || v.youtube_url || '',
      lecture_number: v.lecture_number != null ? v.lecture_number : (v.series_no != null ? v.series_no : null),
      duration_sec: v.duration != null ? v.duration : (v.duration_sec || null),
      date_recorded: v.date_recorded || null,
      date_added: v.date_added || null,
      content_status: rawStatus,
      statusInfo: statusObj,
      rights_holder: (collection && collection.rightsHolder) || v.speaker || 'Penceramah & Penerbit Asal',
      permission_status: v.permission_status || (collection && collection.permissionStatus) || 'verification_required',
      editorial_notes: Array.isArray(v.editorial_notes) ? v.editorial_notes : (v.editorial_notes ? [v.editorial_notes] : []),
      references: {
        quran: quranList,
        hadith: hadithList
      }
    };
  }

  function renderOriginTag(originKey) {
    const origin = CONTENT_ORIGINS[originKey];
    if (!origin) return '';
    return `<span class="origin-badge origin-${escapeHtml(origin.id)}" title="${escapeHtml(origin.note)}">${escapeHtml(origin.label)}</span>`;
  }

  function renderSourceAttributionCard(meta) {
    const FC = global.FahamCollections;
    const formattedDate = meta.date_recorded && FC ? FC.formatMalayDate(meta.date_recorded) : '';
    const permText = meta.permission_status === 'permission_granted'
      ? 'Kebenaran penerbitan didokumenkan'
      : 'Sumber kuliah awam — semakan kebenaran hak cipta dalam proses';

    const safeSourceUrl = safeExternalUrl(meta.source_url);

    return `
      <aside class="integrity-card" aria-label="Maklumat Sumber dan Integriti Kandungan">
        <div class="integrity-card-top">
          <div class="integrity-title-row">
            <span class="integrity-heading">🛡️ Sumber &amp; Integriti Kandungan</span>
            <span class="review-status-pill status-${escapeHtml(meta.statusInfo.tone)}" title="${escapeHtml(meta.statusInfo.description)}">
              Status Semakan: ${escapeHtml(meta.statusInfo.label)}
            </span>
          </div>
          <p class="integrity-status-note">${escapeHtml(meta.statusInfo.description)}</p>
        </div>

        <dl class="integrity-meta-grid">
          <div>
            <dt>Penceramah</dt>
            <dd>${escapeHtml(meta.scholar)}</dd>
          </div>
          <div>
            <dt>Kitab / Koleksi</dt>
            <dd>${escapeHtml(meta.book)}</dd>
          </div>
          ${meta.chapter ? `
            <div>
              <dt>Bab / Bahagian</dt>
              <dd>${escapeHtml(meta.chapter)}</dd>
            </div>
          ` : ''}
          ${formattedDate ? `
            <div>
              <dt>Tarikh Rakaman</dt>
              <dd>${escapeHtml(formattedDate)}</dd>
            </div>
          ` : ''}
          <div>
            <dt>Pemilik Hak Cipta Asal</dt>
            <dd>${escapeHtml(meta.rights_holder)}</dd>
          </div>
          <div>
            <dt>Status Kebenaran</dt>
            <dd>${escapeHtml(permText)}</dd>
          </div>
        </dl>

        <div class="editorial-notice-box">
          ${renderOriginTag('editorial_note')}
          <span>
            FahamCeramah ialah bahan rujukan pendidikan, <strong>bukan platform fatwa</strong>.
            ${safeSourceUrl ? `Sila rujuk <a href="${escapeHtml(safeSourceUrl)}" target="_blank" rel="noopener noreferrer">rakaman kuliah asal ↗</a> untuk konteks penuh penyampaian penceramah.` : ''}
          </span>
        </div>
      </aside>
    `;
  }

  global.FahamIntegrity = {
    CONTENT_STATUSES,
    CONTENT_ORIGINS,
    normalizeQuranReference,
    normalizeHadithReference,
    normalizeLectureMetadata,
    renderOriginTag,
    renderSourceAttributionCard
  };
})(window);

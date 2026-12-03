# FahamCeramah — Agent Implementation Tracker (`agentodo.md`)

**Branch:** `feature01`  
**Roadmap Source:** `improve.md`

---

## Current Architecture & Content Structure Summary

- **Hosting / Stack:** Static GitHub Pages site using vanilla HTML5, CSS3, and ES6+ JavaScript (zero frontend frameworks; optional local FastAPI fallback in `backend/`).
- **Entry Pages:**
  - `index.html` — Homepage, collection switcher (desktop/tablet grid + mobile `<dialog>` pocket sheet), discovery sections (Explore Collections, Browse by Scholar, Browse by Topic, Recently Added, About), and search.
  - `ceramah.html` — Dedicated reading page with collapsible YouTube player, 5 tabs (Ringkasan Pantas, Bacaan Penuh, Topik & Cap Masa, Dalil & Hadis, Glosari Istilah), sticky mobile reading controls, and Markdown export.
- **JavaScript Modules:**
  - `js/collections.js` — Single source of truth for collection metadata, scholar aggregation, topic discovery, and Malay date formatting.
  - `js/api.js` — Data loader for `data/videos.json`, `data/summaries/<video_id>.json`, and `data/stats.json` (with `/api/*` fallback).
  - `js/app.js` — Homepage controller.
  - `js/ceramah.js` — Reading page controller.
- **Stylesheets:**
  - `css/main.css` — Design tokens, typography, Arabic RTL styling, homepage discovery & reading prose layout.
  - `css/accessibility.css` — Screen-reader utilities, focus-visible indicators, Sepia & Dark themes, `prefers-reduced-motion`, and Print stylesheet.
  - `css/responsive.css` — Reading page components, sticky bottom bar, and responsive breakpoints.
- **Data Structures (Preserved Untouched):**
  - `data/videos.json` (518 lectures across 4 collections: Bulughul Maram [270], Kitab Riyadush Shalihin [167], Tafsir Al-Fatihah & Al-Baqarah [55], Tafsir Juz Amma [26]).
  - `data/summaries/<video_id>.json` — Full lecture data (`summary.short`, `summary.detailed`, `summary.key_takeaways`, `topics`, `religious_references`, `terminology`, `faq`).
  - `data/stats.json` — Aggregate statistics.

---

## Phase 1 — Foundation (Critical)

- [x] Inspect existing repository.
- [x] Document current architecture.
- [x] Identify existing content structures.
- [x] Fix collection state inconsistencies (single source of truth in `js/collections.js`; immediate sync on load).
- [x] Fix collection-specific introductions, about integrity text, and footer disclaimers.
- [x] Improve homepage information hierarchy (Hero, Explore Collections, Active Collection, Browse by Scholar, Browse by Topic, Recently Added, About).
- [x] Improve responsive layouts across desktop, tablet, and mobile.
- [x] Improve reading typography (760px reading measure, 1.82 line-height, semantic section headings without modifying religious text).
- [x] Fix Arabic RTL presentation (`dir="rtl" lang="ar"`, `unicode-bidi: isolate`, diacritic-friendly line-height, Quran vs Hadith labels, removed unsafe default `'Sahih'` grade fallback).

---

## Phase 2 — Reading and Accessibility (High)

- [x] Enhanced desktop & mobile reading toolbar (increase/decrease/reset font size, Light/Dark/Sepia buttons, copy article link, print).
- [x] Table of contents for longer articles (auto-generated from section headings when >= 3 headings, active section highlight via IntersectionObserver, collapsible mobile `<details>` TOC).
- [x] Optional accessibility settings panel (`<dialog>` across homepage and reading page: font size, reading theme, line spacing, reduced animations, reset).
- [x] Full keyboard navigation improvements (WAI-ARIA roving tabindex + ArrowLeft/ArrowRight/Home/End for collection tabs and lecture tabs, focus management on TOC jumps).
- [x] Screen-reader improvements (`aria-live="polite"` announcements, `aria-controls`/`aria-labelledby` tab relationships, Quran vs. Hadith labels).
- [x] Clean print stylesheet (hides toolbars, TOC, dialogs, video bar, navigation; preserves article title, attribution, Arabic text, references, and content).
- [ ] Formal browser accessibility testing (Lighthouse, axe DevTools, WAVE, screen-reader verification).

---

## Phase 3 — Search and Discovery (High)

- [x] Evaluate MiniSearch vs FlexSearch (MiniSearch preferred for field weights/BM25 over FlexSearch; implemented a zero-dependency MiniSearch-style weighted multi-field scorer in `js/search.js` paired with build-time `data/search_index.json` via `scripts/build_search_index.py` for offline & GitHub Pages reliability with zero external CDN dependencies).
- [x] Build compact search index (`data/search_index.json`, 518 entries, lazy-loaded on first search) covering topics, lecture titles, scholars, collections, Quran references, Hadith references, glossary terms, and normalised Arabic text.
- [x] Implement unified cross-collection search with category filters (`Semua`, `Al-Quran`, `Hadis`, `Topik`, `Penceramah`), contextual highlighted snippets, source context, and Quran/Hadith/Topic match badges.
- [x] Add case-insensitive, whitespace, punctuation, and separate Arabic diacritic normalisation (without modifying displayed religious content) + clear button + no-results handling.

---

## Phase 4 — Content Integrity (Critical)

- [x] Review and extend lecture metadata schema via runtime adapter (`js/integrity.js`) supporting `content_status`, structured `references.quran` and `references.hadith`, `source_url`, `date_added`, `editorial_notes`, and `permission_status` with full backwards compatibility.
- [x] Implement source attribution card (`Maklumat Sumber & Integriti Kandungan`) on lecture pages and in Markdown export.
- [x] Implement Quran reference metadata (Surah name, Surah number, Ayah number parsed conservatively only when present; never fabricated) and Hadith reference metadata (strict separation of attribution vs. authentication/grading; never inventing gradings).
- [x] Visually distinguish content origins (`Ringkasan Editorial`, `Huraian Penceramah`, `Dalil Al-Quran`, `Dalil Hadis`, `Nota Editorial`).
- [x] Add content review states (`pending_review`, `reviewed`, `needs_correction`, `published`); all existing unreviewed lectures default transparently to `pending_review` (`Menunggu Semakan`).
- [x] Document copyright and permission status for all collections in `CONTENT_RIGHTS.md` and `js/collections.js` (`verification_required`).

---

## Phase 5 — Personal Learning Features (Medium)

- [x] Bookmarks for lectures and individual sections (`js/learning.js`, stored in `localStorage`, no account required).
- [x] Reading history & recently viewed lectures (`Pembelajaran Anda` hub on homepage, with clear-history option).
- [x] Reading progress bar (`ceramah.html`), scroll progress tracking (`0%–100%`), last visited section tracking, and Continue Reading card with deep-link restoration (`?tab=...#sec-...`).
- [x] Share functionality (native Web Share API with desktop clipboard fallback + individual section URL sharing).

---

## Phase 6 — Knowledge Explorer, Pathways, SEO & PWA (Future)

- [x] Dalil Explorer (`dalil.html`, `js/dalil.js`, `scripts/build_dalil_index.py`, `data/dalil_index.json` — 482 Quran refs & 564 Hadith refs strictly backed by explicit lecture citations).
- [x] Related lecture discovery (sequential previous/next lectures within the same collection on `ceramah.html`).
- [x] Curated Learning Pathways (`data/pathways.json`, `#laluan-ilmu` on homepage with real reading times and `localStorage` completion tracking).
- [x] SEO & PWA enhancements (`manifest.json`, network-first `sw.js` with safe cache invalidation, `robots.txt`, `sitemap.xml` via `scripts/build_seo.py`, Open Graph, Canonical URLs, and dynamic Article JSON-LD on `ceramah.html`).

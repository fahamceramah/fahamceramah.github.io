# FahamCeramah — Improvement & Development Roadmap

**Project:** https://fahamceramah.github.io/  
**Document:** improve.md  
**Objective:** Improve UI/UX, accessibility, Islamic content integrity, search, discoverability and long-term maintainability.

---

# 1. PROJECT VISION

FahamCeramah aims to make Islamic knowledge accessible through structured, searchable and properly referenced lecture materials.

Primary objectives:

1. Make Islamic lectures accessible to people who prefer reading or have hearing difficulties.
2. Preserve knowledge from Islamic lectures in an organised format.
3. Make Quranic verses, Hadith and Islamic topics discoverable.
4. Provide a comfortable reading experience across desktop, tablet and mobile.
5. Maintain accurate attribution to original scholars and sources.
6. Build a lightweight Islamic educational platform that works without an expensive backend.

### Brand positioning

**FahamCeramah — Ilmu Tanpa Halangan**

A platform for discovering and understanding Islamic knowledge through structured lecture materials.

Important: FahamCeramah is an educational resource, not a fatwa platform. It must not present editorial summaries or AI-generated explanations as authoritative religious rulings.

---

# 2. IMPORTANT DEVELOPMENT RULES

Before implementing anything:

- Inspect the existing repository and understand its architecture.
- Inspect all existing HTML, CSS, JavaScript and JSON files.
- Identify the current collection and lecture data structures.
- Understand how collection switching currently works.
- Identify existing functionality before changing anything.
- Preserve all existing lecture content.
- Preserve existing Quranic verses, Hadith and scholarly explanations.
- Do not rewrite, paraphrase or modify religious content without explicit approval.
- Do not invent Quranic references, Hadith references, grading or scholarly statements.
- Do not introduce unnecessary dependencies.
- Do not introduce React, Vue, Angular or Tailwind.
- Prefer vanilla HTML, CSS and JavaScript.
- Maintain GitHub Pages compatibility.
- Avoid introducing backend requirements.
- Keep the application lightweight and mobile-first.

**Critical:** UI improvements must never compromise the accuracy or integrity of existing Islamic content.

---

# 3. PRIORITY 1 — HOMEPAGE AND COLLECTION CONSISTENCY

## 3.1 Fix collection state management

There is a potential inconsistency between the selected collection, homepage introduction and disclaimer.

Investigate and fix this.

The selected collection must be the single source of truth for:

- Collection title.
- Scholar name.
- Book title.
- Collection description.
- Lecture count.
- Search placeholder.
- Introduction.
- Relevant attribution information.

When visitors switch collections, all relevant interface information must update.

Do not display information belonging to another collection.

## 3.2 Improve homepage layout

Introduce a more discovery-oriented homepage.

Suggested structure:

### Section A — Hero

Display:

FAHAMCERAMAH

Ilmu Tanpa Halangan

Short description:

"Discover Islamic knowledge through structured, searchable and accessible lecture materials."

Include a prominent search interface.

### Section B — Explore Collections

Display available collections using responsive cards.

Existing collections should include:

- Riyadus Shalihin — Dr. Firanda Andirja
- Al-Fatihah & Al-Baqarah — Dr. Firanda Andirja
- Tafsir Juz Amma — Dr. Firanda Andirja
- Bulughul Maram — Dr. MAZA

Use the existing collection data as the source of truth.

Each card should display:

- Collection name.
- Scholar.
- Short description.
- Number of available lectures.
- Explore button.

Do not fabricate collection statistics.

### Section C — Browse by Scholar

Allow users to discover collections by scholar.

Avoid duplicating collection information manually.

Generate scholar listings from collection metadata.

### Section D — Browse by Topic

Introduce topic discovery.

Suggested initial topics:

- Tauhid
- Akhlak
- Solat
- Sabar
- Iman
- Akhirat
- Jannah
- Neraka

Only display topics that actually have associated content.

### Section E — Recently Added

Display recently added lecture materials.

Use actual publication or addition dates.

Do not invent dates.

### Section F — About FahamCeramah

Explain:

- Project purpose.
- Accessibility mission.
- Educational nature.
- Source attribution principles.
- Limitations and disclaimers.

---

# 4. PRIORITY 2 — READING EXPERIENCE

The reading interface is the most important part of FahamCeramah.

Readers may spend considerable time studying individual lectures.

Improve readability without changing the underlying religious content.

## 4.1 Typography

Implement:

- Comfortable reading width.
- Appropriate Malay typography.
- Consistent heading hierarchy.
- Comfortable paragraph spacing.
- Readable font sizes.
- Appropriate line height.
- Clear distinction between headings, quotations and explanations.

Suggested defaults:

- Article width: 720–820px.
- Body font: 17–19px desktop.
- Mobile font: 16–18px.
- Line height: 1.7–1.9.

These are starting values, not mandatory fixed dimensions.

## 4.2 Reading controls

Introduce a compact reading toolbar.

Features:

- Increase font size.
- Decrease font size.
- Reset typography.
- Light mode.
- Dark mode.
- Sepia mode.
- Copy article link.
- Print article.

Persist user preferences using localStorage.

Ensure preferences do not interfere with browser accessibility settings.

## 4.3 Arabic typography

Arabic text deserves special attention.

Requirements:

- Proper RTL rendering.
- Suitable Arabic font.
- Correct Arabic punctuation.
- Correct diacritic rendering.
- Adequate Arabic line height.
- Separation between Arabic and Malay paragraphs.
- Proper bidirectional text handling.

Use semantic HTML and appropriate `dir="rtl"` attributes.

Avoid applying RTL to entire articles containing mixed Malay and Arabic text.

Never modify Quranic Arabic text merely to improve visual appearance.

## 4.4 Table of contents

For longer articles:

- Generate a table of contents from existing headings.
- Allow navigation to individual sections.
- Highlight the current section where practical.
- Provide a collapsible mobile version.

Do not introduce unnecessary navigation for short articles.

---

# 5. PRIORITY 3 — SEARCH ENGINE

Search should become one of FahamCeramah's strongest features.

## 5.1 Search categories

Support searching across:

1. Topics.
2. Lecture titles.
3. Scholars.
4. Collections.
5. Quran references.
6. Hadith references.

Examples:

- Tauhid
- Al-Baqarah 255
- Riyadus Shalihin
- Bulughul Maram
- Dr. Firanda Andirja
- Hari Kiamat

## 5.2 Search implementation

Evaluate:

- MiniSearch
- FlexSearch

Choose one.

Requirements:

- Lightweight.
- Works on GitHub Pages.
- No backend dependency.
- Supports Malay text.
- Fast enough for larger collections.
- Supports searching lecture content.
- Provides relevant search snippets.

Do not load the entire content library unnecessarily if it becomes large.

Consider generating a search index during development or build time.

## 5.3 Search result presentation

Each result should display:

- Lecture title.
- Collection.
- Scholar.
- Relevant excerpt.
- Matching topic or reference.
- Link to the original article.

Clearly identify where the result originated.

Avoid displaying isolated paragraphs without context.

## 5.4 Search quality

Implement:

- Case-insensitive searching.
- Whitespace normalisation.
- Basic punctuation normalisation.
- Arabic text search where practical.
- Empty search handling.
- No-results message.
- Clear search button.

Do not remove Arabic diacritics from displayed religious content just to improve search.

Search normalisation must operate on a separate searchable representation.

---

# 6. PRIORITY 4 — ISLAMIC CONTENT INTEGRITY

This is a critical requirement.

FahamCeramah must distinguish original scholarly explanations from editorial material.

## 6.1 Source attribution

Every lecture should support the following metadata:

```json
{
  "id": "lecture-example",
  "title": "Lecture Title",
  "scholar": "Scholar Name",
  "collection": "Collection Name",
  "book": "Original Book",
  "chapter": "Chapter Name",
  "source_url": "",
  "lecture_number": null,
  "duration": null,
  "date_added": null,
  "content_status": "pending_review",
  "references": {
    "quran": [],
    "hadith": []
  }
}
```

Adapt this structure to the existing architecture.

Do not break existing content compatibility.

## 6.2 Distinguish content origins

Visually distinguish:

- Original lecture content.
- Scholar's explanation.
- Quranic evidence.
- Hadith evidence.
- Editorial notes.
- Additional references.

Readers must be able to identify whether a statement originated from the lecture or was added editorially.

## 6.3 Quran references

Where references are available, support:

- Surah name.
- Surah number.
- Ayah number.
- Original Arabic.
- Translation.
- Source attribution.

Never generate missing Quranic references automatically.

Do not silently correct or replace existing references.

Flag questionable references for human review.

## 6.4 Hadith references

Support:

- Original Arabic text, where available.
- Translation.
- Hadith collection.
- Kitab.
- Bab.
- Hadith number.
- Grading, where verified.
- Grading source.
- Original lecture timestamp, where available.

Important distinctions:

- Hadith attribution.
- Hadith authentication.
- Scholar's explanation.
- Editorial commentary.

These must not be conflated.

Do not invent Hadith gradings.

A Hadith numbering system may differ between editions. Allow edition/source information where necessary.

## 6.5 Content review status

Introduce the following internal states:

- Pending review.
- Reviewed.
- Needs correction.
- Published.

Do not automatically mark existing content as reviewed.

The status should be transparent where displaying it would help readers.

## 6.6 Copyright and permission

Document the source and permission status of lecture materials.

Do not assume that publicly available YouTube lectures automatically permit unrestricted reproduction or derivative distribution.

Do not remove existing content as part of this task.

Flag materials requiring permission verification.

---

# 7. PRIORITY 5 — ACCESSIBILITY

Accessibility is central to FahamCeramah's identity.

Target: WCAG 2.2 AA.

Do not claim compliance without testing.

## 7.1 Requirements

Implement:

- Semantic HTML.
- Correct heading hierarchy.
- Keyboard navigation.
- Visible focus indicators.
- Accessible buttons.
- Accessible form labels.
- Appropriate ARIA attributes.
- Screen-reader-friendly search.
- Sufficient colour contrast.
- Responsive zoom support.
- Reduced-motion support.
- Accessible navigation menus.

## 7.2 Accessibility settings

Introduce an optional settings panel.

Allow users to configure:

- Font size.
- Reading theme.
- Line spacing.
- Reduced animations.

Do not create an overly complicated settings interface.

## 7.3 Testing

Use:

- Lighthouse.
- axe DevTools.
- WAVE.
- Keyboard-only testing.
- Screen-reader testing.

Test mobile and desktop layouts.

Pay particular attention to Arabic and mixed-direction text.

---

# 8. PRIORITY 6 — USER EXPERIENCE FEATURES

Implement these progressively.

## 8.1 Bookmarks

Allow users to bookmark:

- Lectures.
- Articles.
- Individual sections.

Use localStorage initially.

No account system required.

## 8.2 Reading progress

Support:

- Recently opened lectures.
- Continue reading.
- Reading progress.
- Last visited section.

Avoid collecting unnecessary personal information.

## 8.3 Share functionality

Support:

- Copy article URL.
- Share individual section URLs.
- Native Web Share API where supported.

Provide a fallback for desktop browsers.

## 8.4 Print support

Create a clean print stylesheet.

Hide:

- Navigation.
- Search controls.
- Settings buttons.
- Unnecessary decorative elements.

Preserve:

- Article title.
- Scholar attribution.
- Original references.
- Arabic text.
- Article content.

---

# 9. PRIORITY 7 — DALIL EXPLORER

This is a future major feature.

Build a connected discovery system for Quranic verses, Hadith and lecture materials.

Example:

User opens Al-Baqarah 255.

Display:

- Arabic ayah.
- Translation.
- Surah and ayah reference.
- Related lecture materials.
- Related Hadith, where verified.
- Relevant scholarly explanations.

Each relationship must be backed by actual source data.

Do not infer religious relationships automatically and present them as established scholarly conclusions.

Use explicitly curated relationships initially.

Potential future architecture:

```text
Quran
  |
  +-- Surah
  |     |
  |     +-- Ayah
  |
  +-- Tafsir references
         |
         +-- Lecture
                |
                +-- Scholar
                |
                +-- Book
                |
                +-- Related Hadith
```

The initial implementation should remain simple.

Do not build a complicated graph database.

Structured JSON is sufficient for the current project.

---

# 10. PRIORITY 8 — LEARNING PATHWAYS

Introduce guided learning experiences using existing content.

Potential pathways:

1. Understanding Surah Al-Fatihah.
2. Foundations of Tawhid.
3. Introduction to Riyadus Shalihin.
4. Introduction to Bulughul Maram.
5. Understanding the Hereafter.

Each pathway should contain:

- Learning objective.
- Recommended lecture sequence.
- Relevant collections.
- Estimated reading time, if available.
- Completion tracking.

Only use existing verified content.

Do not create new religious lessons or interpretations as part of this implementation.

---

# 11. PERFORMANCE AND TECHNICAL QUALITY

The project must remain lightweight.

## Requirements

- GitHub Pages compatibility.
- No mandatory backend.
- No unnecessary JavaScript frameworks.
- No unnecessary external APIs.
- Lazy loading where appropriate.
- Efficient search indexing.
- Optimised images.
- Minimal external dependencies.
- Responsive layouts.
- PWA support where practical.

## PWA

Consider:

- Web app manifest.
- Service worker.
- Offline homepage.
- Offline access to previously cached lectures.
- Appropriate cache invalidation.

Do not cache the entire content library by default if it becomes large.

Ensure updated religious content does not remain indefinitely stale in offline caches.

---

# 12. SEO AND DISCOVERABILITY

Implement:

- Unique page titles.
- Meta descriptions.
- Canonical URLs.
- Open Graph metadata.
- Twitter/X card metadata.
- Semantic headings.
- Descriptive internal links.
- Sitemap.xml.
- robots.txt.

Each lecture should have its own shareable URL.

Where appropriate, use structured data for articles.

Do not use misleading religious authority claims in SEO metadata.

Avoid generating duplicate pages for the same content.

---

# 13. DESIGN DIRECTION

The visual identity should communicate:

- Knowledge.
- Calmness.
- Clarity.
- Trust.
- Accessibility.
- Islamic educational purpose.

Suggested visual direction:

- Clean and minimalist.
- Comfortable reading surfaces.
- Subtle Islamic geometric patterns.
- Restrained decorative elements.
- Excellent typography.
- Clear visual hierarchy.
- Responsive cards.
- Consistent spacing.

Avoid:

- Excessive animations.
- Excessive gradients.
- Overcrowded interfaces.
- Unnecessary decorative Arabic calligraphy.
- Excessively small typography.
- Excessive colours.

The reading experience should take priority over visual decoration.

Do not blindly redesign the existing interface. Inspect it first and preserve components that already work well.

---

# 14. IMPLEMENTATION PHASES

Do not attempt everything in one implementation.

Work incrementally.

## Phase 1 — Foundation

Priority: Critical

- [ ] Inspect existing repository.
- [ ] Document current architecture.
- [ ] Identify existing content structures.
- [ ] Fix collection state inconsistencies.
- [ ] Fix collection-specific introductions.
- [ ] Improve homepage information hierarchy.
- [ ] Improve responsive layouts.
- [ ] Improve reading typography.
- [ ] Fix Arabic RTL presentation.

Acceptance criteria:

Existing features continue working.

All existing religious content remains unchanged.

Collection switching displays consistent information.

## Phase 2 — Reading and Accessibility

Priority: High

- [ ] Reading toolbar.
- [ ] Light/dark/sepia themes.
- [ ] Font-size controls.
- [ ] Print stylesheet.
- [ ] Keyboard navigation.
- [ ] Screen-reader improvements.
- [ ] Accessibility testing.
- [ ] Mobile reading improvements.

Acceptance criteria:

Readers can comfortably use the website on desktop, tablet and mobile.

Core functionality works without a mouse.

## Phase 3 — Search and Discovery

Priority: High

- [ ] Evaluate MiniSearch versus FlexSearch.
- [ ] Implement unified search.
- [ ] Search across collections.
- [ ] Search topics.
- [ ] Search Quran references.
- [ ] Search Hadith references.
- [ ] Improve result presentation.
- [ ] Add no-results handling.

Acceptance criteria:

Users can discover relevant lectures without manually navigating every collection.

Search results always retain their original source context.

## Phase 4 — Content Integrity

Priority: Critical

- [ ] Review metadata architecture.
- [ ] Implement source attribution.
- [ ] Implement Quran reference metadata.
- [ ] Implement Hadith reference metadata.
- [ ] Distinguish original and editorial content.
- [ ] Add content review states.
- [ ] Document copyright and permission status.

Acceptance criteria:

Every new lecture can be traced to its original source.

Unverified religious references are never presented as verified.

Existing content is not automatically marked as reviewed.

## Phase 5 — Personal Learning Features

Priority: Medium

- [ ] Bookmarks.
- [ ] Reading history.
- [ ] Reading progress.
- [ ] Share functionality.
- [ ] Recently viewed lectures.

Acceptance criteria:

All features work without requiring registration.

## Phase 6 — Knowledge Explorer

Priority: Future

- [ ] Dalil Explorer.
- [ ] Related lecture discovery.
- [ ] Curated topic relationships.
- [ ] Learning pathways.
- [ ] Knowledge graph visualisation.

Acceptance criteria:

All relationships are backed by traceable references.

No automatically generated religious conclusions.

---

# 15. TESTING CHECKLIST

Before completing each phase:

### Functionality

- [ ] Collection switching works.
- [ ] Search works across collections.
- [ ] Article navigation works.
- [ ] Bookmarks persist.
- [ ] Reading settings persist.
- [ ] Share links work.
- [ ] Print layout works.

### Responsive design

- [ ] Desktop.
- [ ] Tablet.
- [ ] Smartphone.
- [ ] Portrait orientation.
- [ ] Landscape orientation.

### Islamic content integrity

- [ ] No existing Quranic text modified.
- [ ] No existing Hadith text modified.
- [ ] No scholarly explanations rewritten.
- [ ] References remain traceable.
- [ ] Editorial content is clearly identified.
- [ ] No fabricated references.

### Accessibility

- [ ] Keyboard navigation.
- [ ] Screen-reader navigation.
- [ ] Colour contrast.
- [ ] Font scaling.
- [ ] RTL rendering.
- [ ] Focus indicators.

### Technical

- [ ] GitHub Pages deployment works.
- [ ] No broken internal links.
- [ ] No JavaScript console errors.
- [ ] No unnecessary network requests.
- [ ] No broken assets.
- [ ] No accidental content deletion.

---

# 16. FINAL INSTRUCTIONS TO THE CODING AGENT

Operate as a senior frontend engineer with an understanding of Islamic educational content systems.

Your priorities, in order:

1. Preserve Islamic content integrity.
2. Improve accessibility.
3. Improve reading experience.
4. Improve collection organisation.
5. Improve search and discovery.
6. Maintain lightweight architecture.
7. Improve long-term maintainability.

Do not implement every feature simultaneously.

Start with repository inspection and Phase 1.

Before modifying files:

1. Identify the files that need changes.
2. Explain the proposed changes.
3. Identify potential compatibility risks.
4. Identify existing features that could be affected.

After each phase:

1. List modified files.
2. Explain changes.
3. Report completed tasks.
4. Report outstanding tasks.
5. Report testing results.
6. Document known limitations.

Maintain an `agentodo.md` containing outstanding implementation tasks.

Update this document as tasks are completed.

**Final principle:**

FahamCeramah should become a trustworthy, accessible and searchable gateway to Islamic knowledge — not merely another website containing AI-generated lecture summaries.

Accuracy and accessibility must always take precedence over visual complexity and feature quantity.
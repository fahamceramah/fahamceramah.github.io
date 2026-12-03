/**
 * FahamCeramah - Shared Reading & Accessibility Preferences Controller
 * Persists theme, font scale, line spacing, and reduced motion in localStorage.
 */
(function (global) {
  'use strict';

  const KEYS = {
    theme: 'fahamceramah_theme',
    fontScale: 'fahamceramah_font_scale',
    lineHeight: 'fahamceramah_line_height',
    reduceMotion: 'fahamceramah_reduce_motion'
  };

  const FONT_SCALES = [0.9, 1, 1.15, 1.3];
  const LINE_HEIGHTS = [1.65, 1.82, 2.05];
  const THEMES = ['light', 'sepia', 'dark'];

  const DEFAULTS = {
    theme: 'light',
    fontScale: 1,
    lineHeight: 1.82,
    reduceMotion: false
  };

  const listeners = new Set();

  function getState() {
    const rawTheme = localStorage.getItem(KEYS.theme);
    const theme = THEMES.includes(rawTheme) ? rawTheme : DEFAULTS.theme;

    const rawScale = parseFloat(localStorage.getItem(KEYS.fontScale));
    const fontScale = FONT_SCALES.includes(rawScale) ? rawScale : DEFAULTS.fontScale;

    const rawLH = parseFloat(localStorage.getItem(KEYS.lineHeight));
    const lineHeight = LINE_HEIGHTS.includes(rawLH) ? rawLH : DEFAULTS.lineHeight;

    const reduceMotion = localStorage.getItem(KEYS.reduceMotion) === 'true';

    return { theme, fontScale, lineHeight, reduceMotion };
  }

  function announce(message) {
    const region = document.getElementById('a11y-live-region');
    if (!region || !message) return;
    region.textContent = '';
    window.setTimeout(() => {
      region.textContent = message;
    }, 30);
  }

  function applyState(state) {
    const root = document.documentElement;
    root.setAttribute('data-theme', state.theme);
    root.style.setProperty('--text-scale', String(state.fontScale));
    root.style.setProperty('--prose-line-height', String(state.lineHeight));

    if (state.reduceMotion) {
      root.setAttribute('data-reduce-motion', 'true');
    } else {
      root.removeAttribute('data-reduce-motion');
    }

    // Sync header dark-mode toggle button if present
    const dmBtn = document.getElementById('btn-dark-mode-toggle');
    const dmIcon = document.getElementById('dark-mode-icon');
    const dmLabel = document.getElementById('dark-mode-label');
    const isDark = state.theme === 'dark';
    if (dmBtn) dmBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    if (dmIcon) dmIcon.textContent = isDark ? '☀️' : '🌙';
    if (dmLabel) dmLabel.textContent = isDark ? 'Terang' : 'Gelap';

    listeners.forEach((fn) => {
      try { fn(state); } catch (e) {}
    });
  }

  function setTheme(theme, quiet) {
    if (!THEMES.includes(theme)) return;
    localStorage.setItem(KEYS.theme, theme);
    const st = getState();
    applyState(st);
    if (!quiet) {
      const labels = { light: 'Terang', sepia: 'Sepia', dark: 'Gelap' };
      announce(`Tema ditukar kepada ${labels[theme] || theme}.`);
    }
  }

  function cycleTheme() {
    const st = getState();
    const idx = THEMES.indexOf(st.theme);
    setTheme(THEMES[(idx + 1) % THEMES.length]);
  }

  function setFontScale(scale, quiet) {
    const num = parseFloat(scale);
    if (!FONT_SCALES.includes(num)) return;
    localStorage.setItem(KEYS.fontScale, String(num));
    applyState(getState());
    if (!quiet) announce(`Saiz teks ditetapkan kepada ${Math.round(num * 100)}%.`);
  }

  function stepFontScale(delta) {
    const st = getState();
    const idx = FONT_SCALES.indexOf(st.fontScale);
    const nextIdx = Math.max(0, Math.min(FONT_SCALES.length - 1, idx + delta));
    setFontScale(FONT_SCALES[nextIdx]);
  }

  function cycleFontScale() {
    const st = getState();
    const idx = FONT_SCALES.indexOf(st.fontScale);
    setFontScale(FONT_SCALES[(idx + 1) % FONT_SCALES.length]);
  }

  function setLineHeight(lh, quiet) {
    const num = parseFloat(lh);
    if (!LINE_HEIGHTS.includes(num)) return;
    localStorage.setItem(KEYS.lineHeight, String(num));
    applyState(getState());
    if (!quiet) announce('Jarak baris teks dikemas kini.');
  }

  function setReduceMotion(enabled, quiet) {
    localStorage.setItem(KEYS.reduceMotion, enabled ? 'true' : 'false');
    applyState(getState());
    if (!quiet) announce(enabled ? 'Animasi dikurangkan diaktifkan.' : 'Animasi dikurangkan dimatikan.');
  }

  function resetTypography() {
    localStorage.setItem(KEYS.fontScale, String(DEFAULTS.fontScale));
    localStorage.setItem(KEYS.lineHeight, String(DEFAULTS.lineHeight));
    applyState(getState());
    announce('Tetapan tipografi ditetapkan semula kepada asal.');
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function bindHeaderDarkToggle() {
    const dmBtn = document.getElementById('btn-dark-mode-toggle');
    if (!dmBtn || dmBtn.dataset.prefsBound) return;
    dmBtn.dataset.prefsBound = '1';
    dmBtn.addEventListener('click', () => {
      const current = getState().theme;
      setTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  function bindSettingsDialog() {
    const openBtn = document.getElementById('btn-a11y-settings');
    const dialog = document.getElementById('a11y-settings-dialog');
    const closeBtn = document.getElementById('a11y-close-btn');
    const resetBtn = document.getElementById('a11y-reset-btn');
    const reduceMotionInput = document.getElementById('a11y-reduce-motion');

    if (!dialog) return;

    function syncDialogUI(state) {
      dialog.querySelectorAll('[data-pref-theme]').forEach((btn) => {
        const active = btn.dataset.prefTheme === state.theme;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      dialog.querySelectorAll('[data-pref-scale]').forEach((btn) => {
        const active = parseFloat(btn.dataset.prefScale) === state.fontScale;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      dialog.querySelectorAll('[data-pref-lh]').forEach((btn) => {
        const active = parseFloat(btn.dataset.prefLh) === state.lineHeight;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      if (reduceMotionInput) {
        reduceMotionInput.checked = state.reduceMotion;
      }
    }

    subscribe(syncDialogUI);
    syncDialogUI(getState());

    if (openBtn) {
      openBtn.addEventListener('click', () => {
        syncDialogUI(getState());
        dialog.showModal();
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', () => dialog.close());
    }

    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });

    dialog.querySelectorAll('[data-pref-theme]').forEach((btn) => {
      btn.addEventListener('click', () => setTheme(btn.dataset.prefTheme));
    });

    dialog.querySelectorAll('[data-pref-scale]').forEach((btn) => {
      btn.addEventListener('click', () => setFontScale(btn.dataset.prefScale));
    });

    dialog.querySelectorAll('[data-pref-lh]').forEach((btn) => {
      btn.addEventListener('click', () => setLineHeight(btn.dataset.prefLh));
    });

    if (reduceMotionInput) {
      reduceMotionInput.addEventListener('change', (e) => {
        setReduceMotion(e.target.checked);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        setTheme(DEFAULTS.theme, true);
        setReduceMotion(DEFAULTS.reduceMotion, true);
        resetTypography();
      });
    }
  }

  /**
   * Adds WAI-ARIA keyboard navigation (ArrowLeft, ArrowRight, Home, End) to a tablist.
   */
  function setupRovingTabs(tablistEl, onActivate) {
    if (!tablistEl) return;
    const tabs = Array.from(tablistEl.querySelectorAll('[role="tab"]'));
    if (tabs.length === 0) return;

    function syncTabIndex() {
      tabs.forEach((tab) => {
        const selected = tab.getAttribute('aria-selected') === 'true';
        tab.setAttribute('tabindex', selected ? '0' : '-1');
      });
    }

    syncTabIndex();

    tablistEl.addEventListener('keydown', (e) => {
      const currentIdx = tabs.indexOf(document.activeElement);
      if (currentIdx === -1) return;

      let nextIdx = null;
      if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabs.length - 1;

      if (nextIdx !== null) {
        e.preventDefault();
        const nextTab = tabs[nextIdx];
        if (typeof onActivate === 'function') {
          onActivate(nextTab);
        } else {
          nextTab.click();
        }
        syncTabIndex();
        nextTab.focus();
      }
    });

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        window.setTimeout(syncTabIndex, 0);
      });
    });
  }

  // Apply immediately when script executes to prevent flash of unstyled theme
  applyState(getState());

  document.addEventListener('DOMContentLoaded', () => {
    applyState(getState());
    bindHeaderDarkToggle();
    bindSettingsDialog();

    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  });

  global.FahamPrefs = {
    FONT_SCALES,
    LINE_HEIGHTS,
    THEMES,
    getState,
    applyState,
    setTheme,
    cycleTheme,
    setFontScale,
    stepFontScale,
    cycleFontScale,
    setLineHeight,
    setReduceMotion,
    resetTypography,
    subscribe,
    announce,
    setupRovingTabs
  };
})(window);

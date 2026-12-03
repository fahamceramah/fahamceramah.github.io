/**
 * FahamCeramah Service Worker (Phase 6 — Lightweight PWA)
 * - Caches app shell for offline homepage access.
 * - Uses network-first for HTML and JSON data so updated religious content never remains indefinitely stale.
 * - Caches previously visited lecture summaries on demand (never pre-caches all 518 summaries).
 */
const CACHE_VERSION = 'fahamceramah-v20261203f';
const SHELL_ASSETS = [
  './',
  './index.html',
  './ceramah.html',
  './dalil.html',
  './manifest.json',
  './css/main.css?v=20261203f',
  './css/accessibility.css?v=20261203f',
  './css/responsive.css?v=20261203f',
  './js/preferences.js?v=20261203f',
  './js/collections.js?v=20261203f',
  './js/learning.js?v=20261203f',
  './js/integrity.js?v=20261203f',
  './js/search.js?v=20261203f',
  './js/api.js?v=20261203f',
  './js/app.js?v=20261203f',
  './js/ceramah.js?v=20261203f',
  './js/dalil.js?v=20261203f'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(SHELL_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith('fahamceramah-') && k !== CACHE_VERSION)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isDataOrDoc =
    req.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.json');

  if (isDataOrDoc) {
    // Network-first so updated religious content is always fresh when online,
    // with automatic offline fallback to previously cached page/lecture.
    event.respondWith(
      fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.ok) {
            const copy = networkRes.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
          }
          return networkRes;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // Stale-while-revalidate for static CSS/JS assets
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.ok) {
            const copy = networkRes.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
          }
          return networkRes;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});

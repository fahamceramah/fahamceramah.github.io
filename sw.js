/**
 * FahamCeramah Service Worker — Full Installable PWA with Auto-Update
 * - Caches app shell & icons for offline access.
 * - Uses network-first with HTTP revalidation (cache: 'no-cache') for HTML & JSON data
 *   so new lectures, collections, and updates appear automatically whenever online.
 * - Caches previously visited lecture summaries on demand for offline reading.
 */
const CACHE_VERSION = 'fahamceramah-v20261215c';
const SHELL_ASSETS = [
  './',
  './index.html',
  './ceramah.html',
  './dalil.html',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './css/main.css?v=20261212c',
  './css/accessibility.css?v=20261203f',
  './css/responsive.css?v=20261203f',
  './js/preferences.js?v=20261215b',
  './js/collections.js?v=20261215c',
  './js/learning.js?v=20261203f',
  './js/integrity.js?v=20261203f',
  './js/search.js?v=20261215b',
  './js/api.js?v=20261215b',
  './js/app.js?v=20261215b',
  './js/ceramah.js?v=20261204a',
  './js/dalil.js?v=20261215b'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) =>
      Promise.all(
        SHELL_ASSETS.map((asset) =>
          fetch(new Request(asset, { cache: 'reload' }))
            .then((res) => (res && res.ok ? cache.put(asset, res) : null))
            .catch(() => null)
        )
      )
    )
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

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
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
    // Network-first with ETag/Last-Modified revalidation so new content is always
    // delivered automatically when online, with seamless offline fallback.
    event.respondWith(
      fetch(new Request(req, { cache: 'no-cache' }))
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

  // Stale-while-revalidate for static CSS/JS/icon assets
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(new Request(req, { cache: 'no-cache' }))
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

// Offlo Service Worker for High-Performance Standalone App Shell
const CACHE_NAME = 'offlo-app-shell-v3';

const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.svg',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

// Install: Cache core app shell and activate immediately
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn('Offlo SW: non-critical asset pre-cache warning:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// Activate: Clean up any old versions and take control
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch: Pure network-only for API requests to ensure real-time data sync is always 100% fresh;
// Stale-while-revalidate / cache-first for static shell assets.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // 1. Non-GET requests (POST, PUT, DELETE) - always network only
  if (req.method !== 'GET') {
    return;
  }

  // 2. API calls, PHP scripts, or uploads - NEVER cache; always go live to server
  if (
    url.pathname.includes('/api') ||
    url.pathname.endsWith('.php') ||
    url.pathname.includes('/uploads') ||
    url.searchParams.has('action') ||
    url.searchParams.has('sync')
  ) {
    return;
  }

  // 3. For Vite HMR in development - bypass SW
  if (url.port === '3000' && (url.pathname.includes('@vite') || url.pathname.includes('@react-refresh'))) {
    return;
  }

  // 4. App Shell & Static Assets: Stale-while-revalidate
  event.respondWith(
    caches.match(req).then((cachedResponse) => {
      const fetchPromise = fetch(req)
        .then((networkResponse) => {
          if (
            networkResponse &&
            networkResponse.status === 200 &&
            (networkResponse.type === 'basic' || networkResponse.type === 'cors')
          ) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(req, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch((err) => {
          // If offline and cached version exists, return it
          if (cachedResponse) {
            return cachedResponse;
          }
          // If offline and request is HTML navigation, fallback to root cached index.html
          if (req.mode === 'navigate') {
            return caches.match('./index.html') || caches.match('./');
          }
          throw err;
        });

      return cachedResponse || fetchPromise;
    })
  );
});

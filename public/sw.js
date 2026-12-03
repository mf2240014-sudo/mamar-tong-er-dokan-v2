const CACHE_NAME = 'mamar-tong-dokan-v9';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json?v=2',
  '/logo.png?v=2',
  '/home-bg.png?v=2',
  '/pwa-192x192.png?v=2',
  '/pwa-512x512.png?v=2',
  '/pwa-maskable-512x512.png?v=2',
  '/apple-touch-icon.png?v=2',
  '/download (1).jfif',
  '/splash-portrait.png.jfif',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          CORE_ASSETS.map((url) =>
            fetch(url)
              .then((res) => {
                if (res && res.status === 200) {
                  const ct = res.headers.get('content-type') || '';
                  const isHtmlUrl = url === '/' || url.endsWith('.html');
                  if (isHtmlUrl || !ct.includes('text/html')) {
                    return cache.put(url, res);
                  }
                }
                return undefined;
              })
              .catch(() => undefined)
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/_vercel/')) return;
  if (url.pathname.endsWith('.xml') || url.pathname.endsWith('.txt')) return;

  // Navigation requests: Network-first with offline index.html fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match('/index.html').then((cached) => cached || caches.match('/')))
    );
    return;
  }

  // Static assets & voices: Cache-first with background refresh (skipping 206 partial audio responses)
  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const ct = res.headers.get('content-type') || '';
            if (!ct.includes('text/html')) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
            }
          }
          return res;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    })
  );
});

/* Service worker: lets the portfolio open offline.
   Network first (so visitors always get the latest version),
   falling back to the cached copy when offline. */
const CACHE = 'portfolio-v1';
const CORE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'assets/css/site.css',
  'assets/css/terminal.css',
  'assets/css/extras.css',
  'assets/css/features.css',
  'assets/js/site.js',
  'assets/js/terminal.js',
  'assets/js/fx3d.js',
  'assets/js/extras.js',
  'assets/js/features.js',
  'assets/img/profile.jpg',
  'assets/img/icon-192.png',
  'assets/vendor/bootstrap-icons/bootstrap-icons.css'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!sameOrigin && !isFont) return; // leave GitHub API etc. alone

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok || res.type === 'opaque') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined)))
  );
});

// Offline cache: serve from the network when online, from cache when not.
const CACHE = 'bead-buddy-v4';
const FILES = ['./', 'index.html', 'style.css', 'logo.png', 'star.png', 'favicon.png', 'icon-256.png', 'manifest.webmanifest',
  'js/app.js', 'js/board.js', 'js/render.js', 'js/palette.js', 'js/patterns.js', 'js/patterns/holidays.js', 'js/patterns/animals.js', 'js/patterns/fantasy.js', 'js/patterns/food.js', 'js/patterns/more.js', 'js/convert.js', 'js/sound.js', 'js/viewer3d.js',
  'vendor/three.module.js', 'vendor/OrbitControls.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

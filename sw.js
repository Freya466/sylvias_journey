// Offline: the book stays on the device after a visit. The page and its code are fetched fresh whenever there is a
// connection (the saved copy is the fallback), so an update shows on the next visit; pictures and baked pages never
// change under the same name, so they come straight from the saved copy. After changing baked pages or pictures,
// raise VERSION: the old copy is then cleared.
const VERSION = 'sj-2026-12-13';
const CORE = ['./', './index.html', './css/site.css', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
  ...['main', 'bake', 'cities', 'common', 'print', 'hero', 'hunt', 'sound', 'felt-worker', 'tainan', 'tokyo', 'budapest', 'vienna', 'dubrovnik', 'milan', 'paris', 'london', 'shanghai'].map((n) => `./js/${n}.js`),
  ...['paperkit-2d', 'paperkit-3d', 'paper-life', 'paper-motion', 'paper-music', 'paper-sound'].map((n) => `./lib/${n}.js`),
  './lib/three/three.module.js', './lib/three/three.core.js', './baked/manifest.json'];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
const lasting = (url) => /\/(baked|assets|icons)\//.test(url.pathname) && !url.pathname.endsWith('manifest.json');
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const key = url.origin + url.pathname;   // one saved copy per file, whatever the query (?bake and the like)
  if (lasting(url)) {   // pictures and baked pages: the saved copy, else fetch and keep
    e.respondWith(caches.match(key).then((hit) => hit || fetch(req).then((r) => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then((ca) => ca.put(key, c)); } return r; })));
    return;
  }
  // the page and its code: fresh when online, the saved copy when not
  e.respondWith(fetch(req).then((r) => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then((ca) => ca.put(key, c)); } return r; })
    .catch(() => caches.match(key).then((hit) => hit || (req.mode === 'navigate' ? caches.match(new URL('./index.html', location).href) : Response.error()))));
});

/* Service worker: permite instalar la app y abrirla sin conexión.
   Estrategia "primero red": si hay internet se cargan siempre los últimos cambios. */
const CACHE = 'ipasen-replica-v3';
const ASSETS = [
  './', './index.html', './css/styles.css', './js/icons.js', './js/data.js', './js/app.js',
  './manifest.webmanifest', './img/foto.jpg', './img/logo.svg', './img/logo.png', './icons/icon-192.png', './icons/icon-512.png',
  './fonts/source-sans-3-latin-400-normal.woff2', './fonts/source-sans-3-latin-600-normal.woff2', './fonts/source-sans-3-latin-700-normal.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })   /* pregunta siempre a GitHub si hay versión nueva */
      .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});

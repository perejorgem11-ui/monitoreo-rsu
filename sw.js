/* Monitoreo RSU · service worker (v2)
   Guarda la app en el celular para que abra al instante, aunque no haya internet.
   IMPORTANTE: cada vez que cambies index.html, sube también este archivo con VERSION nueva (ej. mon-2.0.1). */
const VERSION = 'mon-2.0.0';
const FUENTES = 'mon-fuentes';
const ARCHIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png', 'apple-touch-icon.png', 'favicon-32.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION)
    .then((c) => c.addAll(ARCHIVOS.map((u) => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== FUENTES).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;   // los datos (Apps Script) no pasan por aquí
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    e.respondWith(
      caches.match(req, { ignoreSearch: true })
        .then((r) => r || (req.mode === 'navigate' ? caches.match('./') : null))
        .then((r) => r || fetch(req))
    );
    return;
  }
  if (/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {   // letra de la app: se guarda la primera vez
    e.respondWith(caches.open(FUENTES).then((c) => c.match(req).then((r) => r || fetch(req).then((res) => {
      if (res.ok || res.type === 'opaque') c.put(req, res.clone());
      return res;
    }))));
  }
});

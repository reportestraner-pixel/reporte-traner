// Guarda la app para que abra rápido y aun sin señal; siempre intenta primero la versión más nueva.
const CACHE = 'reporte-traner-v4';
const FILES = ['./', './index.html', './?app=1', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // el envío a Google va directo a internet
  // las páginas se piden siempre al servidor (sin copias viejas); si no hay señal, se usa la guardada
  const pedido = e.request.mode === 'navigate' ? fetch(e.request, { cache: 'no-store' }) : fetch(e.request, { cache: 'no-cache' });
  e.respondWith(
    pedido
      .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});

// Guarda os recursos da PWA na primeira visita, para poderem funcionar sem rede.
const CACHE = 'ritmo-v2';
const ASSETS = ['./','./index.html','./style.css','./app.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./exercicios/casa.png','./exercicios/rua.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
// Remove apenas versões antigas desta aplicação e assume o controlo das páginas.
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('ritmo-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
// Usa a rede primeiro para navegação e os recursos locais para o funcionamento offline.
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('./index.html')));
    return;
  }
  event.respondWith(caches.match(request).then(hit => hit || fetch(request)));
});

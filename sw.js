const CACHE = 'life-os-v5.0.1';
const ASSETS = ['./', './index.html', './style.css?v=5', './app.js?v=5', './manifest.json', './icon.svg'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(url => new Request(new URL(url, self.location.href), {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('life-os') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(req, {cache:'no-store'});
      if (response.ok && response.type === 'basic') {
        try { await cache.put(req, response.clone()); } catch (_) {}
      }
      return response;
    } catch (_) {
      return await cache.match(req) || (req.mode === 'navigate' ? await cache.match(new URL('./index.html', self.location.href)) : undefined) || Response.error();
    }
  })());
});

const CACHE_NAME = 'agent-hub-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(['./', './index.html', './style.css', './app.js'])));
});
self.addEventListener('fetch', e => {
  if (e.request.url.includes('api.github.com')) return; // Don't cache database calls
  e.respondWith(caches.match(e.request).then(response => response || fetch(e.request)));
});
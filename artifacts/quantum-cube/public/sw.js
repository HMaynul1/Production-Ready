self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open('quantum-cube-v1').then((cache) => {
      return cache.addAll([
        '/',
        '/index.html',
        '/favicon.svg'
      ]);
    })
  );
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((response) => {
      return response || fetch(e.request);
    })
  );
});
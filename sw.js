const CACHE_NAME = 'french-learner-v1';
const URLS_TO_CACHE = ['./', './index.html', './manifest.json'];

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(URLS_TO_CACHE);
    }).then(function() { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(names) {
      return Promise.all(names.filter(function(name) { return name !== CACHE_NAME; }).map(function(name) { return caches.delete(name); }));
    }).then(function() { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(event) {
  event.respondWith(
    caches.match(event.request).then(function(response) {
      if (response) return response;
      return fetch(event.request).then(function(networkResponse) {
        if (networkResponse && networkResponse.status === 200 && event.request.method === 'GET') {
          var responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then(function(cache) { cache.put(event.request, responseClone); });
        }
        return networkResponse;
      });
    }).catch(function() { return caches.match('./index.html'); })
  );
});
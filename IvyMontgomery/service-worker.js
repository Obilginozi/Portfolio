/*
 * Kill switch for the service worker that older versions of this site
 * installed. Browsers re-check this file on every visit; this version
 * deletes the old caches, unregisters itself and reloads open tabs so
 * they load the current site straight from the network.
 * Keep this file (and its copies in Developer/, IvyMontgomery/ and
 * AtletikBezelye/) until old visitors are no longer affected.
 */
self.addEventListener("install", function () {
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (key) { return caches.delete(key); }));
      })
      .then(function () {
        return self.registration.unregister();
      })
      .then(function () {
        return self.clients.matchAll({ type: "window" });
      })
      .then(function (clients) {
        clients.forEach(function (client) {
          client.navigate(client.url);
        });
      })
  );
});

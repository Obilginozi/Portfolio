/*
 * Dieter Clock (web) offline. The network comes first, so a new version is seen at once; the
 * saved copy is used without a connection or when the answer takes longer than three seconds.
 * Other pages of this site keep their own caches: only names that start with PREFIX are touched.
 * Raise the number when a file is added to or removed from FILES.
 */
var PREFIX = "dieter-clock-";
var CACHE = PREFIX + "1";
var LANGUAGES = ["en", "tr", "de", "es", "fr", "it", "nl", "pt-BR", "ru", "ar", "ja", "ko", "zh-Hans", "zh-Hant"];
var FILES = [
  "/DieterClock/", "/DieterClock/manifest.webmanifest", "/DieterClock/icons/icon-192.png",
  "/assets/css/fonts.css", "/assets/css/dieter.css",
  "/assets/js/dieter.js", "/assets/js/dieter-logic.js", "/assets/js/dieter-names.js", "/assets/js/dieter-tick.js",
  "/assets/fonts/inter-latin-wght-normal.woff2", "/assets/fonts/inter-latin-ext-wght-normal.woff2"
].concat(LANGUAGES.map(function (code) { return "/DieterClock/i18n/" + code + ".json"; }));

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) {
    return cache.addAll(FILES.map(function (url) { return new Request(url, { cache: "no-cache" }); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (names) {
    return Promise.all(names.filter(function (name) { return name.indexOf(PREFIX) === 0 && name !== CACHE; })
      .map(function (name) { return caches.delete(name); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (event) {
  var url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== location.origin || FILES.indexOf(url.pathname) < 0) return;
  event.respondWith(caches.open(CACHE).then(function (cache) {
    var fresh = fetch(event.request).then(function (response) {
      if (response.ok) cache.put(url.pathname, response.clone());
      return response;
    });
    event.waitUntil(fresh.catch(function () {}));
    return cache.match(url.pathname).then(function (saved) {
      if (!saved) return fresh;
      var patience = new Promise(function (resolve) { setTimeout(resolve, 3000, saved); });
      return Promise.race([fresh.then(function (r) { return r.ok ? r : saved; }).catch(function () { return saved; }), patience]);
    });
  }));
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var target = event.notification.data || "/DieterClock/";
  event.waitUntil(self.clients.matchAll({ type: "window" }).then(function (windows) {
    var open = windows.filter(function (w) { return new URL(w.url).pathname === "/DieterClock/"; })[0];
    if (!open) return self.clients.openWindow(target);
    return open.focus().then(function (w) { return w.navigate ? w.navigate(target) : w; });
  }));
});

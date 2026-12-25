const CACHE = "lovestory-shell-v5";
const SHELL = [
  "./",
  "./index.html",
  "./movie.html",
  "./admin.html",
  "./style.css",
  "./theme.css",
  "./theme.js",
  "./movie.css",
  "./admin.css",
  "./i18n.js",
  "./app.js",
  "./story.js",
  "./pwa.js",
  "./movie.js",
  "./admin.js",
  "./manifest.webmanifest",
  "./favicon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png",
  "./heart-lights.jpg",
  "./tulips.jpg",
  "./movie-night.jpg",
  "./movie-phone.jpg"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    try {
      const fresh = await fetch(request);
      const cache = await caches.open(CACHE);
      cache.put(request, fresh.clone());
      return fresh;
    } catch {
      const cached = await caches.match(request);
      return cached || caches.match("./index.html");
    }
  })());
});

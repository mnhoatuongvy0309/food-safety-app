const CACHE_NAME = "my-app-v1";

self.addEventListener("install", (event) => {
  console.log("Service Worker installed");

  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll([
        "/",
        "/manifest.json"
      ]);
    })
  );
});

self.addEventListener("activate", () => {
  console.log("Service Worker activated");
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
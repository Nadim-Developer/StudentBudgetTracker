self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open("sbc-shell-v1").then((cache) => cache.addAll(["/offline.html", "/icon-192.svg"])),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Navigation requests fall back to the offline page; everything else goes to the network.
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.mode !== "navigate") return;
  event.respondWith(
    fetch(request).catch(() => caches.match("/offline.html").then((hit) => hit || Response.error())),
  );
});

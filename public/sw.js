const cacheName = "ridesafe-safety-v1";
const offline = "/offline.html";
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) => cache.add(new Request(offline, { cache: "reload" })))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) => key.startsWith("ridesafe-safety-") && key !== cacheName,
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (
    req.method !== "GET" ||
    req.mode !== "navigate" ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/api/")
  )
    return;
  const fallback = async () =>
    (await (await caches.open(cacheName)).match(offline)) || Response.error();
  if (self.navigator && self.navigator.onLine === false) {
    event.respondWith(fallback());
    return;
  }
  event.respondWith(fetch(req).catch(fallback));
});

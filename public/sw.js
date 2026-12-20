/* ByteQuant service worker: same-origin application shell caching only.
   Tool inputs and generated outputs are never persisted by this worker. */
const CACHE = "bytequant-shell-v14";
const SHELL = ["/", "/en/", "/de/", "/zh/", "/ajan/", "/en/agent/", "/de/agent/", "/zh/agent/", "/is-istasyonu/", "/en/workstation/", "/de/workstation/", "/zh/workstation/", "/workspace/", "/offline.html", "/favicon.png", "/app-icon.svg", "/app-icon-maskable.svg", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.allSettled(SHELL.map(async (path) => {
        const response = await fetch(path, { cache: "reload" });
        if (response.ok && response.headers.get("Content-Length") !== "0") await cache.put(path, response);
      })))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("bytequant-") && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never substitute the offline HTML shell for a publisher or crawler file.
  if (["/ads.txt", "/robots.txt", "/sitemap.xml"].includes(url.pathname)) return;

  if (request.mode === "navigate") {
    const pageKey = url.pathname;
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && response.headers.get("Content-Length") !== "0") {
            const copy = response.clone();
            // Store only the path. Query strings can contain sensitive values
            // and must never become persistent cache keys.
            caches.open(CACHE).then((cache) => cache.put(pageKey, copy));
          }
          return response;
        })
        .catch(() => caches.match(pageKey).then((cached) => cached || caches.match("/offline.html")))
    );
    return;
  }

  if (["script", "style", "image", "font"].includes(request.destination)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(request);
      // Fingerprinted resources never change. Avoid persisting empty CDN hits.
      const chunk = url.pathname.startsWith("/_next/static/");
      const versioned = chunk && /^\?dpl=[a-z0-9-]+$/i.test(url.search);
      if (chunk && cached && cached.headers.get("Content-Length") !== "0") return cached;
      try {
        const response = await fetch(request);
        if (!response.ok || response.status === 206) return cached || response;
        if (chunk && (response.headers.get("Content-Length") === "0" ||
          !(await response.clone().blob()).size)) {
          return fetch(request, { cache: "reload" });
        }
        if (!url.search || versioned) await cache.put(request, response.clone()).catch(() => {});
        return response;
      } catch {
        return cached || Response.error();
      }
    })());
  }
});

/* ByteQuant service worker: same-origin application shell caching only.
   Tool inputs and generated outputs are never persisted by this worker. */
const CACHE = "bytequant-shell-v15-BUILD";
const SHELL = ["/", "/en/", "/de/", "/zh/", "/ajan/", "/en/agent/", "/de/agent/", "/zh/agent/", "/is-istasyonu/", "/en/workstation/", "/de/workstation/", "/zh/workstation/", "/workspace/", "/offline.html", "/offline.js", "/favicon.png", "/app-192.png", "/en/app.webmanifest", "/de/app.webmanifest", "/zh/app.webmanifest", "/app-icon.svg", "/app-icon-maskable.svg", "/manifest.webmanifest"];

// The first navigation is not controlled. Cache only entry dependencies
// declared in the exported shell pages, never tool data or optional models.
async function prepareShell() {
  const cache=await caches.open(CACHE);
  const assets=new Set();
  await Promise.allSettled(SHELL.map(async path=>{
    const response=await fetch(path,{cache:"reload",credentials:"omit"});
    if (!response.ok || response.redirected || response.headers.get("Content-Length")==="0") return;
    if(path.endsWith("/")){
      if (!response.headers.get("Content-Type")?.includes("text/html")) return;
      const html=await response.clone().text();
      if (!html.trim()) return;
      for(const part of html.matchAll(/(?:src|href)="(\/_next\/static\/[a-z0-9._/-]+\.(?:js|css|woff2)(?:\?dpl=[a-z0-9-]+)?)"/giu))
        assets.add(part[1]);
    }
    await cache.put(path,response);
  }));
  if(!await cache.match("/offline.html")) throw new Error("Missing offline page");
  // Limit concurrent requests and never preload model weights.
  const queue=Array.from(assets);
  await Promise.all(Array.from({length:4},async()=>{
    while(queue.length){
      const asset=queue.shift();
      try {
        const response=await fetch(asset,{credentials:"omit"});
        if(response.ok && !response.redirected && response.status!==206 && (await response.clone().blob()).size)
          await cache.put(asset,response);
      } catch { /* An online visit can repopulate an unavailable asset. */ }
    }
  }));
}

self.addEventListener("install", (event) => {
  event.waitUntil(prepareShell().then(()=>self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("bytequant-shell-") && key !== CACHE).map((key) => caches.delete(key))))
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
    // Store only the path. Query strings can contain sensitive values.
    const pageKey = url.pathname;
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      const fallback=async()=>await cache.match(pageKey) || await cache.match("/offline.html") || Response.error();
      try {
        const response=await fetch(request);
        if(response.status>=500 || response.headers.get("Content-Length")==="0") return fallback();
        // Do not persist query-bearing responses or a redirect under the wrong page.
        if(response.ok && !response.redirected && !url.search && response.headers.get("Content-Type")?.includes("text/html")) {
          await cache.put(pageKey,response.clone()).catch(()=>{});
        }
        return response;
      } catch {return fallback();}
    })());
    return;
  }

  const chunk = url.pathname.startsWith("/_next/static/");
  const runtime = /^\/qwen-cpu\/wllama-[\d.]+\.wasm$/u.test(url.pathname);
  const versioned = chunk && /^\?dpl=[a-z0-9-]+$/i.test(url.search);
  if(url.search && !versioned) return;
  if (["script", "style", "image", "font"].includes(request.destination) || chunk || runtime) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(request);
      // Fingerprinted resources never change. Avoid persisting empty CDN hits.
      if ((chunk || runtime) && cached && cached.headers.get("Content-Length") !== "0") return cached;
      try {
        const response = await fetch(request);
        if (!response.ok || response.redirected || response.status === 206) return cached || response;
        if ((chunk || runtime) && (response.headers.get("Content-Length") === "0" ||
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

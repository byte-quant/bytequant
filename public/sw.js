/* ByteQuant service worker: same-origin application shell caching only.
   Tool inputs and generated outputs are never persisted by this worker. */
const CACHE = "bytequant-shell-v15-BUILD";
const SHELL = ["/", "/en/", "/de/", "/zh/", "/ajan/", "/en/agent/", "/de/agent/", "/zh/agent/", "/is-istasyonu/", "/en/workstation/", "/de/workstation/", "/zh/workstation/", "/workspace/", "/offline.html", "/offline.js", "/favicon.png", "/app-192.png", "/en/app.webmanifest", "/de/app.webmanifest", "/zh/app.webmanifest", "/app-icon.svg", "/app-icon-maskable.svg", "/manifest.webmanifest"];

// Validate the actual entry documents. Never mark a partial installation ready.
const entries = SHELL.filter(path => path.endsWith("/") && path !== "/workspace/");
const required = [...entries, "/offline.html", "/offline.js"];
function dependencies(html) {
  return [...html.matchAll(/(?:src|href)="(\/_next\/static\/[a-z0-9._/-]+\.(?:js|css|woff2)(?:\?dpl=[a-z0-9-]+)?)"/giu)].map(match=>match[1]);
}

// Respect explicit storage limits even when the browser's Cache API would accept the response.
function mayStore(response) {
  return response.status === 200 && !response.redirected &&
    !response.headers.has("Content-Range") &&
    !/^(?:attachment)\b/i.test(response.headers.get("Content-Disposition") || "") &&
    !/(?:^|,)\s*(?:cookie|authorization|\*)\s*(?:,|$)/i.test(response.headers.get("Vary") || "") &&
    !/(?:^|,)\s*(?:private|no-store|no-cache)\b/i.test(response.headers.get("Cache-Control") || "");
}

function expectedType(path, response) {
  const type = (response.headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase();
  if (/\.m?js(?:\?|$)/i.test(path)) return /^(application|text)\/(?:x-)?(?:java|ecma)script$/.test(type);
  if (/\.css(?:\?|$)/i.test(path)) return type === "text/css";
  if (/\.wasm(?:\?|$)/i.test(path)) return type === "application/wasm";
  if (path.endsWith("/") || path.endsWith(".html")) return type === "text/html";
  return !/\.(?:png|svg|woff2|webmanifest)(?:\?|$)/i.test(path) || type !== "text/html";
}

// The install and settings screens may ask at the same time. Share one finite job.
let preparation;
function prepareShell() {
  if (!preparation) preparation = downloadShell().finally(() => { preparation = undefined; });
  return preparation;
}

async function downloadShell() {
  const cache = await caches.open(CACHE);
  const assets = new Set();
  async function download(paths) {
    const queue = [...paths];
    const errors = [];
    await Promise.all(Array.from({length:4}, async () => {
      while(queue.length) {
        const path = queue.shift();
        try {
          const response = await fetch(path,{cache:"reload",credentials:"omit"});
          const type = response.headers.get("Content-Type") || "";
          if (!mayStore(response) || !expectedType(path,response) || !(await response.clone().blob()).size)
            throw new Error("Incomplete resource");
          if (entries.includes(path)) {
            const parts = dependencies(await response.clone().text());
            if (!type.includes("text/html") || !parts.some(x=>x.includes(".js")) || !parts.some(x=>x.includes(".css")))
              throw new Error("Incomplete entry");
            parts.forEach(asset=>assets.add(asset));
          }
          await cache.put(path,response);
        } catch {
          if(required.includes(path) || assets.has(path)) errors.push(path);
        }
      }
    }));
    if(errors.length) throw new Error("Offline preparation failed");
  }
  await download(SHELL);
  await download(assets);
}

// A waiting worker is activated by the browser after the last old window closes.
self.addEventListener("install",event=>event.waitUntil(prepareShell()));

async function status(clear) {
  const cache = await caches.open(CACHE);
  const keys = await cache.keys();
  const paths = new Set(keys.map(key=>key.url));
  const has = path=>paths.has(new URL(path,self.location.origin).href);
  const optional = keys.filter(key=>{
    const path = new URL(key.url).pathname;
    return path.endsWith("/") && !SHELL.includes(path);
  });
  if(clear) await Promise.all(optional.map(key=>cache.delete(key)));
  let ready = required.every(has);
  for(const path of entries) {
    const html = await cache.match(path);
    const parts = html ? dependencies(await html.text()) : [];
    if(!parts.length || !parts.every(has)) ready = false;
  }
  return {ready, count:clear ? 0 : optional.length};
}
// Only include public, query-free pages from the current release. Check
// referenced bundles as well, so an interrupted visit isn't a false promise.
async function savedPages(locale) {
  const cache=await caches.open(CACHE);
  const keys=await cache.keys();
  const stored=new Set(keys.map(k=>k.url));
  const pages=[];
  for(const key of keys.reverse()){
    const url=new URL(key.url);
    const path=url.pathname;
    const lang=path.match(/^\/(en|de|zh)\//u)?.[1]??"tr";
    if(lang!==locale || url.origin!==self.location.origin || url.search || url.hash ||
      !/^\/(?:en\/|de\/|zh\/)?(?:araclar|tools|blog|werkzeuge|rehber|guides)\/[a-z0-9-]+\/$/u.test(path))continue;
    const cached=await cache.match(key);
    if(!cached || !mayStore(cached))continue;
    const html=await cached.text();
    const parts=dependencies(html);
    if(!parts.some(x=>x.includes(".js")) || !parts.some(x=>x.includes(".css")) ||
       !parts.every(x=>stored.has(new URL(x,url.origin).href)))continue;
    const title=html.match(/<title>([^<]+)<\/title>/iu)?.[1];
    if(title)pages.push({path,title:title.replace(/\s*[·|–-]\s*ByteQuant.*$/u,"").slice(0,115)});
    if(pages.length===12)break;
  }
  return pages;
}


self.addEventListener("message", event=>{
  if (event.origin && event.origin !== self.location.origin) return;
  const port = event.ports[0];
  if(port && typeof event.data==="string" && /^pages:(tr|de|zh|en)$/u.test(event.data)){
    event.waitUntil(savedPages(event.data.slice(6)).then(pages=>port.postMessage(pages)).catch(()=>port.postMessage([])));
    return;
  }
  if (!port || !["status","clear-pages","repair"].includes(event.data)) return;
  event.waitUntil((async () => {
    try {
      if(event.data==="repair") await prepareShell();
      port.postMessage(await status(event.data==="clear-pages"));
    } catch { port.postMessage({ready:false,count:0}); }
  })());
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
  if (request.cache === "no-store" || request.headers.has("Authorization") || request.headers.has("Range")) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never substitute the offline HTML shell for a publisher or crawler file.
  if (["/ads.txt", "/robots.txt", "/sitemap.xml"].includes(url.pathname)) return;

  if (request.mode === "navigate") {
    // Store only the path. Query strings can contain sensitive values.
    const pageKey = url.pathname;
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE).catch(()=>null);
      const fallback=async()=>await cache?.match(pageKey) || await cache?.match("/offline.html") || Response.error();
      try {
        // A stalled connection should not block the installed shell.
        // Never time out to a cached document for a query-bearing URL.
        const local=cache && !url.search && SHELL.includes(pageKey) ? await cache.match(pageKey) : null;
        let timer;
        const response=local ? await Promise.race([
          fetch(request),new Promise(resolve=>{timer=setTimeout(()=>resolve(local),3500);})
        ]).finally(()=>clearTimeout(timer)) : await fetch(request);
        if(response.status>=500 || (response.ok && response.headers.get("Content-Length")==="0")) return fallback();
        // Do not persist query-bearing responses or a redirect under the wrong page.
        if(cache && !url.search && !SHELL.includes(pageKey) && !response.redirected &&
          (response.status===404 || response.status===410 || (response.ok && !mayStore(response)))) {
          // A withdrawn or now-private page must not reappear in an offline fallback.
          await cache.delete?.(pageKey).catch(()=>{});
        }
        if(cache && mayStore(response) && !SHELL.includes(pageKey) && response.ok && !response.redirected && !url.search && response.headers.get("Content-Type")?.includes("text/html")) {
          if ((await response.clone().blob()).size) await cache.put(pageKey,response.clone()).catch(()=>{});
          else return fallback();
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
      const cache = await caches.open(CACHE).catch(()=>null);
      if (!cache) return fetch(request);
      const stored = await cache.match(request).catch(()=>undefined);
      const cached = stored && mayStore(stored) && expectedType(url.pathname,stored) ? stored : undefined;
      // Fingerprinted resources never change. Avoid persisting empty CDN hits.
      if ((chunk || runtime) && cached && cached.headers.get("Content-Length") !== "0") return cached;
      try {
        let response = await fetch(request);
        if (!response.ok || response.redirected || response.status === 206) return cached || response;
        if ((chunk || runtime) && (!expectedType(url.pathname,response) || response.headers.get("Content-Length") === "0" ||
          !(await response.clone().blob()).size)) {
          // During an atomic deploy the CDN may briefly return an HTML fallback for
          // a bundle. Retry exactly once, without reloading the user's document.
          response = await fetch(request, { cache: "reload" });
          if (response.status !== 200 || response.redirected || !expectedType(url.pathname,response) || !(await response.clone().blob()).size)
            return cached || Response.error();
        }
        if (mayStore(response) && expectedType(url.pathname,response) && (!url.search || versioned)) await cache.put(request, response.clone()).catch(() => {});
        return response;
      } catch {
        return cached || Response.error();
      }
    })());
  }
});

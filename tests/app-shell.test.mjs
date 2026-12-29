import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";
import {runInNewContext} from "node:vm";

const script = await readFile("public/sw.js", "utf8");
function worker(network) {
  const handlers = {};
  const origin = "https://bytequant.org";
  const files = new Map();
  const cache = {
    put: async (path, response) => files.set(path, response),
    match: async path => files.get(path)?.clone(),
    keys: async () => [...files.keys()].map(path=>({url:new URL(path,origin).href,pathname:path})),
    delete: async key => files.delete(key.pathname ?? key)
  };
  let failure, requests=0;
  runInNewContext(script, {
    URL, Set, Promise, Response,
    self: { location:{origin}, addEventListener:(name, fn)=>{handlers[name]=fn;} },
    caches: { open: async()=>cache },
    fetch: async (path,options) => {
      requests++;
      if(network) return network(path,options);
      const type = path.endsWith(".js") ? "text/javascript" : path.endsWith(".css") ? "text/css" : path.endsWith("/") || path.endsWith(".html") ? "text/html" : "application/octet-stream";
      const body = path.endsWith("/") ? '<script src="/_next/static/main.js"></script><link href="/_next/static/main.css">' : "data";
      return new Response(path === failure ? "" : body, {headers:{"Content-Type":type}});
    }
  });
  return {
    files,
    get requests() { return requests; },
    request(path, mode="navigate") {
      let result;
      const request = { url:origin+path, method:"GET", mode, headers:new Headers() };
      handlers.fetch({ request, respondWith:pending=>{result=pending;} });
      return result;
    },
    install(path) { failure=path; let pending; handlers.install({waitUntil:promise=>{pending=promise;}}); return pending; },
    async message(data,origin) {
      let reply, pending;
      handlers.message({data, origin, ports:[{postMessage:value=>{reply=value;}}], waitUntil:promise=>{pending=promise;}});
      await pending;
      return reply;
    }
  };
}

test("an empty entry or chunk blocks installation, not a falsely ready shell", async () => {
  for(const path of ["/zh/agent/","/_next/static/main.css","/_next/static/main.js"]) {
    const app = worker();
    await assert.rejects(app.install(path), /preparation failed/);
    assert.equal((await app.message("status")).ready, false);
  }
});
test("cache management preserves the shell and repairs an evicted dependency", async () => {
  const app = worker();
  await app.install();
  app.files.set("/blog/",new Response("page"));
  assert.equal((await app.message("status")).count,1);
  assert.equal((await app.message("clear-pages")).ready,true);
  assert.equal(app.files.has("/blog/"),false);
  app.files.delete("/_next/static/main.js");
  assert.equal((await app.message("status")).ready,false);
  assert.equal((await app.message("repair")).ready,true);
});

test("the installed dock reserves conversation space without shifting the relative composer", async () => {
  const css = await readFile("app/components/AppChrome.css","utf8");
  assert.match(css,/\.agent-workspace\s*\{\s*--frame:[^}]*var\(--dock\)/);
  assert.doesNotMatch(css,/\.agent-composer[^{]*\{\s*bottom:/);
});

test("the install action stays in the menu scroll flow even on short screens", async () => {
  const css = await readFile("app/globals.css","utf8");
  assert.match(css,/\.mobile-menu-panel > \* \{flex:none\}/);
  assert.doesNotMatch(css,/\.mobile-install-row\s*\{[^}]*(?:position:sticky|overflow:hidden)/);
});

test("simultaneous shell preparations share one job and ignore foreign messages", async () => {
  const app=worker();
  await app.message("repair","https://example.org");
  assert.equal(app.requests,0);
  await Promise.all([app.install(),app.message("repair"),app.message("repair")]);
  const once=app.requests;
  assert.ok(once>0);
  await app.install();
  assert.equal(app.requests,once*2);
});

test("an HTML fallback for a chunk triggers only one retry and never poisons the cache",async()=>{
  for(const type of ["text/javascript","text/html"]) {
    const app=worker((request,options)=>new Response("body",{headers:{"Content-Type":options?.cache==="reload"?type:"text/html"}}));
    const response=await app.request("/_next/static/app.js?dpl=release","cors");
    assert.equal(app.requests,2);
    assert.equal(response.status,type==="text/javascript"?200:0);
    assert.equal(app.files.size,type==="text/javascript"?1:0);
  }
});

test("storage restrictions do not block a valid online response",async()=>{
  const app=worker((request,options)=>new Response(options?"body":"",{headers:{"Content-Type":"text/css","Cache-Control":"no-store"}}));
  const result=await app.request("/_next/static/app.css","cors");
  assert.equal(await result.text(),"body");
  assert.equal(app.files.size,0);
});

test("removed pages, downloads and private responses cannot reappear offline",async()=>{
  for(const init of [{status:410,headers:{"Content-Length":"0"}},{status:404},{headers:{Vary:"Accept-Encoding, Cookie"}},{headers:{Vary:"Authorization"}},{headers:{"Content-Disposition":"attachment"}},{headers:{"Cache-Control":"private"}}]){
    const app=worker(()=>new Response("new",{...init,headers:{"Content-Type":"text/html",...init.headers}}));
    app.files.set("/blog/",new Response("old"));
    assert.equal((await app.request("/blog/")).status,init.status??200);
    assert.equal(app.files.size,0);
  }
});

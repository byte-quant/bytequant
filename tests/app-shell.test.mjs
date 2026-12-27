import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";
import {runInNewContext} from "node:vm";

const script = await readFile("public/sw.js", "utf8");
function worker() {
  const handlers = {};
  const origin = "https://bytequant.org";
  const files = new Map();
  const cache = {
    put: async (path, response) => files.set(path, response),
    match: async path => files.get(path)?.clone(),
    keys: async () => [...files.keys()].map(path=>({url:new URL(path,origin).href,pathname:path})),
    delete: async key => files.delete(key.pathname)
  };
  let failure;
  runInNewContext(script, {
    URL, Set, Promise, Response,
    self: { location:{origin}, addEventListener:(name, fn)=>{handlers[name]=fn;} },
    caches: { open: async()=>cache },
    fetch: async path => {
      const type = path.endsWith(".js") ? "text/javascript" : path.endsWith(".css") ? "text/css" : "text/html";
      const body = path.endsWith("/") ? '<script src="/_next/static/main.js"></script><link href="/_next/static/main.css">' : "data";
      return new Response(path === failure ? "" : body, {headers:{"Content-Type":type}});
    }
  });
  return {
    files,
    install(path) { failure=path; let pending; handlers.install({waitUntil:promise=>{pending=promise;}}); return pending; },
    async message(data) {
      let reply, pending;
      handlers.message({data, ports:[{postMessage:value=>{reply=value;}}], waitUntil:promise=>{pending=promise;}});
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

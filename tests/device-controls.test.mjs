import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import assert from "node:assert/strict";
import test from "node:test";
import { dataGroups, deviceData, conversationKey, readingKey, newsFavoritesKey, savedCommunityKey } from "../app/lib/device-data.ts";
import { consentStorageKey, favoritesStorageKey, usageStorageKey, readConsent, saveConsent } from "../app/lib/consent.ts";
import { protectedResult, shareable } from "../app/lib/tool-transfer.ts";
import { hasPrivateDetails } from "../app/lib/agent-search-intent.ts";
import { csvPreview, localDateField, parseLocalDate, pageSelection, sameLocalInstant } from "../app/lib/output-inspection.ts";

function storage() {
  const keys = new Map();
  return {
    setItem: (name,value) => keys.set(name,value),
    getItem: name => keys.get(name) ?? null,
    removeItem: name => keys.delete(name),
  };
}

test("device controls clear only their own allowlisted group and storage area", t => {
  const localStorage=storage(), sessionStorage=storage();
  const previous = globalThis.window;
  t.after(()=>{ if (previous) globalThis.window=previous; else delete globalThis.window; });
  globalThis.window = Object.assign(new EventTarget(), {localStorage,sessionStorage});
  const keep=["bytequant:nostr-identity:v1","bytequant:community-feed:v4","another-app"];
  for(const key of [...keep,newsFavoritesKey,savedCommunityKey,readingKey("de"),readingKey("tr")]) localStorage.setItem(key,"x");
  sessionStorage.setItem(conversationKey("zh"),"x");
  localStorage.setItem(conversationKey("zh"),"unrelated");
  saveConsent(true);
  localStorage.setItem(usageStorageKey,"x");
  for(const group of dataGroups) {
    assert.equal(deviceData(group,"inspect"),"present");
    assert.equal(deviceData(group,"remove"),"empty");
    for(const key of keep) assert.equal(localStorage.getItem(key),"x");
  }
  assert.equal(readConsent().preferences,true);
  assert.equal(localStorage.getItem(conversationKey("zh")),"unrelated");
  assert.equal(sessionStorage.getItem(conversationKey("zh")),null);
  globalThis.window.localStorage = null;
  assert.equal(deviceData("guides","remove"),"unavailable");
});

test("invalid consent and failed writes fail closed without erasing bookmarks", t => {
  const previous=globalThis.window;
  t.after(()=>{ if (previous) globalThis.window=previous; else delete globalThis.window; });
  const localStorage=storage();
  globalThis.window = Object.assign(new EventTarget(), {localStorage});
  const now = Date.now();
  const choice={version:1,preferences:true,decidedAt:now-1000,expiresAt:now+10000};
  for(const value of ["[", "", JSON.stringify({...choice,decidedAt:now+99999}),
    JSON.stringify({...choice,expiresAt:now-500}),JSON.stringify({...choice,expiresAt:now+365*86400000})]) {
    for(const key of [usageStorageKey,favoritesStorageKey,readingKey("en")]) localStorage.setItem(key,"x");
    localStorage.setItem(consentStorageKey,value);
    assert.equal(readConsent(),null);
    assert.equal(localStorage.getItem(usageStorageKey),null);
    assert.equal(localStorage.getItem(favoritesStorageKey),null);
    assert.equal(localStorage.getItem(readingKey("en")),"x");
  }
  saveConsent(true);
  localStorage.setItem(usageStorageKey,"x");
  localStorage.setItem=()=>{throw new Error("blocked")};
  assert.equal(saveConsent(false).preferences,false);
  assert.equal(readConsent().preferences,false);
  assert.equal(localStorage.getItem(usageStorageKey),null);
  assert.equal(readConsent(true),null);
});

test("private chat material and secret tool results stay out of secondary storage",()=>{
  for(const input of ["a@example.org","Ａ＠example.org","tel +44 1234 567890","url?access_token=sample","api_key=example"])
    assert.ok(hasPrivateDetails(input),input);
  for(const slug of ["guclu-parola-uretici","hatirlanabilir-parola-uretici","jwt-decoder"]) {
    assert.ok(protectedResult(slug,"sample"));
    assert.equal(shareable(slug,"sample"),false);
  }
  assert.equal(shareable("metin-temizleyici","https://example.org/?token=test"),false);
  assert.equal(shareable("metin-temizleyici","one two three"),true);
});

test("service worker bypasses sensitive requests and respects cache directives", async()=>{
  const source=await readFile("public/sw.js","utf8");
  const origin="https://bytequant.org", handlers={}, writes=[];
  const guide="/blog/accessible-local-tools-error-feedback/";
  let policy;
  runInNewContext(source,{
    URL, Response, self:{location:{origin},addEventListener:(name,fn)=>{handlers[name]=fn;}},
    caches:{open:async()=>({match:async()=>undefined,put:async path=>writes.push(path),keys:async()=>writes.map(path=>({url:origin+path}))})},
    fetch:async()=>new Response("page",{headers:{"content-type":"text/html","cache-control":policy}})
  });
  for (const [extra,cache] of [[{Authorization:"example"},"default"],[{Range:"bytes=0-1"},"default"],[{},"no-store"]]) {
    handlers.fetch({request:{method:"GET",url:origin+guide,cache,headers:new Headers(extra),mode:"navigate"},
      respondWith:()=>assert.fail("expected network bypass")});
  }
  for(const cacheControl of ["private, max-age=20","NO-STORE","public, no-cache","public, max-age=90"]) {
    policy=cacheControl;
    let response;
    handlers.fetch({request:{method:"GET",url:origin+guide,mode:"navigate",headers:new Headers()},respondWith:r=>{response=r;}});
    assert.equal(await (await response).text(),"page");
  }
  // Public cache headers alone must never opt another route or a query into storage.
  for(const path of ["/guide/","/share-target/",guide+"?draft=private"]){
    let response;
    handlers.fetch({request:{method:"GET",url:origin+path,mode:"navigate",headers:new Headers()},respondWith:r=>{response=r;}});
    assert.equal(await (await response).text(),"page");
  }
  assert.deepEqual(writes,[guide]);
});

test("page order, malformed ranges and overlapping selections",()=>{
  assert.deepEqual(pageSelection("4,2-3,2,1",4),[3,1,2,0]);
  for(const input of ["","1,,2","2-1","1-5","0","1,", "1,".repeat(2000)]) assert.equal(pageSelection(input,4),null);
});

test("preview respects quoting, leading zeros, uneven records and display bounds",()=>{
  const view=csvPreview('id,name,price\n07,"Pen, blue",18\n08,blank',"en");
  assert.deepEqual(view.preview[1],["07","Pen, blue","18"]);
  assert.equal(view.drift,1);
  const long=csvPreview("a,b\n"+"1,2\n".repeat(20),"de");
  assert.equal(long.preview.length,6);
  assert.equal(long.clipped,true);
  assert.equal(long.records,20);
});

test("the calendar round trip preserves milliseconds and rejects impossible dates",()=>{
  for(const time of [-1,0,1700000000123]){
    const date = new Date(time);
    assert.equal(sameLocalInstant(date),true);
    assert.equal(parseLocalDate(localDateField(date)).getTime(),time);
  }
  assert.equal(parseLocalDate("2026-02-29T00:00"),null);
  assert.equal(parseLocalDate(""),null);
  assert.equal(localDateField(new Date(8640000000000000)),"");
});

test("privacy and cookie pages offer the same targeted controls in each language",async()=>{
  for(const path of ["gizlilik-politikasi","cerez-politikasi","en/privacy","de/privacy","zh/privacy","en/cookies","de/cookies","zh/cookies"]) {
    const page=await readFile("out/"+path+"/index.html","utf8");
    const block=page.split('id="device-data"')[1]?.split('</section>')[0];
    assert.ok(block, path);
    assert.equal((block.match(/<li>/g) ?? []).length, dataGroups.length, path);
    assert.equal((block.match(/aria-expanded="false"/g) ?? []).length,dataGroups.length,path);
    assert.ok(block.includes('role="status"'));
  }
});

test("all five editorial activities render without a network connection, three inside disclosure", async()=>{
  for(const path of ["topluluk","en/community","de/community","zh/community"]) {
    const html=await readFile("out/"+path+"/index.html","utf8");
    const content=html.split("</main>")[0];
    const [first,more]=content.split('<details class="community-examples-more">');
    assert.equal((first.match(/data-origin="editorial-example"/g)??[]).length,2,path);
    assert.equal((more.match(/data-origin="editorial-example"/g)??[]).length,3,path);
  }
});

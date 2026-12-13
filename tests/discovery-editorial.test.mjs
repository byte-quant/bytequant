import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {publicTools} from "../app/lib/tools.ts";
import {problems} from "../app/lib/reasoning-problems.ts";
import {taskForQuery,searchTerms,relevance} from "../app/lib/search-text.ts";
import {runFrontierTool} from "../app/components/FrontierWorkbenches.tsx";

test("every public tool owns a distinct nonempty reasoning exercise",()=>{
  assert.deepEqual(Object.keys(problems).sort(),publicTools.map(t=>t.slug).sort());
  const prompts=new Set();
  for(const [slug,tuple] of Object.entries(problems)){
    assert.equal(tuple.length,4,slug);
    assert.ok(tuple.every(value=>value.trim()),slug);
    assert.notEqual(tuple[1],tuple[2],slug);
    assert.ok(!prompts.has(tuple[0]),slug);
    prompts.add(tuple[0]);
  }
  assert.equal(problems["birim-fiyat-karsilastirici"][1],"750 g");
  assert.equal(problems["yanit-suresi-yuzdelik-hesaplayici"][1],"19");
});

test("intent, typo recovery, stopwords and ambiguous file types",()=>{
  for(const [query,slug] of [
    ["Ev arkadaşımla kirayı paylaşmak istiyorum","kira-paylasim-hesaplayici"],
    ["Remove location from a photo","exif-meta-veri-temizleyici"],
    ["Zwei Texte vergleichen","metin-farki-diff"],
    ["照片转 PDF","gorselden-pdf"],
    ["JSON to CSV","json-csv-donusturucu"]
  ]) assert.equal(taskForQuery(query),slug);
  assert.notEqual(taskForQuery("pdf 1 MB"),"gorsel-sikistirici");
  assert.ok(relevance(searchTerms("comrpess"),"compress photos","")>0);
  assert.equal(relevance(searchTerms("how do I"),"compress",""),-1);
});

test("UTC event dates must exist and be ordered, contact lines preserve UTF-8",async()=>{
  for(const [start,end] of [["20260229T080000Z","20260301T090000Z"],["20260110T080000Z","20260110T080000Z"],["20260112T080000Z","20260110T080000Z"]]){
    await assert.rejects(runFrontierTool("ical-etkinlik-olusturucu","title=Demo\nstart="+start+"\nend="+end),/invalid-calendar/);
  }
  const name="Ö测试".repeat(35);
  const card=await runFrontierTool("vcard-kisi-karti-olusturucu","name="+name+"\nphone=+1 555 0100");
  assert.ok(card.output.split("\r\n").every(x=>Buffer.byteLength(x)<=75));
  assert.ok(card.output.replaceAll("\r\n ","").includes("FN:"+name));
  assert.match(card.output,/TEL;VALUE=text:/);
  const roman="roma-rakami-donusturucu";
  for(const value of ["","MMMM","IIII","M".repeat(5000)]) await assert.rejects(runFrontierTool(roman,value));
  assert.equal((await runFrontierTool(roman,problems[roman][0])).output,problems[roman][1]);
});

test("every sitemap language target exists and points back to the same group",()=>{
  const xml=readFileSync(new URL("../out/sitemap.xml",import.meta.url),"utf8");
  const entries=new Map();
  for(const [,block] of xml.matchAll(/<url>([\s\S]+?)<\/url>/g)){
    const url=block.match(/<loc>(.*?)<\/loc>/)[1];
    const links=Array.from(block.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g),m=>[m[1],m[2]]);
    assert.ok(!entries.has(url),url);
    assert.ok(links.some(([,href])=>href===url),url);
    assert.equal(links.length,new Set(links.map(([lang])=>lang)).size,url);
    assert.ok(links.some(([lang])=>lang==="x-default"),url);
    assert.ok(Number.isFinite(Date.parse(block.match(/<lastmod>(.*?)<\/lastmod>/)[1])),url);
    entries.set(url,links);
  }
  assert.ok(entries.size>=publicTools.length*4);
  for(const [url,links] of entries)for(const [,href] of links)assert.deepEqual(entries.get(href),links,url+" -> "+href);
});

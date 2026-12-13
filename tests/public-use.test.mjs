import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {taskForQuery} from "../app/lib/search-text.ts";
import {getToolGuidanceDetails} from "../app/lib/tool-guidance.ts";
import {publicTools} from "../app/lib/tools.ts";

test("intent resolves everyday requests to a working tool across languages",()=>{
  for(const [q,slug] of [
    ["Fotoğrafımı 1 MB'a düşürmek istiyorum","gorsel-sikistirici"],
    ["combine my PDFs","pdf-birlestirme"],["Rechnung teilen","bahsis-hesap-bolusturucu"],
    ["照片转 PDF","gorselden-pdf"],["JSON hatası bul","json-bicimlendirici"]
  ]){
    assert.equal(taskForQuery(q),slug);
    assert.ok(publicTools.some(t=>t.slug===slug));
  }
  assert.equal(taskForQuery("pdf"),undefined);
});

test("latency uses order statistics, never timezone guidance",()=>{
  const tool=publicTools.find(t=>t.slug==="yanit-suresi-yuzdelik-hesaplayici");
  const details=getToolGuidanceDetails(tool);
  for(const lang of ["tr","en","de","zh"]){
    assert.match(details.verification[lang],/900/);
    assert.doesNotMatch(details.output[lang],/zone|saat dilimi|zeitzone|时区/i);
  }
});

test("static examples, navigation and target limits survive export",()=>{
  const page=route=>readFileSync(new URL("../out/"+route+"/index.html",import.meta.url),"utf8").split("</main>")[0];
  for(const locale of ["","en/","de/","zh/"]){
    const dir=locale+"tools/";
    const root=locale?dir:"araclar/";
    const timing=page(root+"yanit-suresi-yuzdelik-hesaplayici");
    assert.match(timing,/class="task-demo"/);
    assert.match(timing,/p95/);
    assert.match(timing,/#(?:guide-)?section-\d/);
    assert.match(page(root+"gorsel-sikistirici"),/1 MB/);
    assert.doesNotMatch(page(locale?locale+"updates":"guncel"),/\/image-article\/|beginner.s?-guide/i);
  }
});

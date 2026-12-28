import additions from "../app/lib/guide-field-notes.json" with { type: "json" };
import exercises from "../app/lib/tool-exercises.json" with { type: "json" };
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {publicTools} from "../app/lib/tools.ts";
import {guideResults, guideRuns} from "../app/lib/guide-results.ts";
import {walkthroughs} from "../app/lib/guide-walkthroughs.ts";
import {toolPath,postPath} from "../app/lib/site.ts";
import {guideModified} from "../app/lib/guide-cases.ts";
import {toolExampleReviewDate} from "../app/lib/editorial-release.ts";
const read=path=>readFileSync("out/"+path.split('/').filter(Boolean).join('/')+"/index.html","utf8").split("</main>")[0];
const escape=value=>value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#x27;");
for(const locale of ["tr","en","de","zh"]){
  test("Applied tool steps and independent guide checks · "+locale,()=>{
    assert.equal(Object.keys(guideResults).length,63);
    const seen=new Set();
    for(const [slug,row] of Object.entries(guideResults)){
      const tool=publicTools.find(t=>t.slug===slug);
      const page=read(toolPath(locale,slug));
      assert.ok(page.includes('id="how-to-step-3"'),slug);
      const revised = Object.hasOwn(exercises,slug) || ["paket-manifestosu-denetleyici","csv-ayirac-tespit-araci","yuzde-dagilim-dengeleyici"].includes(slug);
      assert.equal(toolExampleReviewDate(slug), revised ? "2026-12-21" : "2026-12-20");
      const [run,verify]=tool.steps[locale].slice(1);
      for(const item of [run,verify,row[locale]]){
        assert.ok(item && !seen.has(item) && item!==tool.description[locale],slug);
        seen.add(item);
      }
      assert.ok(page.includes(escape(run)) && page.includes(escape(verify)),slug);
    }
  });
  test("Five worked decisions are visible in guide bodies · "+locale,()=>{
    assert.equal(Object.keys(walkthroughs).length,5);
    for (const [slug,entry] of Object.entries(walkthroughs)){
      const page=read(postPath(locale,slug));
      assert.equal(guideModified(slug,locale,"2026-12-12"),additions[slug]?.[locale] ? "2026-12-28" : "2026-12-20");
      const example=page.match(/<article class="case-reading guide-trial">([\s\S]*?)<\/article>/u)?.[1];
      for(const item of entry[locale]) assert.ok(example?.includes(escape(item)),slug);
    }
  });
}

test("literal XML entities survive in visible instructions and HowTo JSON-LD", () => {
  const page = read(toolPath("tr", "xml-bicimlendirici-dogrulayici"));
  assert.ok(page.includes("&lt;p&gt;A &amp;amp; B&lt;/p&gt;"));
  const schema = [...page.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
    .flatMap(match => JSON.parse(match[1])).find(item => item["@type"] === "HowTo");
  assert.ok(schema.step[1].text.includes("<p>A &amp; B</p>"));
  assert.ok(page.includes(escape(schema.step[1].text)));
});

test("the order lesson, trust link and true totals are present without hydration", () => {
  for (const lang of ["tr","en","de","zh"]) {
    const page=read(lang==="tr"?"/":"/"+lang);
    const lesson=page.split('id="order-example"')[1].split("</section>")[0];
    assert.equal((lesson.match(/name="order-key"/g) ?? []).length,2);
    assert.match(lesson,/45<\/strong>/);
    assert.match(lesson,/95<\/strong>/);
    assert.ok(lesson.includes(toolPath(lang,"csv-tekil-satir-ayiklayici")));
    const full = readFileSync("out/"+(lang==="tr"?"":lang+"/")+"index.html","utf8");
    assert.ok(full.includes('href="/ads.txt"'));
  }
});

test("the two operations guides render their own eight actions and results", () => {
  for (const locale of ["tr", "en", "de", "zh"]) {
    const pages = ["dayanikli-api-retry-webhook-teslim-rehberi", "performans-yedekleme-surum-operasyon-rehberi"]
      .map(slug => read(postPath(locale, slug)));
    assert.equal(Object.keys(guideRuns).length, 8);
    for (const [slug, run] of Object.entries(guideRuns)) {
      assert.equal(pages.filter(page => run[locale].every(value => page.includes(escape(value)))).length, 1, slug);
    }
  }
});

test("the exported seller file matches the original and has explicit crawler access", () => {
  const robots = readFileSync("out/robots.txt", "utf8");
  for (const crawler of ["*", "Mediapartners-Google"]) {
    const block = robots.split(/\n\s*\n/).find(group => group.startsWith("User-Agent: " + crawler + "\n"));
    assert.ok(block?.includes("Allow: /ads.txt"));
  }
  assert.deepEqual(readFileSync("out/ads.txt"), readFileSync("public/ads.txt"));
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { processTool } from "../app/components/DiscoveryWorkbenches.tsx";
import { toolExampleReviewDate } from "../app/lib/editorial-release.ts";
import { publicTools } from "../app/lib/tools.ts";
import inputs from "../scripts/decision-inputs.json" with { type: "json" };
import notes from "../app/lib/decision-notes.json" with { type: "json" };
import results from "../app/lib/decision-results.json" with { type: "json" };

test("a displayed pointer can be reused with literal slash and tilde keys", () => {
  const run = pointer => processTool("json-pointer-gezgini", '{"a/b":{"~id":"C7"},"a":{"b":9}}',pointer,"en").output;
  assert.match(run("/a/b"),/VALUE\n9$/);
  const path = "/a~1b/~0id";
  assert.ok(run(path).includes(path+" · string"));
  assert.match(run(path),/VALUE\n"C7"$/);
  assert.throws(()=>run("/toString"));
  assert.throws(()=>run("/~2"));
});

test("every case pairs two different computed results with its own published interpretation", () => {
  assert.equal(Object.keys(inputs).length,220);
  assert.deepEqual(Object.keys(results).sort(),Object.keys(notes).sort());
  assert.deepEqual(Object.keys(inputs).sort(),Object.keys(notes).sort());
  const signals = new Set(), texts = new Set(), experiments = new Set();
  const dates = new Map();
  for (const [slug,copy] of Object.entries(notes)) {
    const date = toolExampleReviewDate(slug);
    dates.set(date, (dates.get(date) ?? 0) + 1);
    assert.ok(!signals.has(copy.signal),slug);
    signals.add(copy.signal);
    const pair = JSON.stringify(inputs[slug]);
    assert.ok(!experiments.has(pair),slug);
    experiments.add(pair);
    for (const locale of ["tr","en","de","zh"]) {
      const id = slug+"/"+locale;
      const runs = results[slug][locale];
      assert.equal(runs.length,2,id);
      assert.notDeepEqual(runs[0].input,runs[1].input,id);
      assert.notEqual(runs[0].output,runs[1].output,id);
      for(const run of runs) {
        assert.ok(run.input.length && run.output.trim(),id);
        assert.doesNotMatch(run.output,/\b(?:undefined|NaN|Infinity)\b/,id);
      }
      const text = copy[locale];
      assert.ok(text && !texts.has(text),id);
      texts.add(text);
      const base = locale === "tr" ? "araclar" : locale+"/tools";
      const html = readFileSync(new URL("../out/"+base+"/"+slug+"/index.html",import.meta.url),"utf8");
      const body = html.match(/<article class="decision-case"[^>]*>([\s\S]*?)<\/article>/)?.[1];
      assert.ok(body,id);
      assert.equal((body.match(/<h4>/g)??[]).length,2,id);
      const visible = body.replace(/<[^>]+>/g,"").replaceAll("&#x27;","'").replaceAll("&quot;",'"')
        .replaceAll("&lt;","<").replaceAll("&gt;",">").replaceAll("&amp;","&");
      assert.ok(visible.includes(text) && visible.includes(copy.signal),id);
      for (const { output } of runs) {
        const value = ["satir-sonu-donusturucu","json-string-kacis-donusturucu"].includes(slug) ? JSON.stringify(output) : output;
        assert.ok(visible.includes(value),id);
      }
    }
  }
  assert.deepEqual(Object.fromEntries(dates), {"2026-12-20":110,"2026-12-21":110});
});

test("decisions agree with boundary values in the workbenches", () => {
  for(const [slug, left, right] of [
    ["prompt-rubrik-puanlayici","70/100","76.67/100"],
    ["saklama-suresi-son-tarih-hesaplayici","2024-02-29","2025-03-01"],
    ["api-hata-zarfi-dogrulayici","! | traceId/requestId","✓ | traceId/requestId"],
    ["kuyruk-kapasite-planlayici","120.0%","60.0%"],
    ["renk-kontrast-denetleyici","4.48:1","4.54:1"],
    ["nakit-pisti-hesaplayici","6 months","4 months"],
    ["vardiya-kapsama-hesaplayici","Shortage","Covered"],
    ["csv-satir-fark-uzlastirici","Changed","Removed"],
    ["olasilik-hesaplayici","P(A ∩ B): 25%","P(A ∩ B): 0%"],
    ["tanimlayici-istatistik-hesaplayici","Mean: 6","Mean: 24"],
    ["guven-araligi-hesaplayici","1.96","0.98"],
    ["web-vitals-ornek-analizoru","2200","4200"],
  ]) {
    assert.ok(results[slug].en[0].output.includes(left),slug);
    assert.ok(results[slug].en[1].output.includes(right),slug);
  }
});

test("each instruction in the reviewed tools is distinct across the catalogue", () => {
  for (const lang of ["tr","en","de","zh"]) {
    for (let i=0; i<3; i++) {
      const counts = new Map();
      for (const tool of publicTools) {
        const text = tool.steps[lang][i].trim();
        counts.set(text,(counts.get(text) ?? 0)+1);
      }
      for (const tool of publicTools.filter(tool=>notes[tool.slug])) {
        assert.equal(counts.get(tool.steps[lang][i].trim()),1,tool.slug+"/"+lang+"/"+i);
      }
    }
  }
});

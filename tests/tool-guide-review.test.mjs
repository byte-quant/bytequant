import additions from "../app/lib/guide-field-notes.json" with { type: "json" };
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { demoFor, processTool } from "../app/components/ProductivityWorkbenches.tsx";
import { sampleFields } from "../app/components/TaskInputs.tsx";
import { reviewTasks, reviewTask } from "../app/lib/review-tasks.ts";
import { chapters } from "../app/lib/essential-chapters.ts";
import { guideModified } from "../app/lib/guide-cases.ts";
import { postPath } from "../app/lib/site.ts";

const verified = JSON.parse(readFileSync("app/lib/verified-examples.json", "utf8"));
const fuel = "yakit-maliyeti-hesaplayici";
const goal = "birikim-hedefi-planlayici";

for (const locale of ["tr","en","de","zh"]) {
  test(locale + " guided fields show their actual results and reject incomplete trips", () => {
    const input = JSON.parse(demoFor(fuel));
    const run = change => processTool(fuel,JSON.stringify({...input,...change}),locale).output;
    assert.equal(run({litersPer100Km:"6,4"}),verified[fuel][locale].output);
    assert.equal(run({distanceKm:840,trips:1}),run({}));
    for (const change of [{trips:0},{trips:1.2},{distanceKm:" "},{pricePerLiter:"1x"},{litersPer100Km:null}]) {
      assert.throws(()=>run(change));
    }
    for (const slug of [fuel,goal,"bilesik-faiz-hesaplayici","tempo-hiz-donusturucu","sayi-tabani-donusturucu",
      "srt-altyazi-zaman-kaydirici","css-gradient-olusturucu","css-box-shadow-olusturucu",
      "changelog-bicimlendirici","csv-sql-insert-olusturucu","parola-politikasi-olusturucu"]) {
      const fields = sampleFields(slug,demoFor(slug),locale);
      assert.ok(fields?.every(([label,value])=>label && value),slug);
      assert.deepEqual(verified[slug][locale].input,fields);
      assert.equal(verified[slug][locale].output,processTool(slug,demoFor(slug),locale).output);
    }
    assert.equal(processTool(goal,JSON.stringify({...JSON.parse(demoFor(goal)),annualRate:0}),locale).metrics[0].value,60);
    assert.throws(()=>processTool("css-gradient-olusturucu",JSON.stringify({colors:["url(x)","#123456"]}),locale));
  });

  test(locale + " review tasks use distinct, reproducible checks", () => {
    const outputs = new Set();
    for(const [slug,task] of Object.entries(reviewTasks)) {
      const result=reviewTask(slug,task.sample[locale],locale);
      assert.equal(result.output,verified[slug][locale].output);
      outputs.add(result.output);
      assert.throws(()=>reviewTask(slug," ",locale));
    }
    assert.equal(outputs.size,7);
    const rubric = "model-karsilastirma-rubrigi";
    assert.throws(()=>reviewTask(rubric,"A=0",locale));
    assert.match(reviewTask(rubric,"A=1\nB=3",locale).output,/25.*\n.*75/);
    const source = date => reviewTask("rag-kaynak-kalite-puanlayici","A|primary|"+date+"|full text|no conflict",locale).output;
    assert.match(source("2024-02-29"),/4\/4/);
    assert.match(source("2025-02-29"),/3\/4/);
  });

  test(locale + " rewritten guide chapters have distinct text and working navigation targets", () => {
    const paragraphs=new Set();
    for (const [slug,items] of Object.entries(chapters)) {
      const page=readFileSync("out"+postPath(locale,slug).replace(/\/$/,"")+"/index.html","utf8").split("</main>")[0];
      const date = slug === "liste-csv-json-cihazda-temizleme" ? "2026-12-20" : "2026-12-21";
      assert.equal(guideModified(slug,locale,"2026-12-18"),additions[slug]?.[locale] ? "2026-12-28" : date);
      assert.match(page,/id="guide-index"/);
      assert.match(page,/href="#guide-practice"/);
      assert.match(page,/id="guide-practice"/);
      for(const chapter of items) {
        const [heading,...body]=chapter[locale];
        assert.ok(page.includes(heading),slug+" "+heading);
        for(const part of body) {
          assert.ok(!paragraphs.has(part),part);
          paragraphs.add(part);
        }
      }
    }
    assert.equal(paragraphs.size,36);
  });
}

import additions from "../app/lib/guide-field-notes.json" with { type: "json" };
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import { postPath, toolPath } from "../app/lib/site.ts";
import { publicTools } from "../app/lib/tools.ts";
import { toolExampleReviewDate } from "../app/lib/editorial-release.ts";
import { guideModified } from "../app/lib/guide-cases.ts";
import tools from "../app/lib/tool-exercises.json" with {type:"json"};
import guides from "../app/lib/guide-exercises.json" with {type:"json"};

function read(path) {
  const page = readFileSync("out/" + path.split("/").filter(Boolean).join("/") + "/index.html","utf8");
  return page.split("</main>")[0].replaceAll("&#x27;", "'").replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
}

for (const lang of ["tr","en","de","zh"]) {
  test("Tool exercises and individual instructions · " + lang, () => {
    assert.equal(Object.keys(tools).length,96);
    const texts = new Set();
    for (const [slug,row] of Object.entries(tools)) {
      const html = read(toolPath(lang,slug));
      const exercise = html.match(/<article [^>]*id="tool-exercise"[^>]*>([\s\S]*?)<\/article>/)?.[1];
      assert.ok(exercise,slug);
      assert.equal(row[lang].length,2);
      for (const item of row[lang]) {
        assert.ok(item.trim() && !texts.has(item) && exercise.includes(item),slug + " " + item);
        texts.add(item);
      }
      const tool = publicTools.find(t=>t.slug === slug);
      for (const [i,step] of tool.steps[lang].entries()) {
        assert.equal(publicTools.filter(t=>t.steps[lang][i].trim()===step.trim()).length,1,slug+" step "+i);
        assert.doesNotMatch(step,/Lokale Verarbeitung starten|Prüfen Sie danach Folgendes|运行设备端处理|验收检查：/);
        assert.ok(html.includes(step),slug+" "+step);
      }
      assert.equal(toolExampleReviewDate(slug),"2026-12-21");
    }
  });
  test("Guide sections appear in navigation and article body · " + lang, () => {
    assert.equal(Object.keys(guides).length,37);
    const paragraphs = new Set();
    for (const [slug,row] of Object.entries(guides)) {
      const html = read(postPath(lang,slug));
      const [heading,...body] = row[lang];
      assert.equal(body.length,2);
      const section = html.split("<section ").find(s=>s.includes("<h2>"+heading+"</h2>"));
      const id = section?.match(/id="([^"]+)"/)?.[1];
      assert.ok(id && html.includes('href="#'+id+'"'),slug);
      for (const text of body) {
        assert.ok(!paragraphs.has(text) && section.includes("<p>"+text+"</p>"),slug);
        paragraphs.add(text);
      }
      assert.equal(guideModified(slug,lang,"2026-12-10"),additions[slug]?.[lang] ? "2026-12-28" : "2026-12-21");
      assert.equal(guideModified(slug,lang,"2027-01-01"),"2027-01-01");
    }
  });
}

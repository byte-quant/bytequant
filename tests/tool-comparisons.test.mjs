import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { publicTools } from "../app/lib/tools.ts";
import { locales } from "../app/lib/site.ts";
import { localizedSample } from "../app/lib/localized-samples.ts";
import { processTool } from "../app/components/ExpansionWorkbenches.tsx";
import { runFrontierTool } from "../app/components/FrontierWorkbenches.tsx";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const comparisons = JSON.parse(read("app/lib/tool-comparisons.json"));
const verified = JSON.parse(read("app/lib/verified-examples.json"));

test("every public tool has a distinct comparison and a localized decision", () => {
  assert.deepEqual(Object.keys(comparisons).sort(), publicTools.map(t => t.slug).sort());
  const pairs = new Set();
  const decisions = new Set();
  for (const [slug, { pair, note }] of Object.entries(comparisons)) {
    assert.equal(pair.length, 2, slug);
    assert.ok(pair.every(item => item.trim()), slug);
    assert.notEqual(pair[0].trim(), pair[1].trim(), slug);
    const signature = JSON.stringify([...pair].sort());
    assert.ok(!pairs.has(signature), slug);
    pairs.add(signature);
    for (const locale of locales) {
      const decision = note[locale].trim();
      assert.ok(decision && !decisions.has(decision), slug + "/" + locale);
      decisions.add(decision);
    }
  }
});

test("the exported HTML includes the comparison, decision and working return target without JavaScript", () => {
  for (const { slug } of publicTools) {
    const { pair, note } = comparisons[slug];
    for (const locale of locales) {
      const dir = locale === "tr" ? "araclar/" : locale + "/tools/";
      const page = read("out/" + dir + slug + "/index.html");
      const section = page.match(/<figure [^>]*id="tool-comparison"[^>]*>([\s\S]*?)<\/figure>/)?.[1];
      const id = dir + slug;
      assert.ok(section && page.includes('id="tool-workbench"'), id);
      assert.ok(section.includes('href="#tool-workbench"'), id);
      const content = section.replace(/<[^>]+>/g, "").replaceAll("&gt;", ">").replaceAll("&lt;", "<")
        .replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
      for (const text of [...pair, note[locale]]) assert.ok(content.includes(text), id + " " + text);
    }
  }
});

test("every tool describes its own input instead of sharing a category prompt", () => {
  for (const locale of locales) {
    const inputs = publicTools.map(({ steps }) => steps[locale][0].trim());
    assert.ok(inputs.every(Boolean));
    assert.equal(new Set(inputs).size, publicTools.length, locale);
  }
});

test("localized examples in the guide use the same values as the workbench", () => {
  for (const { slug } of publicTools) {
    if (!localizedSample(slug, "en")) continue;
    for (const locale of ["de", "en", "zh"]) {
      const values = localizedSample(slug, locale);
      const { input, output } = verified[slug][locale];
      assert.deepEqual(input.slice(0, values.length).map(([, v]) => v), values, slug + "/" + locale);
      assert.ok(output.trim());
    }
  }
});

test("query examples preserve repeated, empty and inherited key names as data", () => {
  const result = processTool("sorgu-dizesi-json-donusturucu", "?tag=&tag=b&constructor=x&__proto__=y", "", "default", "en");
  assert.deepEqual(JSON.parse(result.output), { tag: ["", "b"], constructor: "x", ["__proto__"]: "y" });
});

test("Chinese examples work without ASCII word boundaries or spaces between sentences", async () => {
  const result = await runFrontierTool("cumle-uzunluk-dagilimi", "今天下雨。明天呢？", "", "default", "zh");
  assert.equal(result.metrics[0][1], 2);
  const citations = processTool("atif-yer-tutucu-denetleyici", "摘要\n需要来源。", "", "default", "zh");
  assert.match(citations.output, /2: 需要来源/);
});

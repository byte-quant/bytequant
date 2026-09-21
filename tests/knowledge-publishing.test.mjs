import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { learningGuides } from "../app/lib/learning-guides.ts";
import { pathFor, postPath } from "../app/lib/site.ts";

const readPage = (route) => readFile(`out${route === "/" ? "" : route}/index.html`, "utf8");
const bodyOnly = (html) => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
const normalize = (text) => text.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&");

test("all homepages expose reading and participation before tool discovery in initial HTML", async () => {
  for (const locale of ["tr", "en", "de", "zh"]) {
    const html = bodyOnly(await readPage(pathFor(locale, "home")));
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
    for (const marker of ["knowledge-hero", "knowledge-readings", "knowledge-participation"])
      assert.ok(html.indexOf(marker) >= 0 && html.indexOf(marker) < html.indexOf("knowledge-tool-support"), `${locale}: ${marker} precedes tools`);
    const nav = html.match(/<nav class="main-nav"[\s\S]*?<\/nav>/)[0];
    const destinations = [...nav.matchAll(/href="([^"]+)"/g)].map((match) => match[1].replace(/\/$/, ""));
    assert.deepEqual(destinations.slice(0, 3), ["blog", "news", "community"].map((key) => pathFor(locale, key)));
    for (const guide of learningGuides) assert.ok(html.includes(postPath(locale, guide.slug)));
  }
});

test("new guides publish their full explanation, citations and equivalent language routes", async () => {
  for (const locale of ["tr", "en", "de", "zh"]) {
    for (const guide of learningGuides) {
      const html = await readPage(postPath(locale, guide.slug));
      const visible = normalize(bodyOnly(html));
      for (const section of guide.copy[locale].sections)
        for (const paragraph of section.paragraphs) assert.ok(visible.includes(paragraph), `${locale}/${guide.slug}: paragraph must be readable without JS`);
      const article = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
        .flatMap((match) => JSON.parse(match[1])).find((schema) => schema["@type"] === "BlogPosting");
      assert.equal(article.datePublished.slice(0, 10), "2026-09-20");
      assert.deepEqual(article.citation, guide.sources.map((source) => source.url));
      for (const source of guide.sources) assert.ok(visible.includes(`href="${source.url}"`));
      for (const language of ["tr", "en", "de", "zh"]) assert.ok(html.includes(`https://bytequant.org${postPath(language, guide.slug)}`));
    }
  }
});

test("all update directories link readers to the claim-evaluation guide", async () => {
  for (const locale of ["tr", "en", "de", "zh"])
    assert.ok(bodyOnly(await readPage(pathFor(locale, "news"))).includes(postPath(locale, learningGuides[0].slug)));
});

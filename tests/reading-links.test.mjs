import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { practice } from "../app/lib/community-practice.ts";
import { draftIssue } from "../app/lib/community-feed.ts";

const routes = {
  tr: ["", "ajan/", "araclar/", "topluluk/", "guncel/"],
  en: ["en/", "agent/", "tools/", "community/", "updates/"],
  de: ["de/", "agent/", "tools/", "community/", "updates/"],
  zh: ["zh/", "agent/", "tools/", "community/", "updates/"],
};

async function page(path) {
  const html = await readFile(new URL(`../out/${path}index.html`, import.meta.url), "utf8");
  const schema = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(match => JSON.parse(match[1]));
  const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  return { markup, schema };
}

test("editorial exercises are localized, identifiable and start with publishable question titles", async () => {
  for (const [locale,[prefix,,,community,updates]] of Object.entries(routes)) {
    const { markup, schema } = await page(prefix+community);
    const entries = schema.find(item => item["@type"] === "CollectionPage").hasPart;
    assert.equal(entries.length, 5);
    assert.equal(markup.match(/data-origin="editorial-example"/g)?.length, entries.length);
    for (const entry of entries) {
      const id = new URL(entry.url).hash.slice(1);
      const item = practice[id];
      assert.ok(markup.includes('id="' + id + '" class="reader-practice"'));
      assert.equal(entry.name, item.question[locale]);
      assert.equal(entry.text, item.sample + " " + item.check[locale]);
      assert.equal(draftIssue({ title: entry.name, body: "Example text for a private draft.", group: "" }), null);
    }
    for (const source of [schema, (await page(prefix + updates)).schema]) {
      const collection = source.find(item => item["@type"] === "CollectionPage");
      assert.equal(collection.isPartOf["@id"], "https://bytequant.org/#website");
    }
  }
});

test("answer URLs reach the matching localized details, including the final tool check", async () => {
  for (const [prefix,agent,tools] of Object.values(routes)) {
    for (const path of [prefix, prefix+agent, prefix+tools+"json-bicimlendirici/"]) {
      const { markup, schema } = await page(path);
      const faq = schema.find(item => item["@type"] === "FAQPage");
      const entries = faq?.mainEntity ?? schema.find(item => item["@type"] === "CollectionPage").hasPart.hasPart;
      const ids = [...markup.matchAll(/<details id="(answer-\d+)"/g)].map(match=>match[1]);
      assert.ok(ids.length > 0);
      assert.equal(entries.length, ids.length);
      assert.equal(new Set(ids).size, ids.length);
      for (const [index, question] of entries.entries()) {
        assert.equal(question.url, "https://bytequant.org/" + path + "#" + ids[index]);
        assert.ok(question.acceptedAnswer.text.trim());
      }
    }
  }
});

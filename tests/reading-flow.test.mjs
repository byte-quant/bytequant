import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { posts } from "../app/lib/posts.ts";
import { postPath, toolPath } from "../app/lib/site.ts";
import { getTool } from "../app/lib/tools.ts";
import { getToolGuidanceDetails } from "../app/lib/tool-guidance.ts";

const structuredText = [
  ["sql-parametre-listesi-olusturucu", "SQL"],
  ["accept-language-ayristirici", "Accept-Language"],
  ["http-link-basligi-ayristirici", "Link"],
  ["html-guvenli-atribut-denetleyici", "HTML"],
  ["cok-degerli-sorgu-json-donusturucu", "URL"],
];
const page = path => readFileSync("out" + path.replace(/\/$/, "") + "/index.html", "utf8");
const text = s => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

for (const locale of ["tr","en","de","zh"]) {
  test("Header, HTML, query and SQL examples retain their syntax · " + locale, () => {
    const limits = new Set();
    for (const [slug, format] of structuredText) {
      const html = page(toolPath(locale,slug));
      assert.ok(html.includes('data-guided-input="raw"'), slug);
      assert.ok(html.includes("<i>" + format + "</i>"), slug);
      const caution = getToolGuidanceDetails(getTool(slug)).boundary[locale];
      assert.ok(caution && html.includes(caution), slug);
      limits.add(caution);
    }
    assert.equal(limits.size, structuredText.length);
  });

  test("Guide introductions do not repeat the opening exercise · " + locale, () => {
    for (const post of posts) {
      const html = page(postPath(locale, post.slug));
      const lead = text(html.match(/<header class="article-header">[\s\S]*?<p>([\s\S]*?)<\/p>/)?.[1] ?? "");
      assert.ok(lead, post.slug);
      const first = html.slice(html.indexOf('class="article-body"')).match(/<section[^>]*>[\s\S]*?<p>([\s\S]*?)<\/p>/)?.[1];
      if (first && text(first).length > 25) assert.ok(!lead.includes(text(first)), post.slug);
    }
  });
}

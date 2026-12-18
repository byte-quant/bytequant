import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { localizedFileGuides } from "../app/lib/localized-file-guides.ts";
import { posts } from "../app/lib/posts.ts";
import { absoluteUrl, postPath, toolPath } from "../app/lib/site.ts";

const sitemap = readFileSync("out/sitemap.xml", "utf8");
const locales = ["tr", "en", "de", "zh"];
for (const guide of localizedFileGuides) {
  test(guide.slug + " links all language versions and retains the original tools", () => {
    const original = posts.find(post => post.slug === guide.slug);
    assert.ok(original);
    assert.equal(guide.date, original.date);
    assert.deepEqual(guide.relatedTools, original.relatedTools);
    const addresses = locales.map(locale => absoluteUrl(postPath(locale, guide.slug)));
    for (const locale of locales) {
      const path = postPath(locale, guide.slug);
      const markup = readFileSync("out" + path.replace(/\/$/, "") + "/index.html", "utf8");
      const head = markup.split("</head>")[0];
      const alternates = [...head.matchAll(/<link[^>]*hreflang=[^>]+>/gi)].map(([tag]) => tag.match(/href="([^"]+)"/)[1]);
      assert.deepEqual(new Set(alternates), new Set(addresses), path);
      assert.ok(sitemap.includes("<loc>" + absoluteUrl(path) + "</loc>"), path);
      if (locale === "tr" || locale === "en") continue;
      const body = markup.split("</main>")[0];
      assert.ok(body.includes(guide.copy[locale].title), path);
      assert.ok(body.includes(guide.copy[locale].sourceNote), path);
      for (const slug of guide.relatedTools) {
        assert.ok(body.includes(toolPath(locale, slug)), path + " " + slug);
      }
      for (const source of guide.sources) {
        assert.ok(body.includes('href="' + source.url + '"'), path);
        assert.ok(body.includes(source.title[locale]), path);
      }
    }
  });
}

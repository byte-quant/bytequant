import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { localizedGuides } from "../app/lib/localized-guides.ts";
import { canonicalGuideToolSlugs } from "../app/lib/guide-tool-links.ts";
import { localizedFileGuides } from "../app/lib/localized-file-guides.ts";
import { aiGuides } from "../app/lib/localized-ai-guides.ts";
import { developerGuides } from "../app/lib/localized-developer-guides.ts";
import { webGuides } from "../app/lib/localized-web-guides.ts";
import { posts } from "../app/lib/posts.ts";
import { absoluteUrl, languageTag, postPath, toolPath } from "../app/lib/site.ts";

const annotated = new Set([...localizedFileGuides, ...aiGuides, ...developerGuides, ...webGuides]);
const sitemap = readFileSync("out/sitemap.xml", "utf8");
const locales = ["tr", "en", "de", "zh"];
for (const guide of localizedGuides) {
  test(guide.slug + " links all language versions", () => {
    const original = posts.find(post => post.slug === guide.slug);
    assert.ok(original);

    const addresses = Object.fromEntries(locales.map(locale => [languageTag(locale), absoluteUrl(postPath(locale, guide.slug))]));
    addresses["x-default"] = addresses["en-US"];
    for (const locale of locales) {
      const path = postPath(locale, guide.slug);
      const markup = readFileSync("out" + path.replace(/\/$/, "") + "/index.html", "utf8");
      const head = markup.split("</head>")[0];
      const alternates = [...head.matchAll(/<link[^>]*hreflang=[^>]+>/gi)].map(([tag]) => [tag.match(/hreflang="([^"]+)"/i)[1], tag.match(/href="([^"]+)"/)[1]]);
      assert.equal(alternates.length, 5, path);
      assert.deepEqual(Object.fromEntries(alternates), addresses, path);
      assert.ok(head.includes('rel="canonical" href="' + absoluteUrl(path) + '"'), path);
      assert.ok(sitemap.includes("<loc>" + absoluteUrl(path) + "</loc>"), path);
      if (locale === "tr" || locale === "en") continue;
      if (!annotated.has(guide)) continue;
      assert.ok(guide.copy[locale].sourceNote && guide.sources?.length, path);
      assert.equal(guide.date, original.date);
      assert.deepEqual(guide.relatedTools, canonicalGuideToolSlugs(original.relatedTools));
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

import assert from "node:assert/strict";
import test from "node:test";
import { runStudioTool } from "../app/components/StudioWorkbenches.tsx";
import { repairFormExamples, handoffUrls } from "../app/lib/publishing-guide-workflows.ts";
import { studioPosts, studioLocalizedGuides } from "../app/lib/studio-guides.ts";
import { canonicalGuideToolSlugs } from "../app/lib/guide-tool-links.ts";
import { postPath } from "../app/lib/site.ts";

const accessibility = "erisebilir-html-dil-baslik-form-rehberi";
const discovery = "sitemap-robots-meta-indexleme-yayin-rehberi";
const get = (locale, slug) => (locale === "tr" || locale === "en" ? studioPosts : studioLocalizedGuides).find((p) => p.slug === slug);
const sections = (locale, guide) => guide.sections?.[locale] ?? guide.copy[locale].sections;
const paragraphs = (locale, guide) => sections(locale, guide).flatMap((s) => s.paragraphs);
const values = (result) => result.metrics.map((metric) => metric[1]);

for (const locale of ["tr", "en", "de", "zh"]) {
  test("publishing guide cases use matching scoped article references for " + locale, () => {
    const guides = [get(locale, accessibility), get(locale, discovery)];
    for (const guide of guides) {
      assert.equal(guide.updated, "2026-12-17");
      assert.equal(sections(locale, guide).length, 7);
      assert.equal(canonicalGuideToolSlugs(guide.relatedTools).length, 4);
      assert.equal(postPath(locale, guide.slug), (locale === "tr" ? "" : "/" + locale) + "/blog/" + guide.slug);
      assert.ok(guide.sources.every((source) => /^https:\/\/(?:www\.w3\.org|developers\.google\.com)\//.test(source.url) && source.title[locale].length > 0));
    }
    const form = repairFormExamples(locale);
    for (const fragment of [form.start, form.end, form.beforeFragment, form.afterFragment]) assert.ok(paragraphs(locale, guides[0]).includes(fragment));
    assert.ok(form.start.startsWith(`<!doctype html><html lang="${locale}"><head><meta charset="utf-8">`));
    assert.ok(form.f.title.length >= 20 && form.f.title.length <= 65);
    assert.ok(form.f.description.length >= 70 && form.f.description.length <= 170);
    for (const url of Object.values(handoffUrls)) assert.ok(paragraphs(locale, guides[1]).includes(url));
    assert.ok(paragraphs(locale, guides[1]).includes('<meta name="robots" content="noindex, follow">'));
  });

  test("site-list and robots source outcomes match the four-language article: " + locale, () => {
    const { tr, en, de, zh, variant } = handoffUrls;
    const scan = (urls) => runStudioTool("sitemap-url-kume-analizoru", { urls }, locale);
    const mixed = scan([tr, en, variant].join("\n"));
    assert.deepEqual(values(mixed), [3, 1, 3]);
    assert.ok(mixed.output.includes(variant));
    assert.match(mixed.output, /! query \?ref=poster/);
    assert.match(mixed.output, /! fragment #hours/);
    assert.match(mixed.output, /\/blog\/saturday → tr,en/);
    assert.deepEqual(values(scan([tr, en, de, zh].join("\n"))), [4, 1, 0]);
    assert.deepEqual(values(scan(tr)), [1, 1, 0]); // One locale alone is not flagged as incomplete.
    assert.throws(() => scan("/blog/saturday/"));
    assert.throws(() => scan(" \t"));
    const robots = (index, maxSnippet) => runStudioTool("robots-meta-politikasi-olusturucu", {
      index, follow: true, archive: true, largeImage: false, maxSnippet,
    }, locale);
    assert.match(robots(false, "80").output, /content="noindex, follow, archive"/);
    assert.match(robots(true, "80").output, /content="index, follow, archive, max-snippet:80,/);
    assert.throws(() => robots(false, "1001"));
  });
}

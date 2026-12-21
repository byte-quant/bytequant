import assert from "node:assert/strict";
import test from "node:test";
import { emailSubjectSamples, tablePublishingSamples, withBodyCasePost, withBodyCaseLocalized } from "../app/lib/body-guide-cases.ts";
import { studioPosts, studioLocalizedGuides } from "../app/lib/studio-guides.ts";
import { stageTwoPosts, stageTwoLocalizedGuides } from "../app/lib/stage-two-guides.ts";
import { runStudioTool } from "../app/components/StudioWorkbenches.tsx";
import { runStageTwoTool } from "../app/components/StageTwoWorkbenches.tsx";

const email = "eposta-konu-preheader-icerik-kalite-rehberi";
const table = "accessible-markdown-html-table-publishing";
const sourceFor = (p, locale) => locale === "tr" || locale === "en" ? p.sections[locale] : p.copy[locale].sections;
const choose = (primary, localized, locale, slug) =>
  (locale === "tr" || locale === "en" ? primary : localized).find((guide) => guide.slug === slug);
const body = (guide, locale) => sourceFor(guide, locale).flatMap(({ heading, paragraphs }) => [heading, ...paragraphs]).join("\n");
const counts = (r) => r.metrics.map((m) => m[1]);

for (const locale of ["tr", "en", "de", "zh"]) {
  test("Email guide " + locale + " uses actual preview and editing boundaries", () => {
    const f = emailSubjectSamples[locale];
    const guide = choose(studioPosts, studioLocalizedGuides, locale, email);
    const copy = body(guide, locale);
    for (const piece of [f.subject, f.preheader, f.long, "42", "65", "41", "📷", "UTF-16"]) assert.ok(copy.includes(piece), piece);
    assert.equal(sourceFor(guide, locale).length, 7);
    const run = (subject, preheader) => runStudioTool("eposta-konu-onizleme-denetleyici", { subject, preheader }, locale);

    const brief = run(f.subject, f.preheader);
    assert.deepEqual(counts(brief), [f.subject.length, f.preheader.length, 0]);
    assert(brief.output.includes(f.subject));
    assert(!brief.output.includes("…"));
    let long = run(f.long, f.preheader);
    assert(long.metrics[0][1] > 65);
    assert.equal(long.metrics[2][1], 1);
    assert(long.output.includes(f.long.slice(0, 42) + "…"));
    assert(long.output.includes(f.long.slice(0, 65) + "…"));
    assert(!f.long.slice(0, 42).match(/(?:B salonu|Room B|Raum B|B 室)/));

    const blankPreview = run(f.subject, " ");
    assert.deepEqual(counts(blankPreview), [f.subject.length, 0, 1]);
    const repeated = run(f.subject, f.subject);
    assert.deepEqual(counts(repeated), [f.subject.length, f.subject.length, 1]);
    assert.throws(() => run(" \t", f.preheader));
    // The current approximation splits UTF-16 code units, not grapheme clusters.
    const emoji = "a".repeat(41) + "📷";
    const emojiPreview = run(emoji, f.preheader);
    assert(emojiPreview.output.includes(emoji.slice(0, 42) + "…"));
    assert.equal(emoji.slice(0, 42).charCodeAt(41), 0xd83d);
    assert.ok(emojiPreview.output.includes(emoji));
    const semanticRepeat = { tr: "B salonuna geçtik", en: "We are meeting in Room B", de: "Das Treffen findet in Raum B statt", zh: "我们会在 B 室见面" };
    assert.equal(run(f.subject, semanticRepeat[locale]).metrics[2][1], 0);
  });

  test("Markdown and table guide " + locale + " includes real before/after cases", () => {
    const f = tablePublishingSamples(locale);
    const guide = choose(stageTwoPosts, stageTwoLocalizedGuides, locale, table);
    const copy = body(guide, locale);
    for (const piece of [f.bareLink, f.linkDefinition, f.brokenTable, f.goodTable, "14:30"]) assert.ok(copy.includes(piece), piece);
    assert.equal(sourceFor(guide, locale).length, 6);
    const links = (input) => runStageTwoTool("markdown-baglanti-butunluk-denetleyici", input, "", locale);
    assert.deepEqual(counts(links(f.bareLink)), [1, 1]);
    const missing = { tr: "Tanım eksik", en: "Missing definition", de: "Definition fehlt", zh: "缺少定义" };
    assert.ok(links(f.bareLink).output.includes("| hours | " + missing[locale] + " |"));
    assert.deepEqual(counts(links(f.bareLink + "\n" + f.linkDefinition)), [1, 0]);
    assert.throws(() => links(" \t"));
    const tables = (input) => runStageTwoTool("html-tablo-erisilebilirlik-denetleyici", input, "", locale);
    assert.deepEqual(counts(tables(f.brokenTable)), [1, 2]);
    assert.match(tables(f.brokenTable).output, /caption.+missing/);
    assert.match(tables(f.brokenTable).output, /th without scope or id/);
    assert.deepEqual(counts(tables(f.goodTable)), [1, 0]);
    assert.throws(() => tables("<table>"), /No complete <table>/);
  });
}

test("Only the intended guides retain their URLs and gain distinct fixtures", () => {
  const emailTr = studioPosts.find((p) => p.slug === email);
  const emailZh = studioLocalizedGuides.find((p) => p.slug === email);
  const tableTr = stageTwoPosts.find((p) => p.slug === table);
  const tableZh = stageTwoLocalizedGuides.find((p) => p.slug === table);
  for (const guide of [emailTr, emailZh, tableTr, tableZh]) {
    assert.equal(guide.relatedTools.length, 4);
    assert.equal(guide.updated, "2026-12-17");
    assert.ok(guide.sources.length);
  }
  for (const catalog of [studioPosts, stageTwoPosts]) for (const p of catalog) {
    if (p.slug !== email && p.slug !== table) assert.equal(withBodyCasePost(p), p);
  }
  for (const catalog of [studioLocalizedGuides, stageTwoLocalizedGuides]) for (const p of catalog) {
    if (p.slug !== email && p.slug !== table) assert.equal(withBodyCaseLocalized(p), p);
  }
});

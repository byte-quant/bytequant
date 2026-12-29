import assert from "node:assert/strict";
import test from "node:test";
import { frontierGuideCase } from "../app/lib/frontier-guide-cases.ts";
import { frontierPosts, frontierLocalizedGuides } from "../app/lib/frontier-guides.ts";
import { runFrontierTool } from "../app/components/FrontierWorkbenches.tsx";

const jsonSlug = "json-yol-schema-birlestirme-rehberi";
const writingSlug = "okunabilir-teknik-icerik-kalite-rehberi";
const nearbySlug = "http-graphql-metadata-teslim-rehberi";
const items = [{ id: "P-07" }, { id: "P-11" }, { id: "P-20" }];
const schema = JSON.stringify({ type: "object", properties: { items: { type: "array", examples: [items] } } });
const seeds = {
  tr: { heading: "# Fotoğraf yükle\n### Boyut sınırı\n## Yükleme başarısızsa", rule: "erişim kodu=jeton", term: "Jeton ekranda. Yeni jeton alın.", sentence: "Fotoğrafı seç. Boyutu kontrol et.", plain: "Yükleme kapsamında dosyayı inceleyin.", plainCount: 1, para: "Dosya boyutunu görün.\n\nBu nedenle gerekirse daha küçük kopyayı yükleyin.", linkCount: 1 },
  en: { heading: "# Upload a photo\n### Size limit\n## If the upload fails", rule: "access code=token", term: "Use the token. Save the token.", sentence: "Pick a photo. Check its size.", plain: "Utilise a smaller copy.", plainCount: 1, para: "Check the file size.\n\nTherefore upload a smaller copy.", linkCount: 1 },
  de: { heading: "# Foto hochladen\n### Größenlimit\n## Wenn der Upload fehlschlägt", rule: "Zugangscode=Token", term: "Der Token ist sichtbar. Kopieren Sie den Token.", sentence: "Bild auswählen. Größe prüfen.", plain: "Die Übertragung ist durchzuführen.", plainCount: 0, para: "Prüfen Sie die Dateigröße.\n\nDaher laden Sie bei Bedarf eine kleinere Kopie hoch.", linkCount: 0 },
  zh: { heading: "# 上传照片\n### 文件大小限制\n## 上传失败时", rule: "访问码=令牌", term: "令牌显示在屏幕上。请复制令牌。", sentence: "先选择照片。 再检查大小。", plain: "请执行上传操作。", plainCount: 0, para: "请检查文件大小。\n\n因此，超过限制时请上传更小的副本。", linkCount: 0 },
};

const localeSections = (slug, locale) => locale === "tr" || locale === "en"
  ? frontierPosts.find((p) => p.slug === slug).sections[locale]
  : frontierLocalizedGuides.find((p) => p.slug === slug).copy[locale].sections;
const textFrom = (sections) => sections.flatMap((s) => [s.heading, ...s.paragraphs]).join("\n");
const jsonBlock = (output) => JSON.parse(output.split("\n\n")[0]);

for (const locale of ["tr", "en", "de", "zh"]) {
  test("JSON guide " + locale + " binds published sections to the tool fixtures", async () => {
    const content = localeSections(jsonSlug, locale);
    assert.equal(content, frontierGuideCase(jsonSlug).sections[locale]);
    assert.equal(content.length, 6);
    const copy = textFrom(content);
    for (const mark of [schema, "items[1].id", "items[3].id", "P-20", "minItems", ".prefs.limit", "size=2", "page=3"]) assert.ok(copy.includes(mark), mark);

    const run = (slug, input, secondary = "", mode = "default") => runFrontierTool(slug, input, secondary, mode, locale);
    const generated = await run("json-ornek-veri-uretici", schema);
    assert.deepEqual(JSON.parse(generated.output), { items });
    const capped = await run("json-ornek-veri-uretici", '{"type":"array","minItems":6,"items":{"type":"integer"}}');
    assert.deepEqual(JSON.parse(capped.output), [0, 0, 0, 0, 0]);
    const explicitExample = '{"type":"array","examples":[[0,1,2,3,4,5]]}';
    assert.ok(copy.includes(explicitExample));
    const explicit = await run("json-ornek-veri-uretici", explicitExample);
    assert.deepEqual(JSON.parse(explicit.output), [0, 1, 2, 3, 4, 5]);
    assert.equal((await run("json-yol-degeri-cikarici", generated.output, "items[1].id")).output, '"P-11"');
    await assert.rejects(run("json-yol-degeri-cikarici", generated.output, "items[3].id"), /Path not found at 3/);

    const original = '{"prefs":{"lang":"tr","limit":2}}';
    const wrong = '{"prefs":{"limit":"4"}}';
    const deep = await run("json-nesne-birlestirme-stratejisi", original, wrong, "deep");
    assert.deepEqual(jsonBlock(deep.output), { prefs: { lang: "tr", limit: "4" } });
    assert.match(deep.output, /\.prefs\.limit/);
    assert.equal(deep.metrics[1][1], 1);
    const shallow = await run("json-nesne-birlestirme-stratejisi", original, wrong, "shallow");
    assert.deepEqual(jsonBlock(shallow.output), { prefs: { limit: "4" } });
    const fixed = await run("json-nesne-birlestirme-stratejisi", original, '{"prefs":{"limit":4}}', "deep");
    assert.deepEqual(jsonBlock(fixed.output), { prefs: { lang: "tr", limit: 4 } });
    assert.equal(fixed.metrics[1][1], 0);
    const last = await run("json-dizi-sayfalama-planlayici", JSON.stringify(items), "page=2\nsize=2");
    assert.deepEqual(jsonBlock(last.output), [{ id: "P-20" }]);
    const empty = await run("json-dizi-sayfalama-planlayici", JSON.stringify(items), "page=3\nsize=2");
    assert.deepEqual(jsonBlock(empty.output), []);
    assert.equal(empty.metrics[2][1], 0);
  });

  test("Technical writing guide " + locale + " documents real signals and misses", async () => {
    const content = localeSections(writingSlug, locale);
    assert.equal(content, frontierGuideCase(writingSlug).sections[locale]);
    assert.equal(content.length, 6);
    const f = seeds[locale];
    const copy = textFrom(content);
    for (const mark of [f.rule, f.term, f.sentence, f.plain, "2 MB", "###", f.heading.split("\n")[2]]) assert.ok(copy.includes(mark), mark);
    const run = (slug, input, secondary = "") => runFrontierTool(slug, input, secondary, "default", locale);
    const bad = await run("baslik-hiyerarsisi-denetleyici", f.heading);
    assert.equal(bad.metrics[1][1], 1);
    assert.match(bad.output, /H1.{1,12}H3/);
    if (locale === "de") assert.match(bad.output, /Zeile 2: Sprung von H1 auf H3/);
    if (locale === "zh") assert.match(bad.output, /第 2 行：从 H1 跳到 H3/);
    const good = await run("baslik-hiyerarsisi-denetleyici", f.heading.replace("\n### ", "\n## "));
    assert.equal(good.metrics[1][1], 0);
    const term = await run("terim-tutarlilik-denetleyici", f.term, f.rule);
    assert.equal(term.metrics[1][1], 2);
    const [preferred, variant] = f.rule.split("=");
    const noVariant = await run("terim-tutarlilik-denetleyici", f.term.replace(new RegExp(variant, "giu"), preferred), f.rule);
    assert.equal(noVariant.metrics[1][1], 0);
    const sentence = await run("cumle-uzunluk-dagilimi", f.sentence);
    assert.equal(sentence.metrics[0][1], 2);
    assert.equal((await run("sade-dil-kontrolu", f.plain)).metrics[1][1], f.plainCount);
    assert.equal((await run("paragraf-gecis-analizoru", f.para)).metrics[1][1], f.linkCount);
    if (locale === "zh") {
      assert.match(copy, /两种写法都计为 2 句/);
      assert.equal((await run("cumle-uzunluk-dagilimi", "先选择照片。再检查大小。")).metrics[0][1], 2);
    }
  });
}

test("both case overrides keep their original routes and dates independently of the HTTP guide", () => {
  assert.equal(frontierPosts.length, 15);
  assert.equal(frontierLocalizedGuides.length, 15);
  const targets = [jsonSlug, writingSlug].sort();
  assert.deepEqual(frontierPosts.filter(({ slug }) => frontierGuideCase(slug)).map(({ slug }) => slug).sort(), targets);
  assert.deepEqual(frontierLocalizedGuides.filter(({ slug }) => frontierGuideCase(slug)).map(({ slug }) => slug).sort(), targets);
  for (const list of [frontierPosts, frontierLocalizedGuides]) {
    const json = list.find((p) => p.slug === jsonSlug);
    const writing = list.find((p) => p.slug === writingSlug);
    const sibling = list.find((p) => p.slug === nearbySlug);
    assert.ok(sibling);
    assert.equal(sibling.updated, "2026-12-29");
    assert.equal(json.relatedTools.length, 4);
    assert.equal(writing.relatedTools.length, 5);
    assert.equal(json.sources.length, 2);
    assert.equal(writing.sources.length, 1);
    assert.equal(json.updated, "2026-12-17");
    assert.equal(writing.updated, "2026-12-17");
  }
});

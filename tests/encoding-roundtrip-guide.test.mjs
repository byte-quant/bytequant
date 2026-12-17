import assert from "node:assert/strict";
import test from "node:test";
import { posts } from "../app/lib/posts.ts";
import { localizedGuides } from "../app/lib/localized-guides.ts";
import { encodingLocalizedGuide, encodingPost } from "../app/lib/encoding-roundtrip-guide.ts";
import { runFrontierTool } from "../app/components/FrontierWorkbenches.tsx";

const slug = "dayanikli-metin-kodlama-donusturme-rehberi";
const post = posts.find(p => p.slug === slug);
const localized = localizedGuides.find(p => p.slug === slug);

for (const locale of ["tr", "en", "de", "zh"]) {
  test(`encoding guide: editorial copy and real tool round trips in ${locale}`, async () => {
    const isPrimary = locale === "tr" || locale === "en";
    const sections = isPrimary ? post.sections[locale] : localized.copy[locale].sections;
    const sources = isPrimary ? post.sources : localized.sources;
    assert.equal(sections.length, 5);
    assert.equal(new Set(sections.map(s => s.heading)).size, 5);
    assert.equal(sources.length, 3);
    const copy = sections.flatMap(s => [s.heading, ...s.paragraphs]).join("\n");
    for (const sample of ["U+00E9", "U+0065 U+0301", "c3 a9", "65 cc 81", "YOUQ====", "MXGIC===", "9007199254740993", "20000000000001", "XIX", "IXX", "ports = [80, 443]", '"[80, 443]"']) {
      assert.ok(copy.includes(sample), sample);
    }
    const run = async (tool, input, mode = "default") => (await runFrontierTool(tool, input, "", mode, locale)).output;
    const samples = [["\u00e9", "c3 a9", "YOUQ===="], ["e\u0301", "65 cc 81", "MXGIC==="]];
    assert.notEqual(samples[0][0], samples[1][0]);
    assert.equal(samples[0][0].normalize("NFC"), samples[1][0].normalize("NFC"));
    for (const [value, hex, b32] of samples) {
      assert.equal(await run("hex-metin-donusturucu", hex, "decode"), value);
      assert.equal(await run("hex-metin-donusturucu", value, "encode"), hex);
      assert.equal(await run("base32-kodlayici", value, "encode"), b32);
      assert.equal(await run("base32-kodlayici", b32, "decode"), value);
    }
    assert.equal(await run("buyuk-tamsayi-taban-donusturucu", "value=9007199254740993\nfrom=10\nto=16"), "20000000000001");
    assert.equal(await run("buyuk-tamsayi-taban-donusturucu", "value=20000000000001\nfrom=16\nto=10"), "9007199254740993");
    assert.equal(await run("roma-rakami-donusturucu", "19"), "XIX");
    assert.equal(await run("roma-rakami-donusturucu", "XIX"), "19");
    await assert.rejects(run("roma-rakami-donusturucu", "IXX"));
    assert.deepEqual(JSON.parse(await run("toml-json-donusturucu", 'active = false\nlabel = "false"', "toml-json")), { active: false, label: "false" });
  });
}
test("the encoding case does not alter adjacent guides", () => {
  const anotherPost = posts.find(p => p.slug !== slug);
  const anotherLocalized = localizedGuides.find(p => p.slug !== slug);
  assert.strictEqual(encodingPost(anotherPost), anotherPost);
  assert.strictEqual(encodingLocalizedGuide(anotherLocalized), anotherLocalized);
});

import assert from "node:assert/strict";
import test from "node:test";
import { fieldsFor, runEssentialTool } from "../app/components/EssentialWorkbenches.tsx";
import { sampleForMode } from "../app/lib/input-assistance.ts";

const slug = "birim-fiyat-karsilastirici";
const demo = Object.fromEntries(fieldsFor(slug).map(field => [field.key, field.demo]));
const compare = (patch, locale = "tr") => runEssentialTool(slug, { ...demo, ...patch }, locale);

test("pack comparison identifies missing or invalid fields and incompatible measures", async () => {
  for (const priceA of ["", " ", "-1", "0x10", "1,2,3"]) {
    await assert.rejects(compare({ priceA }), /A fiyatı/);
  }
  await assert.rejects(compare({ sizeB: "0" }), /B · Miktar/);
  await assert.rejects(compare({ unitA: "ml" }), /g ile kg/);
});

test("pack results lead with the verdict and keep the normalized prices", async () => {
  for (const locale of ["tr", "en", "de", "zh"]) {
    const { text } = await compare({ sizeB: "1,2" }, locale);
    assert.match(text, /^.* · B\nA · .*8 \/ kg\nB · .*7[,.]5 \/ kg/);
    assert.match((await compare({ priceA: "0" }, locale)).text, /^.* · A\n/);
  }
  assert.match((await compare({ priceB: "9,60" })).text, /^Gösterilen birim fiyatlar eşit\./);
});

test("URL decode example contains escaped delimiters and UTF-8", () => {
  const sample = sampleForMode("url-kodlayici", "decode", "");
  assert.equal(decodeURIComponent(sample), "name=Ada&city=İzmir");
  assert.equal(encodeURIComponent(decodeURIComponent(sample)), sample);
});

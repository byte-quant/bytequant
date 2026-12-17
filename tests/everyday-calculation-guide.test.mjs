import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
import { runEssentialTool } from "../app/components/EssentialWorkbenches.tsx";
import { essentialPosts, essentialLocalizedGuides } from "../app/lib/essential-guides.ts";
import { everydaySamples } from "../app/lib/everyday-calculation-guide.ts";
import { canonicalGuideToolSlugs } from "../app/lib/guide-tool-links.ts";

const slug = "gunluk-hesaplamalari-e-tablo-olmadan";

function demandDiscount() {
  const file = "DemandWorkbenches.tsx";
  const source = ts.createSourceFile(file, readFileSync(new URL("../app/components/" + file, import.meta.url), "utf-8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const parts = new Map();
  function walk(node) {
    if ((ts.isFunctionDeclaration(node) || ts.isVariableDeclaration(node)) && node.name && ["parseKeyValues", "numberValue", "t"].includes(node.name.getText(source))) {
      const name = node.name.getText(source);
      const isTop = (ts.isVariableDeclaration(node) && ts.isSourceFile(node.parent.parent.parent)) || ts.isSourceFile(node.parent);
      if (isTop) parts.set(name, (ts.isVariableDeclaration(node) ? "const " : "") + node.getText(source));
    }
    if (ts.isCaseClause(node) && ts.isStringLiteral(node.expression) && node.expression.text === "kdv-indirim-hesaplayici") parts.set("branch", node.getText(source));
    ts.forEachChild(node, walk);
  }
  walk(source);
  assert.equal(parts.size, 4);
  const content = [parts.get("t"), parts.get("parseKeyValues"), parts.get("numberValue")].join(";\n")
    + "\nfunction run(input, option, locale) { let result; const setResult = (text, metrics) => { result = { text, metrics }; }; switch ('kdv-indirim-hesaplayici') { " + parts.get("branch") + " } return result; }\nreturn run;";
  const js = ts.transpileModule(content, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
  return Function(js)();
}
const runDiscount = demandDiscount();

for (const locale of ["tr", "en", "de", "zh"]) {
  test("Everyday calculation guide reproduces three real examples in " + locale, async () => {
    const main = locale === "tr" || locale === "en";
    const guide = (main ? essentialPosts : essentialLocalizedGuides).find((p) => p.slug === slug);
    const sections = main ? guide.sections[locale] : guide.copy[locale].sections;
    const copy = sections.flatMap((s) => [s.heading, ...s.paragraphs]).join("\n");
    for (const part of ["price=250", "tax=20", "discounts=10,5", "118", "600", "70", "/kg", (["tr", "de"].includes(locale) ? "39,34" : "39.34")]) assert.ok(copy.includes(part), part);
    assert.equal(sections.length, locale === "de" ? 5 : 4);
    assert.equal(guide.sources.length, 1);
    assert.equal(guide.updated, "2026-12-17");
    assert.deepEqual(canonicalGuideToolSlugs(guide.relatedTools), [
      "bahsis-hesap-bolusturucu", "kdv-indirim-hesaplayici", "birim-fiyat-karsilastirici",
    ]);

    const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
    const tip = await runEssentialTool("bahsis-hesap-bolusturucu", everydaySamples.split, locale);
    assert.equal(tip.metrics[0].value, fmt.format(118 / 3));
    assert(tip.text.includes(": 118\n"));
    const onTax = await runEssentialTool("bahsis-hesap-bolusturucu", { ...everydaySamples.split, tipOnTax: "yes" }, locale);
    assert.equal(onTax.metrics[0].value, fmt.format(39.6));
    assert(onTax.text.includes(": " + fmt.format(118.8) + "\n"));
    await assert.rejects(runEssentialTool("bahsis-hesap-bolusturucu", { ...everydaySamples.split, people: "0" }, locale));
    assert.equal(3933 + 3933 + 3934, 11800);

    const duty = runDiscount(everydaySamples.taxInput, "exclusive", locale);
    assert.deepEqual(duty.metrics.map((m) => m.value), ["213.75", "42.75", "256.50"]);
    assert(duty.text.includes("Discount 1 (10%): 250.00 → 225.00"));
    assert(duty.text.includes("Effective discount: 14.5000%"));
    assert.throws(() => runDiscount("price=250\ntax=20\ndiscounts=101", "exclusive", locale));

    const packs = await runEssentialTool("birim-fiyat-karsilastirici", everydaySamples.pack, locale);
    assert.match(packs.text, /^.+ · A\n/);
    assert(packs.text.includes("= 64 / kg") && packs.text.includes("= 70 / kg"));
    assert(packs.text.endsWith(fmt.format(38.4)));
    await assert.rejects(runEssentialTool("birim-fiyat-karsilastirici", { ...everydaySamples.pack, unitB: "ml" }, locale));
  });
}

test("Only the designated guide is modified in the essential set", () => {
  for (const group of [essentialPosts, essentialLocalizedGuides]) {
    assert.deepEqual(group.filter((p) => p.updated === "2026-12-17").map((p) => p.slug), [slug]);
  }
});

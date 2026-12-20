import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runFrontierTool, localizeFrontierError } from "../app/components/FrontierWorkbenches.tsx";
import { locales } from "../app/lib/site.ts";

for (const locale of locales) {
  const run = (slug, input) => runFrontierTool(slug, input, "", "default", locale);

  test(locale + " quoted delimiters and multiline addresses are one cell", async () => {
    const csv = "csv-ayirac-tespit-araci";
    const sample = 'id;address\r\n7;"Island;\r\nBlock ""B"""';
    const result = await run(csv, sample);
    assert.deepEqual(result.metrics.map(([, value]) => value), [2, 1]);
    assert.match(result.output, /\| ; \| 2 \|/);
    assert.equal((await run(csv, "x;y\n1;2;3")).metrics[1][1], 0);
    await assert.rejects(run(csv, sample.slice(0, -1)));
    await assert.rejects(run(csv, " \n"));
  });

  test(locale + " base conversion rejects empty numbers and fractional bases", async () => {
    const number = "buyuk-tamsayi-taban-donusturucu";
    assert.equal((await run(number, "value=00FF\nfrom=16\nto=10")).output, "255");
    assert.equal((await run(number, "value=255\nfrom=10\nto=16")).output, "ff");
    assert.equal((await run(number, "value=0\nfrom=2\nto=36")).output, "0");
    for (const source of ["value=\nfrom=2\nto=10", "value=4\nfrom=2\nto=10", "value=1\nfrom=2.5\nto=10", "value=1\nfrom=10\nto=16.5"]) {
      await assert.rejects(run(number, source), error => {
        assert.notEqual(localizeFrontierError(error, locale), error.message);
        return true;
      });
    }
  });

  test(locale + " graph reports blockers without inventing an execution order", async () => {
    const graph = "prompt-bagimlilik-grafi-cikarici";
    const cycle = await run(graph, "A:B\nB:A");
    assert.match(cycle.output, /A → B → A/);
    assert.match(cycle.output, /: —\n/);
    const missing = await run(graph, "A:B\nB:C");
    assert.match(missing.output, /: —\n.*: C\n/);
    assert.match((await run(graph, "A:B\nB:C\nC:")).output, /C → B → A/);
    assert.match((await run(graph, "yes:")).output, /: yes\n/);
    await assert.rejects(run(graph, "A:B\nA:"));
    await assert.rejects(run(graph, ":A"));
  });

  test(locale + " preserve labels and reject duplicate or invalid weights", async () => {
    const weights = "yuzde-dagilim-dengeleyici";
    const result = await run(weights, "yes=1\nB=1\nC=1");
    assert.match(result.output, /\| yes \| 1 \| 33\.3333 \|/);
    assert.match((await run(weights, "A=2\nB=1\nC=1")).output, /\| A \| 2 \| 50 \|/);
    for (const invalid of ["A=1\nA=2", "A=1\nB=", "A=0", "A=1e308\nB=1e308", "A=-1\nB=2"]) {
      await assert.rejects(run(weights, invalid));
    }
  });

  test(locale + " acronym glossary respects dotted I and preserves user text", async () => {
    const result = await run("kisaltma-sozluk-cikarici", "İnsan Kaynakları (İK). İK ve IK. ÖPNV. YES.");
    assert.match(result.output, /\| İK \| 2 \| İnsan Kaynakları \|/);
    for (const key of ["IK", "ÖPNV", "YES"]) assert.ok(result.output.includes("| " + key + " | 1 |"));
  });
}

test("indexable pages use direct canonical links to tools, guides and trust pages", () => {
  const sitemap = readFileSync("out/sitemap.xml", "utf8");
  const paths = new Set([...sitemap.matchAll(/<loc>https:\/\/bytequant\.org([^<]+)<\/loc>/g)].map(m => m[1]));
  assert.ok(paths.size > 0);
  for (const path of paths) {
    const markup = readFileSync("out" + path + "index.html", "utf8").split("</body>")[0];
    for (const [, href] of markup.matchAll(/<a\b[^>]*\shref="(\/[^"#?]*)/gu)) {
      if (paths.has(href + "/")) assert.fail(path + " links through a redirect to " + href);
    }
  }
});

test("the delivery guide keeps its three-column example independent of the tool demo", async () => {
  const { csvDeliveryPractice, csvDeliverySlug } = await import("../app/lib/csv-delivery-guide.ts");
  const { getTool } = await import("../app/lib/tools.ts");
  const { postPath } = await import("../app/lib/site.ts");
  const csv = 'id;label;qty\n007;"A;B";12\n008;"Tea & Mint";3';
  const slug = "csv-ayirac-tespit-araci";
  for (const locale of locales) {
    const correct = await runFrontierTool(slug, csv, "", "default", locale);
    assert.deepEqual(correct.metrics.map(([, value]) => value), [3, 1]);
    assert.match(correct.output, /\| ; \| 3 \|/);
    const changed = await runFrontierTool(slug, csv.replace('"A;B"', "A;B"), "", "default", locale);
    assert.equal(changed.metrics[1][1], 0);
    const [example] = csvDeliveryPractice(csvDeliverySlug, locale, [getTool(slug)]);
    const html = readFileSync("out" + postPath(locale, csvDeliverySlug) + "/index.html", "utf8");
    assert.ok(html.split("</main>")[0].includes("<dd>" + example.short[locale] + "</dd>"));
  }
});

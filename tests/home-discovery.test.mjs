import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { homeTask, homeTasks } from "../app/lib/home-search.ts";
import { homeDigest, homeIntro } from "../app/lib/home-content.ts";
import { absoluteUrl, languageTag, pathFor, toolPath } from "../app/lib/site.ts";

test("file symptoms distinguish a delimiter problem from selecting a CSV column", () => {
  for (const query of ["Excel tek sütunda açıyor", "csv single column", "CSV in einer Spalte", "表格只有一列"]) {
    assert.equal(homeTask(query, "tr"), "csv-ayirac-tespit-araci");
  }
  assert.equal(homeTask("CSV sütun seç", "tr"), "csv-sutun-secici");
  assert.equal(homeTask("pdf", "en"), undefined);
  assert.equal(homeTask("convert photo to pdf", "en"), "gorselden-pdf");
});

for (const locale of ["tr", "en", "de", "zh"]) {
  test(`${locale} home answers and source citations correspond to rendered content`, async () => {
    const home = pathFor(locale, "home");
    const html = await readFile(new URL("../out" + home.replace(/\/$/, "") + "/index.html", import.meta.url), "utf8");
    const body = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
    const schema = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .flatMap(m => JSON.parse(m[1])).filter(node => node["@type"] === "CollectionPage");
    assert.equal(schema.length, 1);
    const [page] = schema;
    assert.ok(body.includes(`<title>${page.name}</title>`));
    assert.ok(body.includes(`<meta property="og:title" content="${page.name}"`));
    assert.equal((body.match(/<p class="case-answer">/g) ?? []).length, 3);
    assert.equal(page.inLanguage, languageTag(locale));
    assert.equal(page.url, absoluteUrl(home));
    assert.equal(page.description, homeIntro[locale]);
    assert.ok(body.includes(page.description));
    assert.equal(page.citation.length, homeDigest(locale).length);
    for (const ref of page.citation) {
      assert.ok(body.includes('href="' + ref.url + '"'));
      assert.ok(body.includes('dateTime="' + ref.datePublished + '"'));
    }
    for (const question of page.hasPart.hasPart) {
      assert.ok(body.includes(question.name));
      assert.ok(body.includes(question.acceptedAnswer.text));
    }
    for (const task of homeTasks) {
      assert.equal(homeTask(task.question[locale], locale), task.slug);
      assert.ok(body.includes(toolPath(locale,task.slug)));
    }
  });
}

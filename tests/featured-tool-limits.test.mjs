import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {getToolGuidanceDetails} from "../app/lib/tool-guidance.ts";
import {getTool} from "../app/lib/tools.ts";
import {toolPath} from "../app/lib/site.ts";

const slugs=[
  "gorsel-sikistirici",
  "csv-inceleyici",
  "yuzde-degisim-hesaplayici",
  "metin-farki-diff",
  "pdf-bolme",
  "csv-ayirac-tespit-araci",
  "qr-kod-olusturucu",
  "birim-fiyat-karsilastirici",
  "kelime-sayaci",
  "gorsel-boyutlandirici",
  "gorsel-format-donusturucu",
  "sifre-gucu-testi"
];
for (const lang of ["tr","en","de","zh"]) {
  test("Featured tools have individual, visible cautions · "+lang,()=>{
    const seen=new Set();
    for (const slug of slugs) {
      const limit=getToolGuidanceDetails(getTool(slug)).boundary[lang];
      assert.ok(limit && !seen.has(limit),slug);
      seen.add(limit);
      assert.doesNotMatch(getTool(slug).steps[lang].join(" "),/Lokale Verarbeitung starten|Prüfen Sie danach Folgendes|验收检查：/);
      const page=readFileSync("out"+toolPath(lang,slug)+"/index.html","utf8");
      const aside=page.match(/<aside class="task-limit">([\s\S]*?)<\/aside>/)?.[1]??"";
      assert.ok(aside.includes(limit),slug);
    }
  });
}

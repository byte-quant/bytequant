import test from "node:test";
import assert from "node:assert/strict";
import { processTool } from "../app/components/ExpansionWorkbenches.tsx";

const run = (input, locale) => processTool("http-durum-kodu-gezgini", input, "", "default", locale);
const localized404 = { tr: /kalıcı silinmeyi/, en: /permanent deletion/, de: /dauerhaft gelöscht/, zh: /永久删除/ };
const localizedCount = { tr: "Kod sayısı", en: "Codes", de: "Anzahl der Codes", zh: "状态码数" };
for (const [locale, meaning] of Object.entries(localized404)) {
  test(`canonical HTTP explorer in ${locale}: ordered results, localized explanations and counts`, () => {
    const r = run("204\n404, 429；404", locale);
    assert.deepEqual(r.metrics, [[localizedCount[locale], 4]]);
    assert.deepEqual(r.output.split("\n\n").map(x => x.slice(0, 3)), ["204","404","429","404"]);
    assert.match(r.output, meaning);
    assert.match(r.output, /429 Too Many Requests\n  [^\n]*Retry-After/);
    assert.match(run("418", locale).output, /IANA/);
  });
  test(`canonical HTTP explorer in ${locale}: no false codes or partial success`, () => {
    for (const bad of ["2000", "099", "600", "hello", "4.04", "", "200 404oops", "a204b"]) {
      assert.throws(() => run(bad, locale), /100.*599/);
    }
  });
}

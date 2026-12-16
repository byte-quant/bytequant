import assert from "node:assert/strict";
import test from "node:test";
import { runEssentialTool } from "../app/components/EssentialWorkbenches.tsx";
import { runFrontierTool } from "../app/components/FrontierWorkbenches.tsx";
import { parseCsv } from "../app/lib/csv-conversion.ts";
import { deduplicateCsvRows } from "../app/lib/csv-table-operations.ts";

test("column rename preserves the detected separator and quoted content", async () => {
  const input = '\uFEFF"team,a,b";name\r\n"B;C";"Ada\nCan"\r\n"D";"Lin ""C"""';
  const expected = 'team,a,b;city\n"B;C";"Ada\nCan"\nD;"Lin ""C"""';
  for (const locale of ["tr", "en", "de", "zh"]) {
    const result = await runFrontierTool("csv-sutun-yeniden-adlandirici", input, "name=city", "default", locale);
    assert.equal(result.output, expected);
    assert.deepEqual(parseCsv(result.output, locale, ";"), [
      ["team,a,b", "city"], ["B;C", "Ada\nCan"], ["D", 'Lin "C"'],
    ]);
  }
  const values = await runFrontierTool("csv-sutun-yeniden-adlandirici", "id;note\n1;2 hours", "id=code", "default", "tr");
  assert.equal(values.output, "code;note\n1;2 hours");
  const tab = await runFrontierTool("csv-sutun-yeniden-adlandirici", 'id\tnote\r\n1\t"a\tb"', 'note=city');
  assert.equal(tab.output, 'id\tcity\n1\t"a\tb"');
});

test("dedup keeps the selected record and valid CSV, including an empty final record", () => {
  const input = '\uFEFFid;note\r\n1;"Ada;İzmir"\r\n1;"Can;Ankara"\r\n2;Lin\r\n;';
  for (const locale of ["tr", "en", "de", "zh"]) {
    const first = deduplicateCsvRows(input, ["id"], "first-exact", locale);
    assert.deepEqual(first, { output: 'id;note\n1;"Ada;İzmir"\n2;Lin\n;', rows: 4, unique: 3, duplicates: 1 });
    assert.equal(deduplicateCsvRows(input, ["id"], "last-exact", locale).output, 'id;note\n1;"Can;Ankara"\n2;Lin\n;');
  }
});

test("CSV edits stop on an irregular row instead of exporting a shifted result", async () => {
  const irregular = "id;note\n1\n2;Lin";
  assert.throws(() => deduplicateCsvRows(irregular, ["id"], "first-exact", "en"), /Data record 1 has 1 fields/);
  await assert.rejects(() => runFrontierTool("csv-sutun-yeniden-adlandirici", irregular, "note=city"), /Data record 1/);
  await assert.rejects(() => runFrontierTool("csv-sutun-yeniden-adlandirici", "id;note\n1;Lin", "note=id"), /duplicate headers/);
  assert.throws(() => deduplicateCsvRows("id,id\n1,A", ["id"], "first-exact", "en"), /unique column/);
  assert.throws(() => deduplicateCsvRows('id;note\n1;"open', ["id"], "first-exact", "en"), /unclosed quoted/);
});

test("column selection keeps quoted carriage returns, quotes and column order in comma output", async () => {
  const result = await runEssentialTool("csv-sutun-secici", {csv:'id;note\r\n1;"a\rb"\r\n2;"c ""d"""', columns:"note,id"}, "en");
  assert.equal(result.text, 'note,id\n"a\rb",1\n"c ""d""",2');
});

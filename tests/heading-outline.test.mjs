import assert from "node:assert/strict";
import test from "node:test";
import { inspectAtxHeadings, HEADING_INPUT_LIMIT, HEADING_RESULT_LIMIT } from "../app/lib/heading-outline.ts";

const demos = {
  "tr": "# Kılavuz\n\n### Teslim\n## Kontrol\n## Kontrol",
  "en": "# Guide\n\n### Delivery\n## Review\n## Review",
  "de": "# Anleitung\n\n### Versand\n## Prüfung\n## Prüfung",
  "zh": "# 指南\n\n### 交付\n## 复核\n## 复核"
};
for (const [locale, example] of Object.entries(demos)) {
  test("outline counts and physical line offsets: " + locale, () => {
    const result=inspectAtxHeadings(example);
    assert.equal(result.kind,"ok");
    assert.deepEqual(result.headings.map(h=>h.line),[1,3,4,5]);
    assert.deepEqual(result.headings.map(h=>h.level),[1,3,2,2]);
    assert.deepEqual(result.issues,[{kind:"jump",line:3,from:1,to:3},{kind:"duplicate",line:5,firstLine:4}]);
    for(const h of result.headings){
      assert.equal(example.slice(h.start,h.end),example.split("\n")[h.line-1]);
    }
    const fixed=inspectAtxHeadings(example.split("\n").slice(0,-1).join("\n").replace("### ","## "));
    assert.equal(fixed.kind,"ok");
    assert.equal(fixed.headings.length,3);
    assert.deepEqual(fixed.issues,[]);
  });
}
test("preserve CRLF, ignore fenced headings and distinguish empty headings",()=>{
  const tick=String.fromCharCode(96);
  const fence=tick.repeat(3);
  const input=["# Start","",fence+"md","### Ignore",fence,"## Finish ##","   ###","", "~~~~", "# Also ignore","~~~", "# Still ignore", "~~~~", "#### Actual"].join("\r\n");
  const result=inspectAtxHeadings(input);
  assert.equal(result.kind,"ok");
  assert.deepEqual(result.headings.map(x=>[x.line,x.text]),[[1,"Start"],[6,"Finish"],[7,""],[14,"Actual"]]);
  assert.deepEqual(result.issues,[{kind:"empty",line:7}]);
  for(const h of result.headings)assert.equal(input.slice(h.start,h.end),input.split("\r\n")[h.line-1]);
});
test("blank, non-ATX and over-large input do not generate a completed report",()=>{
  assert.deepEqual(inspectAtxHeadings(" \n\t"),{kind:"blank"});
  assert.deepEqual(inspectAtxHeadings("Chapter\n=======\n#missing-space\n    # indented"),{kind:"none"});
  assert.deepEqual(inspectAtxHeadings("x".repeat(HEADING_INPUT_LIMIT+1)),{kind:"limit"});
  assert.deepEqual(inspectAtxHeadings("# Heading\n".repeat(HEADING_RESULT_LIMIT+1)),{kind:"limit"});
});

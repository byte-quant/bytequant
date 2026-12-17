import assert from "node:assert/strict";
import test from "node:test";
import { runFrontierTool } from "../app/components/FrontierWorkbenches.tsx";
import { inspectAtxHeadings } from "../app/lib/heading-outline.ts";

const fence = String.fromCharCode(96).repeat(3);
const notices = {tr:"Tanınan # başlığı yok.",en:"No # headings were recognised.",de:"Keine #-Überschriften erkannt.",zh:"未识别到 # 标题。"};
for (const locale of Object.keys(notices)) {
  test("Frontier and outline share physical lines, fences, and headline count " + locale, async () => {
    const source=["# Start","",fence+"md","### Fenced","## Hidden",fence,"### Ship","## Review","## Review"].join("\r\n");
    const outline=inspectAtxHeadings(source), legacy=await runFrontierTool("baslik-hiyerarsisi-denetleyici",source,"","default",locale);
    assert.equal(outline.kind,"ok");
    assert.deepEqual(outline.headings.map(x=>x.line),[1,7,8,9]);
    assert.deepEqual(outline.issues.map(x=>x.line),[7,9]);
    assert.deepEqual(legacy.metrics.map(([,v])=>v),[4,2]);
    assert.match(legacy.output,/7[^\n]*H1.*H3/u); assert.match(legacy.output,/9[^\n]*Review/u);
    assert.doesNotMatch(legacy.output,/Fenced|Hidden/u);
    const unknown=await runFrontierTool("baslik-hiyerarsisi-denetleyici","Plain text\n======","","default",locale);
    assert.equal(unknown.output,notices[locale]); assert.doesNotMatch(unknown.output,/✓/u);
    const noIssue=await runFrontierTool("baslik-hiyerarsisi-denetleyici","# Start\n## Review","","default",locale);
    assert.deepEqual(noIssue.metrics.map(([,v])=>v),[2,0]);
    const other=await runFrontierTool("liste-tutarlilik-denetleyici","- Door.\n* Window\n3. Window","","default",locale);
    assert.deepEqual(other.metrics.map(([,v])=>v),[3,3,1]);
  });
}

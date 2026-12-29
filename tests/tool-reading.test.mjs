import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { locales, toolPath } from "../app/lib/site.ts";
import { publicTools } from "../app/lib/tools.ts";
import { normalizeHex, contrastPair } from "../app/lib/contrast.ts";
import { processTool } from "../app/components/DiscoveryWorkbenches.tsx";
import { convertUnits } from "../app/lib/units.ts";

test("every localized guide ships three populated chapters and working anchors without JavaScript", () => {
  for (const tool of publicTools) for (const locale of locales) {
    const route=toolPath(locale,tool.slug);
    const source=readFileSync("out"+route+"/index.html","utf8").split("</main>",1)[0];
    const parts=source.split(/<div class="guide-chapter" id="guide-(?:method|examples|questions)">/u);
    assert.equal(parts.length,4,route);
    const [intro,method,examples,questions]=parts;
    assert.match(intro,/data-tool-intent="specific"/u,route);
    const start = intro.indexOf('class="tool-opening"');
    const workbench = intro.indexOf('id="tool-workbench"');
    const reading = intro.indexOf('id="how-to"');
    assert.ok(start >= 0 && start < workbench && workbench < reading,route);
    const opening = intro.slice(start,workbench);
    assert.match(opening,/href="#tool-workbench"/u,route);
    assert.match(opening,/href="#how-to"/u,route);
    assert.doesNotMatch(opening,/<details|class="guide-shortcuts"/u,route);
    assert.match(method,/id="how-to-step-1"/u,route);
    assert.match(method,/id="tool-comparison"/u,route);
    assert.match(examples,/<(?:p|pre|article|h3)\b/u,route);
    assert.match(questions,/id="self-test"/u,route);
    for (const part of ["method","examples","questions"]) {
      assert.ok(intro.includes('href="#guide-'+part+'"'),route);
    }
    for (const anchor of opening.matchAll(/href="#([^"]+)"/gu)) {
      assert.ok(source.includes('id="'+anchor[1]+'"'),route+anchor[1]);
    }
    assert.doesNotMatch([method,examples,questions].join(""),/adsbygoogle|data-ad-slot/u,route);
  }
});

test("contrast uses the same exact RGB values for swatches, accessibility thresholds and reports",()=>{
  assert.equal(normalizeHex(" #ABC "), "#aabbcc");
  assert.equal(contrastPair("fff","000").ratio,21);
  assert.equal(contrastPair("abc","#aabbcc").ratio,1);
  assert.equal(contrastPair("abc","#ffffff").ratio,contrastPair("#fff","#abc").ratio);
  for (const bad of ["", "fff0", "#12", "not a color", "#FF000000", "1234567"]) {
    assert.equal(contrastPair(bad,"fff"),null);
  }
  for (const locale of locales) {
    const report=value=>processTool("renk-kontrast-denetleyici",value,"#fff",locale);
    assert.match(report("#777").output,/4\.48:1/u);
    assert.match(report("#767676").output,/4\.54:1/u);
    assert.notEqual(report("777").metrics[1].value,report("767676").metrics[1].value);
    assert.throws(()=>report("#12"));
  }
});

test("changing direction preserves a physical value including temperature offsets and binary units",()=>{
  for(const [kind,from,to,value,expected] of [
    ["temperature","C","F",0,32],
    ["temperature","F","K",32,273.15],
    ["data","MiB","KiB",1,1024],
    ["data","MB","kB",1,1000],
    ["length","mile","m",1,1609.344],
  ]) {
    assert.ok(Math.abs(convertUnits(value,kind,from,to)-expected)<1e-9);
    assert.ok(Math.abs(convertUnits(expected,kind,to,from)-value)<1e-9);
  }
});

test("JSON errors retain a usable caret location when the browser omits offsets",async()=>{
  const {jsonErrorOffset}=await import("../app/lib/json-error-offset.ts");
  assert.equal(jsonErrorOffset('{\n  "v":,}',"Unexpected token"),8);
  assert.equal(jsonErrorOffset('["x,:",]',"Unexpected token"),7);
  assert.equal(jsonErrorOffset('{"v":', "Unexpected end of JSON input"),5);
  assert.equal(jsonErrorOffset('{"f":01}',"Number error at position 6"),6);
  assert.equal(jsonErrorOffset('{\n"x" 0}',"line 2 column 5"),6);
  assert.equal(jsonErrorOffset('[]',"Unknown syntax error"),null);
});

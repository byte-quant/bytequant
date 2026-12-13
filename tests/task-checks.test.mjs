import test from "node:test";
import assert from "node:assert/strict";
import { publicTools } from "../app/lib/tools.ts";
import { localizedGuides } from "../app/lib/localized-guides.ts";
import { posts } from "../app/lib/posts.ts";
import { taskChoices, checkpoints } from "../app/lib/task-checks.ts";
import { directAnswer } from "../app/lib/agent-direct.ts";
import { runFrontierTool } from "../app/components/FrontierWorkbenches.tsx";
import { parseVisualInstruction, visualFrame } from "../app/lib/visual-studio.ts";

test("every tool has a distinct example and usable alternatives in both guide catalogs",()=>{
  const checks=new Set();
  for(const tool of publicTools) {
    const {reading, adjacent}=taskChoices(tool,publicTools);
    assert.ok(checkpoints[tool.slug]?.trim(),tool.slug);
    checks.add(checkpoints[tool.slug]);
    assert.ok(adjacent.length>=3 && !adjacent.includes(tool),tool.slug);
    assert.equal(new Set(adjacent).size,adjacent.length);
    assert.ok(reading.length>=2);
    for (const slug of reading) assert.ok([posts,localizedGuides].every(list=>list.some(g=>g.slug===slug)),slug);
  }
  assert.equal(checks.size,publicTools.length);
});

test("compare grocery packs with compatible units and reject ambiguous comparisons",()=>{
  for(const [locale,input,expected] of [
    ["tr","750 g 60 TL mi 1 kg 85 TL mi daha ucuz?","80 ₺/kg"],
    ["en","which is cheaper 500 ml 2 EUR or 1 l 4 EUR","Same unit price"],
    ["de","Was ist günstiger 500 g 4 € oder 1 kg 7 €","zweite"],
    ["zh","750克6元和1公斤9元哪个便宜","第一包"],
  ]) assert.ok(directAnswer(input,locale)?.answer.includes(expected),locale);
  for(const bad of ["1 kg 5 TL mi 1 L 7 TL mi ucuz","1 kg 4 EUR mi 500 g 5 TL mi ucuz","0 kg 12 TL mi 1 kg 13 TL mi ucuz"]) {
    assert.doesNotMatch(directAnswer(bad,"tr").answer,/÷/);
  }
  assert.equal(directAnswer("fotoğrafları pdf yap","tr").tool,"gorselden-pdf");
  assert.equal(directAnswer("PDF to JPG","en").tool,undefined);
});

test("photo settings honor direction, target width after rotation and pixel limits",()=>{
  const source={width:1200,height:800};
  const {settings}=parseVisualInstruction("parlaklığı 20 azalt ve kontrastı 10 artır, sağa döndür, 640 px genişlik");
  assert.equal(settings.brightness,-20);
  assert.equal(settings.contrast,10);
  assert.deepEqual(visualFrame(source,settings),{width:960,height:640,swap:true});
  assert.equal(parseVisualInstruction("WebP kalite 82").summary,"WEBP · 82%");
  assert.throws(()=>visualFrame(source,{...settings,width:8192,height:8192}),/pixel-limit/);
});

test("work sessions mark tomorrow and reject invalid times or unbounded schedules",async()=>{
  const run=(start,n)=>runFrontierTool("pomodoro-oturum-planlayici",["start="+start,"focus=25","shortBreak=5","longBreak=15","sessions="+n].join("\n"),"","default","de");
  const {output}=await run("23:50",2);
  assert.match(output,/00:45 \(\+1\)/);
  assert.match(output,/Pause/);
  await assert.rejects(run("25:00",2),/invalid-session/);
  await assert.rejects(run("09:00",1000000000),/invalid-session/);
});

import { checkRequirements } from "../app/lib/requirement-check.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { comparePacks, calendarAge, scaleIngredient } from "../app/lib/everyday-math.ts";
import { fieldNotes } from "../app/lib/essential-copy.ts";
import { runEssentialTool, fieldsFor } from "../app/components/EssentialWorkbenches.tsx";
import { directAnswer } from "../app/lib/agent-direct.ts";
import { publicTools } from "../app/lib/tools.ts";
import { readingNotes } from "../app/lib/reading-notes.ts";
import { posts } from "../app/lib/posts.ts";

test("price per usable amount changes the choice at 1,125 g",async()=>{
  const compare = n=>comparePacks(6,750,"g",9,n,"g");
  assert.equal(compare(1000).winner,"A");
  assert.equal(compare(1125).winner,"tie");
  assert.equal(compare(1200).winner,"B");
  assert.equal(compare(1200).matchPrice,9.6);
  assert.equal(comparePacks(3,500,"ml",6,1,"L").winner,"tie");
  assert.equal(comparePacks(3,500,"ml",6,1,"kg"),undefined);
  assert.equal(comparePacks(3,0,"g",6,1,"kg"),undefined);
  assert.equal(comparePacks(-1,2,"item",6,3,"item"),undefined);
  const v={priceA:"6",sizeA:"750",unitA:"g",priceB:"9,60",sizeB:"1,2",unitB:"kg"};
  assert.match((await runEssentialTool("birim-fiyat-karsilastirici",v,"tr")).text,/eşit\./);
  assert.match(directAnswer("compare 5 pcs $4 vs 2 pcs $2","en").answer,/1\.6 \$/);
  assert.match(directAnswer("3 adet 30 TL mi 5 adet 60 TL mi ucuz","tr").answer,/50 ₺/);
  assert.doesNotMatch(directAnswer("1 kg 30 TL mi 500 g 20 TL kargo dahil mi ucuz","tr").answer,/÷/);
});

test("calendar months stay anchored and fractions scale as one quantity",()=>{
  const jan = new Date(2023,0,31);
  assert.deepEqual(calendarAge(jan,new Date(2023,2,1)),{years:0,months:1,days:1});
  assert.deepEqual(calendarAge(new Date(2020,1,29),new Date(2021,1,28)),{years:1,months:0,days:0});
  assert.equal(scaleIngredient("1/2 litre süt",1.5,"tr"),"0,75 litre süt");
  assert.equal(scaleIngredient("1 1/2 cups",2,"en"),"3 cups");
  assert.equal(scaleIngredient("1/0 L",2,"de"),undefined);
  assert.equal(scaleIngredient("1-2 kg",2,"de"),undefined);
  assert.equal(scaleIngredient("1.5千克",2,"zh"),"3千克");
});

test("all essential demos have distinct instructions and produce usable results in every locale",async()=>{
  for (const lang of ["tr","en","de","zh"]) {
    const seen=new Set();
    for (const [slug,copy] of Object.entries(fieldNotes)) {
      assert.equal(copy[lang].length,4);
      assert.ok(!seen.has(copy[lang][1]),slug);
      seen.add(copy[lang][1]);
      const values=Object.fromEntries(fieldsFor(slug).map(field=>[field.key,field.demo]));
      const {text}=await runEssentialTool(slug,values,lang);
      assert.ok(text.trim(),slug);
      assert.doesNotMatch(text,/NaN|Infinity|undefined/,slug);
    }
  }
});

test("tables, dates and numeric forms reject misleading inputs",async()=>{
  const run=(slug,data)=>runEssentialTool(slug,data,"en");
  assert.equal((await run("csv-sutun-secici",{csv:'a,b\n1,"line\nbreak"',columns:"b"})).text,'b\n"line\nbreak"');
  await assert.rejects(run("csv-sutun-secici",{csv:"a,a\n1,2",columns:"a"}));
  await assert.rejects(run("indirim-kdv-hesaplayici",{price:"10",vat:"20",discount:"150"}));
  await assert.rejects(run("kira-paylasim-hesaplayici",{total:"20",people:"2.5",weights:""}));
  assert.match((await run("dosya-adi-guvenli-donusturucu",{text:"CON.txt"})).text,/^_CON.txt$/);
  assert.equal((await run("query-string-olusturucu",{base:"https://example.org/?a=1#top",pairs:"b=x&y"})).text,"https://example.org/?a=1&b=x%26y#top");
});

test("mixed-subject guide previews exclude unrelated chapters",()=>{
  for (const [slug,guideId,skip] of [
    ["gorsel-boyutlandirici","json-schema-image-hash-workflow",0],
    ["guclu-parola-uretici","web-crypto-rag-prompt-injection-security-workflow",3],
    ["kelime-sayaci","unicode-text-percentage-time-productivity-workflow",2],
  ]) {
    const guide=posts.find(p=>p.slug===guideId), tool=publicTools.find(t=>t.slug===slug);
    assert.ok(tool,slug);
    const notes=readingNotes({...guide,sections:guide.sections.tr,excerpt:guide.excerpt.tr},tool,"tr");
    assert.ok(notes.length);
    assert.ok(!notes.some(n=>n.heading===guide.sections.tr[skip].heading));
  }
});

test("instruction conflicts respect units, order, languages and line numbers",()=>{
  for(const [locale,input,n] of [
    ["tr","Yanıt yalnızca JSON olmalıdır.\nAsla JSON kullanma.\nEn fazla 100 kelime yaz.\nEn az 250 kelime ayrıntı ver.",2],
    ["en","Never use XML.\n\nOnly use XML.",1],
    ["de","Mindestens 3 Beispiele\nHöchstens 2 Absätze",0],
    ["de","Mindestens 3 Beispiele\nHöchstens 2 Beispiele",1],
    ["zh","至少20字，最多10字。",1],
  ]) assert.equal(checkRequirements(input,locale).metrics[1][1],n,locale);
});

test("each canonical workflow in each language has a distinct set of steps",()=>{
  for(const locale of ["en","tr","de","zh"]){
    const seen = new Set();
    const examples = new Set();
    for(const tool of publicTools){
      const steps = tool.steps[locale].join(" ");
      assert.ok(!seen.has(steps),tool.slug);
      seen.add(steps);
      examples.add(tool.useCases[locale].join(" "));
    }
    assert.equal(examples.size,publicTools.length);
  }
});

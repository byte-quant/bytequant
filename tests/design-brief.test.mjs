import test from "node:test";
import assert from "node:assert/strict";
import { designBrief, reviseDesign } from "../app/lib/design-brief.ts";
import { detectVisualIntent } from "../app/lib/visual-studio.ts";
import { templates, changeDesign, personalizedDesign, headlineLayer, recolorDesign, palettes, commit, startHistory, travel, layer, readProject } from "../app/lib/design-studio.ts";

test("Localized chat briefs produce editable artwork without sample captions",()=>{
  for(const [locale,prompt,title,paper,index,width,height] of [
    ["tr","“Bahar” başlıklı mavi bir afiş tasarla","Bahar","#cee6ff",0,1080,1080],
    ["en",'Make a green poster for hiking titled "Blue Sky" 1200x630',"Blue Sky","#b9ebd0",1,1200,630],
    ["de","Gestalte ein quadratisches Plakat „Workshop“ in #9572aa","Workshop","#9572aa",2,1080,1080],
    ["zh","设计一张黄色菜单海报《周末》","周末","#ffe57b",3,1080,1920],
  ]){
    assert.equal(detectVisualIntent(prompt).kind,"create");
    const brief=designBrief(prompt);
    assert.equal(brief.template,index);
    const design=personalizedDesign(templates(locale)[brief.template],brief);
    assert.deepEqual([design.paper,design.width,design.height],[paper,width,height]);
    assert.deepEqual(design.layers.filter(a=>a.kind==="text").map(a=>a.text),[title]);
    assert.equal(readProject(JSON.stringify({version:"bytequant.design.1",design})).name,title);
  }
});

test("Design changes work in the same undo history and require an explicit instruction",()=>{
  const doc=templates("tr")[0];
  const steps=['Başlığı “Deniz” yap','Set the background to #112233','Ändere die Leinwand auf 1200×630','标题改成《海边》'];
  const history=steps.reduce((h,q)=>commit(h,changeDesign(h.present,reviseDesign(q))),startHistory(doc));
  assert.equal(headlineLayer(history.present).text,"海边");
  assert.equal(headlineLayer(travel(history).present).text,"Deniz");
  assert.deepEqual([history.present.paper,history.present.width,history.present.height],["#112233",1200,630]);
  assert.equal(travel(travel(history),true).present,history.present);
  for(const q of ["Mavi gözlü insanlar","Can I set the title to “News”?","Set canvas to 5000x1","17*6","背景是什么？"])
    assert.equal(reviseDesign(q),undefined);
  for(const q of ["Afiş nasıl tasarlanır?","Write a cover letter","How do I design a poster?","Wie erstelle ich ein Bild?","如何制作海报？","Turn this image into a PDF"])
    assert.equal(detectVisualIntent(q).kind,"none");
  assert.equal(designBrief('Create a featured poster titled "Red"').paper,undefined);
});

test("Palettes preserve images, locked and hidden layers, and can be undone",()=>{
  const original=templates("de")[0];
  const title=headlineLayer(original);
  title.locked=true;
  original.layers[0].hidden=true;
  original.layers.push(layer(12,"image",0,0,100,100,"#ffffff"));
  assert.equal(changeDesign(original,{headline:"Blocked"}).name,original.name);
  for(const p of palettes){
    const next=recolorDesign(original,p);
    assert.equal(next.paper,p.colors[0]);
    assert.equal(headlineLayer(next),title);
    assert.equal(next.layers[0],original.layers[0]);
    assert.equal(next.layers.at(-1),original.layers.at(-1));
    assert.equal(travel(commit(startHistory(original),next)).present,original);
  }
});

test("Search exposes the editor and chat without displacing file converters",async()=>{
  const {agentShortcut}=await import("../app/lib/agent-shortcuts.ts");
  for(const [locale,q] of [["tr","Görsel Stüdyo"],["en","design studio"],["de","Plakat"],["zh","海报"]]){
    assert.equal(agentShortcut(q,locale).href,(locale==="tr"?"/ajan/":"/"+locale+"/agent/")+"#agent-visual");
  }
  assert.equal(agentShortcut("Afiş","tr").id,"design-studio");
  assert.equal(agentShortcut("Ajan","tr").id,"local-agent");
  for(const q of ["Görselden PDF","image compression","AI prompt","PDF zusammenfügen","照片转 PDF"])
    assert.equal(agentShortcut(q,"en"),undefined);
});

test("Each localized home links directly to one studio inside a single app header",async()=>{
  const {readFile}=await import("node:fs/promises");
  for(const locale of ["tr","en","de","zh"]){
    const prefix=locale==="tr"?"":locale+"/";
    const route=prefix?prefix+"agent/":"ajan/";
    const load=path=>readFile(new URL("../out/"+path+"index.html",import.meta.url),"utf8");
    const [home,chat]=await Promise.all([load(prefix),load(route)]);
    assert.equal(chat.match(/<header class="site-header">/g)?.length,1);
    assert.equal(chat.match(/class="studio-bar"/g)?.length,1);
    assert.match(chat,/class="ai-design-start"/);
    assert.equal(chat.match(/id="agent-visual"/g)?.length,1);
    assert.doesNotMatch(chat,/class="agent-visual-gate"/);
    const next=home.split('class="home-next-links"')[1].split("</section>")[0];
    assert.equal(next.split('href="/'+route+'#agent-visual"').length,2);
  }
});

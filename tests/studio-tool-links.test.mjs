import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { locales,toolPath } from "../app/lib/site.ts";
import { publicTools } from "../app/lib/tools.ts";
import { requestedTool, inlineTool } from "../app/lib/agent-tool-commands.ts";
import { readTransfer, shareable } from "../app/lib/tool-transfer.ts";
import { changeDesign, headlineLayer, templates } from "../app/lib/design-studio.ts";
import { designBrief, reviseDesign } from "../app/lib/design-brief.ts";

test("The full catalog exposes a single handoff and usage guide on all four sites",()=>{
  for(const locale of locales)for(const tool of publicTools){
    const html=readFileSync("out"+toolPath(locale,tool.slug)+"/index.html","utf8").split("</body>")[0];
    assert.equal(html.match(/class="bq-continue"/gu)?.length,1,tool.slug);
    assert.equal(html.match(/class="tool-method-layout"/gu)?.length,1,tool.slug);
    assert.equal(html.match(/id="how-to-step-\d+"/gu)?.length,tool.steps[locale].length);
    assert.equal(html.match(/id="tool-comparison"/gu)?.length,1);
    assert.equal(html.match(/id="tool-faq"/gu)?.length,1);
  }
});

test("Every localized tool name opens the right catalog entry",()=>{
  const command={tr:s=>s+" aç",en:s=>"Open "+s,de:s=>"Öffne "+s,zh:s=>"打开"+s};
  for(const locale of locales)for(const t of publicTools){
    const prompt=command[locale](t.title[locale]);
    assert.equal(requestedTool(prompt,locale,publicTools)?.slug,t.slug,prompt);
  }
});

test("Explicit tool navigation disambiguates Studio, tools and questions",()=>{
  for(const [query,slug] of [
    ["Görsel boyutlandırıcıyı aç","gorsel-boyutlandirici"],
    ["Birim fiyat karşılaştırıcısını aç","birim-fiyat-karsilastirici"],
    ["PDF birleştirme aracını aç","pdf-birlestirme"],
  ])assert.equal(requestedTool(query,"tr",publicTools)?.slug,slug,query);
  for(const q of ["Görsel Stüdyoyu aç","Open Design Studio","Öffne Bildstudio","打开视觉工作室"]){
    assert.equal(requestedTool(q,"tr",publicTools),"studio");
  }
  for(const q of ["Bir aracı nasıl açarım?","Who made that poster?","Calculate 10 + 20","Open something unknown"]){
    assert.equal(requestedTool(q,"en",publicTools),undefined);
  }
});

test("Local transformations retain punctuation and support follow-up operations",()=>{
  assert.equal(inlineTool("URL kodla: Merhaba dünya!","tr").output,"Merhaba%20d%C3%BCnya!");
  assert.equal(inlineTool("Base64 decode: YWJj","en").output,"abc");
  assert.equal(inlineTool("Büyük harfe çevir: istanbul a@b.com","tr").output,"İSTANBUL a@b.com");
  assert.equal(inlineTool("Text bereinigen: a    b","de").output,"a b");
  assert.equal(inlineTool("转大写：abc","zh").output,"ABC");
  assert.match(inlineTool("Kelime say: Kırmızı elma yeşil elma","tr").output,/^4 kelime/);
  assert.match(inlineTool("Count characters: 👨‍👩‍👦","en").output,/1 characters?/);
  assert.equal(inlineTool("Format JSON: {oops","en").output,undefined);
  assert.equal(inlineTool("URL decode: %ZZ","en").output,undefined);
  assert.equal(inlineTool("URL kodlama nedir?","tr"),undefined);
  assert.equal(inlineTool("Bu sonucu büyük harfe çevir","tr"),undefined);
  assert.equal(inlineTool("Bunu büyük harfe çevir","tr","izmir").output,"İZMİR");
  assert.match(inlineTool("Bu sonuçtaki kelimeleri say","tr","a b").output,/^2 kelime/);
  const json=inlineTool("CSV to JSON: city,year\nBerlin,2025","en").output;
  assert.equal(JSON.parse(json)[0].city,"Berlin");
  assert.equal(inlineTool("Now minify JSON","en",json).output,JSON.stringify(JSON.parse(json)));
});

test("Transfer validation enforces target, time, navigation id, type and size",()=>{
  const x={from:"url-kodlayici",to:"kelime-sayaci",id:"unique",value:"a & b\nä",created:100};
  const read=(patch={},stamp=101)=>readTransfer(JSON.stringify({...x,...patch}),x.id,x.to,stamp);
  assert.equal(read().value,x.value);
  for(const invalid of [{created:1010},{from:"..//"},{to:"agent"},{id:"other"},{value:{}},{value:"x".repeat(200001)},{value:"\0"},{value:""}]){
    assert.equal(read(invalid),undefined);
  }
  assert.equal(read({},700000),undefined);
  assert.equal(shareable("guclu-parola-uretici","abc"),false);
  assert.equal(shareable("jwt-decoder","abc"),false);
  assert.equal(shareable("metin-temizleyici","password: example"),false);
});

test("Assistant templates, title layout, typography and color edits respect locks",()=>{
  assert.equal(designBrief("Sergi afişi hazırla").template,4);
  assert.equal(designBrief("Design a sale poster").template,5);
  const doc=templates("tr")[0];
  for(const [q,key,value] of [["Başlığı ortala","align","center"],["Make the title italic","italic",true],["Titel rechts ausrichten","align","right"],["标题改成白色","color","#ffffff"]]){
    const next=changeDesign(doc,reviseDesign(q));
    assert.equal(headlineLayer(next)[key],value);
  }
  const added=changeDesign({...doc,layers:[]},reviseDesign("Başlığı “Selam” yap"));
  assert.equal(headlineLayer(added).text,"Selam");
  headlineLayer(doc).locked=true;
  assert.equal(changeDesign(doc,reviseDesign("Başlığı ortala")),doc);
});

test("Agent tools produce local results for all 15 operations in each UI language",()=>{
  const samples=[
    ["Kelime say","Count words","Wortzahl","统计字数","Alpha beta",/^2 /],
    ["Büyük harfe çevir","Uppercase","Großbuchstaben","转大写","abc",/^ABC$/],
    ["Küçük harfe çevir","Lowercase","Kleinbuchstaben","转小写","ABC",/^abc$/],
    ["Metni temizle","Clean text","Text bereinigen","清理文本","a   b",/^a b$/],
    ["URL kodla","URL encode","URL kodieren","URL编码","a +",/^a%20%2B$/],
    ["URL çöz","URL decode","URL dekodieren","URL解码","a%20%2B",/^a \+$/],
    ["Base64 kodla","Base64 encode","Base64 kodieren","Base64编码","abc",/^YWJj$/],
    ["Base64 çöz","Base64 decode","Base64 dekodieren","Base64解码","YWJj",/^abc$/],
    ["JSON biçimlendir","Format JSON","JSON formatieren","格式化JSON",'{"x":1}',/\n\s+"x": 1/],
    ["JSON küçült","Minify JSON","JSON minimieren","压缩JSON",'{ "x": 1 }',/^\{"x":1\}$/],
    ["CSV'yi JSON'a çevir","CSV to JSON","CSV in JSON","CSV转JSON","col,b\nabc,77",/"col":\s*"abc"/],
    ["JSON'ı CSV'ye çevir","JSON to CSV","JSON in CSV","JSON转CSV",'[{"a":1,"b":2}]',/a,b\r?\n1,2/],
    ["Satırları tekilleştir","Deduplicate lines","Doppelte Zeilen entfernen","行去重","x\nx",/^x$/],
    ["E-postaları ayıkla","Extract emails","E-Mails extrahieren","提取邮箱","x a@example.org",/^a@example\.org$/],
    ["Kişisel verileri maskele","Mask personal data","Daten maskieren","隐藏个人信息","a@example.org",/^\[EMAIL\]$/],
  ];
  for(const [tr,en,de,zh,input,pattern] of samples)for(const locale of locales){
    const prompt={tr,en,de,zh}[locale]+(locale==="zh"?"：":": ")+input;
    const result=inlineTool(prompt,locale);
    assert.ok(publicTools.some(item=>item.slug===result?.toolSlug),prompt);
    assert.match(result.output,pattern,prompt);
  }
});

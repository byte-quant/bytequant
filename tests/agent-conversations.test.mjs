import test from "node:test";
import assert from "node:assert/strict";
import {readThreads,switchThreads} from "../app/lib/agent-threads.ts";
import {quickScenario} from "../app/lib/agent-scenarios.ts";
import {resolveFastAnswer} from "../app/lib/agent-direct.ts";
import {matchScore} from "../app/lib/agent-research.ts";
import {searchTopic} from "../app/lib/agent-search-intent.ts";
import {assessLocalAIResponseQuality,clearLocalAIResponseCache,streamLocalAI} from "../app/lib/local-ai.ts";

const turn=(goal,time=1,locale="tr")=>({goal,time,locale,tools:[],answer:"ok",intent:"conversation",mode:"fast"});

test("One recent chat per thread, open brings back the whole chat and removes the archived copy",()=>{
  const a=[turn("selam"),turn("3+5",2)], b=[turn("başka",3)];
  const first=switchThreads(a,[]);
  assert.deepEqual(first,{next:[],archive:[a]});
  const back=switchThreads(b,first.archive,0);
  assert.deepEqual(back,{next:a,archive:[b]});
  const stored=readThreads(JSON.stringify(back.archive),"tr");
  assert.deepEqual(stored,[b]);
  assert.deepEqual(switchThreads([],stored,0),{next:b,archive:[]});
});

test("Archive is session bounded and ignores private turns, lookups, files and malformed history",()=>{
  const safe=turn("normal");
  const mix=[safe,{...turn("private"),transient:true},{...turn("file"),transient:true},{...turn("search"),lookup:"t"},{...turn("web"),web:{}}];
  assert.deepEqual(switchThreads(mix,[]).archive,[[safe]]);
  assert.deepEqual(readThreads(JSON.stringify([mix,{},[null],[turn("de",3,"de")]]),"tr"),[[safe]]);
  for(const invalid of ["?", "null", "{}", " ".repeat(500000)])assert.deepEqual(readThreads(invalid,"tr"),[]);
  let archive=[];
  for(let n=0;n<19;n++)archive=switchThreads([turn(String(n),n)],archive).archive;
  assert.equal(archive.length,12);
  assert.equal(archive.at(-1)[0].goal,"7");
});

for(const [language,first,change,ingredient] of [
  ["tr","3 kişilik menemen tarifi","5 kişilik yap","10 yumurta"],
  ["en","Crepe recipe","for 5 people","300 g flour"],
  ["de","Rezept für Milchreis","für 8 Personen","150 g Reis"],
  ["zh","松饼怎么做","四人份","面粉 240 g"]
])test("Recipe quantities follow the current dish only · "+language,()=>{
  const current=turn(first,1,language);
  const dish=quickScenario(first,language,[]);
  assert.ok(dish?.answer.includes("g"));
  const result=quickScenario(change,language,[current]);
  assert.ok(result?.usedContext && result.answer.includes(ingredient),result?.answer);
  assert.ok(!quickScenario(change,language,[current,turn("5+4",2,language)])?.answer.includes(ingredient));
  if(language==="tr")assert.match(result.answer,/6–8 dakika/);
});

test("Dietary exclusions and unrelated questions cannot inherit an ordinary recipe",()=>{
  for(const q of ["Glutensiz krep tarifi","Vegan omlet tarifi","Sütsüz pankek tarifi","Menemen ilçesi nerede?","Kısır döngü nasıl oluşur?","A pancake recipe without eggs","An egg free omelet recipe"]){
    assert.ok(!quickScenario(q,"tr",[])?.answer.includes(" kişilik"),q);
  }
});

test("Applied formulas retain units and allow new values",()=>{
  const cases=[
    ["tr","Tabanı 18 cm yüksekliği 7 cm olan üçgenin alanı kaç?","63"],
    ["en","Roman numeral for 944","CMXLIV"],["tr","90 ile 120 ortak bölenleri","15"],
    ["tr","2032 artık yıl mı?","29"],["de","Ist 2100 ein Schaltjahr?","28"],
    ["en","What is the atomic number of silicon?","14"],["de","Hauptstadt von Norwegen","Oslo"],
    ["tr","Brezilya’da hangi para birimi kullanılır?","BRL"],["zh","加拿大的首都是什么","渥太华"]
  ];
  for(const [locale,q,part] of cases){
    const result=resolveFastAnswer(q,locale,[])?.answer;
    assert.ok(result?.includes(part),q+" → "+result);
  }
});

test("Web relevance cannot come from interrogative filler or a contradictory year",()=>{
  assert.equal(searchTopic("Heyelanlar neden olur?"),"Heyelanlar");
  assert.equal(matchScore("Sabah kaygısı neden olur?","Depremler neden olur"),0);
  assert.equal(matchScore("Why does ice melt?","Why does copper oxidize"),0);
  assert.equal(matchScore("Physics Prize 2021","Physics Prize 2022"),0);
  assert.ok(matchScore("Deprem","Depremler neden olur")>=.6);
});

test("CPU chat emits a complete sentence while generation continues and screens internal prompts",async()=>{
  clearLocalAIResponseCache();
  const first="Cam, belirli dalga boylarındaki ışığı geçirir.";
  const updates=[];
  const engine={chat:{completions:{create:async()=> (async function*(){
    for(const content of ["<think>private</think>",first," Bu"," yüzden pencerelerde kullanılır."]){
      yield {choices:[{delta:{content}}]};
    }
  })()}}};
  const result=await streamLocalAI(engine,[{role:"user",content:"Cam nerede kullanılır?"}],t=>updates.push(t),"conversation","tr:cpu:small:lite");
  assert.equal(updates[0],first);
  assert.ok(result.endsWith("kullanılır."));
  assert.equal(updates.at(-1),result);
  assert.ok(!updates.join("").includes("private"));
  assert.equal(assessLocalAIResponseQuality("Açılış 14:00’te.","Açılış için duyuru yaz").valid,false);
  assert.equal(assessLocalAIResponseQuality("Bir öykü ve gerçek bilgi uydurma.","Öykü yaz").valid,false);
});

test("Follow quantity, intent and calendar constraints rather than an overlapping keyword",()=>{
  const ask=(s)=>resolveFastAnswer(s,"tr",[])?.answer;
  assert.match(ask("3, 6, 12, 24 dizisinin sonraki iki terimi nedir?"),/48, 96/);
  assert.match(ask("Dün pazartesiyse yarından sonra hangi gün olur?"),/Perşembe/);
  assert.match(ask("Bugün cumartesi ise 9 gün sonra hangi gün olur?"),/Pazartesi/);
  assert.match(ask("Makine öğrenmesi ile yapay zeka aynı şey mi?"),/satranç/);
  assert.match(ask("Işık yılı zaman ölçüsü müdür?"),/uzaklık/);
  assert.match(ask("Haşlanmış makarna için kolay bir sos öner"),/Domates sosu/);
});

test("New operands change the result and invalid fractions are not guessed",async()=>{
  const {wordProblem}=await import("../app/lib/agent-word-problems.ts");
  const calc=t=>wordProblem(t,"tr",t)?.answer;
  assert.match(calc("5/6 ile 3/8 toplami kac"),/29\/24/);
  assert.match(calc("2/3 ve 1/6 farki"),/1\/2/);
  assert.equal(calc("7/0 ile 5/4 toplami"),undefined);
  assert.match(calc("bir sayinin yuzde 25'i 17 ise sayi kac"),/68/);
  assert.match(calc("80 tl once %25 artar sonra %20 duserse"),/80 TL/);
  assert.match(calc("saat 4:30 iken akrep ve yelkovan arasindaki aci"),/45°/);
  assert.match(calc("saat 10 iken akrep ile yelkovan kac derece"),/60°/);
  assert.match(calc("3 arkadas 100 tl tutari esit bolerse kisi basi"),/33,34/);
  assert.equal(calc("saat 27:95 akrep ve yelkovan kac derece"),undefined);
});
test("Local reference notes discriminate fields, proper names and conflicting requests",async()=>{
  const {atlasAnswer}=await import("../app/lib/agent-atlas-tr.ts");
  const {fieldNotes}=await import("../app/lib/agent-field-notes-tr.ts");
  assert.match(atlasAnswer("suc ve ceza kimin eseridir").answer,/Dostoyevski/);
  assert.equal(atlasAnswer("sefiller ve suc ve ceza kimin"),undefined);
  assert.equal(atlasAnswer("ankara'da bu aksam ne yapilir"),undefined);
  assert.match(atlasAnswer("bursanin hangi bolgede oldugunu soyle").answer,/Marmara/);
  assert.match(fieldNotes("excel b7:c19 araliginin ortalamasi").answer,/ORTALAMA\(B7:C19\)/);
  assert.equal(fieldNotes("pdf belgesi olustur"),undefined);
});
test("Turkish language tasks preserve the subject and avoid sending drafts to a model",async()=>{
  const {languageHelp}=await import("../app/lib/agent-language-tr.ts");
  const reply=q=>languageHelp(q.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/gu,"").replaceAll("ı","i"),q,[])?.answer;
  assert.match(reply("Kelebek sözcüğünü hecelerine ayır"),/ke-le-bek/);
  assert.match(reply("Büyük kelimesinin zıt anlamı"),/küçük/);
  assert.match(reply("Dün hava çok serindi cümlesini İngilizceye çevir"),/was really cool yesterday/);
  assert.match(reply("Toplantıya 35 dakika geç kalacağım mesajı yaz"),/35 dakika/);
});
test("News digest carries only dated titles with allowlisted publisher links, no article text",async()=>{
  const {localBulletin}=await import("../app/lib/agent-bulletin.ts");
  const {publisherUrl}=await import("../app/lib/validated-news.ts");
  const {newsItems}=await import("../app/lib/generated-news.ts");
  const now=Date.UTC(2099,0,1);
  for(const [lang,q] of [["tr","Son teknoloji haberleri"],["en","Latest technology news"],["de","Neueste Technik Nachrichten"],["zh","最新科技新闻"]]){
    const result=localBulletin(q,lang,now);
    if(!result){ assert.ok(!newsItems.some(item=>item.category==="technology"&&item.summaryOrigin==="feed"&&item.sourceSummary.length>=65));continue; }
    assert.ok(result.articles.length>=1 && result.articles.length<=3);
    assert.ok(result.articles.every(x=>publisherUrl(x.provider,x.href) && !x.excerpt));
    assert.match(result.reading.answer,/\[1\]/);
    if(lang==="tr")assert.match(result.reading.detail,/Arşiv/);
  }
  assert.equal(localBulletin("Bugün teknoloji haberi yaz","tr"),undefined);
  assert.equal(localBulletin("Dünyada son dakika spor haberleri","tr"),undefined);
});

test("Simple requests avoid CPU generation without swallowing extra constraints",async()=>{
  const {briefExchange,referenceAnswer}=await import("../app/lib/local-ai.ts");
  const {conversationMove}=await import("../app/lib/agent-open-talk.ts");
  for(const [q,l,pattern] of [["Yer çekimi nasıl çalışır?","tr",/kütle/],["DNS nedir ve ne yapar?","tr",/IP/],["How does DNS work?","en",/IP/],["Wie funktioniert DNS?","de",/IP/],["DNS如何工作？","zh",/IP/]]){
    assert.match(referenceAnswer(q,l)?.answer??"",pattern,q);
  }
  assert.equal(referenceAnswer("Özel DNS kaydı nasıl çalışır?","tr"),undefined);
  assert.match(briefExchange("Beni hatırlıyor musun?","tr",false).answer,/henüz/u);
  assert.ok(briefExchange("Do you remember me?", "en",true).usedContext);
  assert.match(briefExchange("Merhaba, nasılsın bugün?","tr",false).answer,/İyiyim/u);
  assert.match(briefExchange("Dikkatim dağılıyor, ne yapabilirim?","tr",false).answer,/dakika/u);
  for(const q of ["Merhaba, bugün hava nasıl?","Odaklanamıyorum, yarın sınav var","Hi, how are you? Translate this."])
    assert.equal(briefExchange(q,"tr",false),undefined);
  const draft=conversationMove("Kitapçı için dört isim öner","tr",[]);
  assert.equal(draft.exact,true);
  assert.equal(draft.answer.split("\n").length,4);
  assert.ok(!conversationMove("Kitapçı için İspanyolca dört isim öner","tr",[])?.exact);
});

test("Even an active CPU stream is bounded before and after a readable preview",async()=>{
  assert.equal(assessLocalAIResponseQuality("Komut sayma ile çalışmayı öğren.","Nasıl odaklanırım?").valid,false);
  const {getLocalAIResponseCacheSize}=await import("../app/lib/local-ai.ts");
  for(const visible of [false,true]) {
    clearLocalAIResponseCache();
    let interrupted=0;
    const updates=[];
    const tokens=async function*(){
      const content=visible?"Bu cümle gösterilebilecek kadar uzun ve anlaşılır. Bir":"İlk";
      yield {choices:[{delta:{content}}]};
      while(!interrupted){
        await new Promise(done=>setTimeout(done,4));
        yield {choices:[{delta:{content:" kelime"}}]};
      }
    };
    const engine={interruptGenerate(){interrupted++},chat:{completions:{create:async()=>tokens()}}};
    await assert.rejects(streamLocalAI(engine,[],v=>updates.push(v),"conversation","tr:cpu:small:lite",undefined,1000,visible?1000:45,visible?60:1000),/inference-budget/u);
    assert.equal(interrupted,1);
    assert.equal(!!updates.length,visible);
    assert.equal(getLocalAIResponseCacheSize(),0);
  }
});

test("Budgeting a slow CPU prefill leaves the worker available on the following turn",async()=>{
  clearLocalAIResponseCache();
  let calls=0, stops=0;
  const engine={interruptGenerate(){stops++},chat:{completions:{create:async()=>{
    if(!calls++)return new Promise(()=>{});
    return [{choices:[{delta:{content:"Bir sonraki istek bu modelde tamamlandı."}}]}];
  }}}};
  const run=()=>streamLocalAI(engine,[],()=>{},"conversation","tr:cpu:large:lite",undefined,1000,40,500);
  await assert.rejects(run(),/inference-budget/);
  assert.match(await run(),/sonraki/u);
  assert.equal(stops,1);
});

test("Short narrative and activity drafts preserve the subject, count and unknown event details",async()=>{
  const {conversationMove}=await import("../app/lib/agent-open-talk.ts");
  const draft=q=>conversationMove(q,"tr",[])?.answer;
  const story=draft("Dağda kaybolan kırmızı balonun öyküsünü iki cümleyle anlat.");
  assert.match(story,/kırmızı balonun ipi/u);
  assert.equal(story.split(".").length,3);
  assert.equal(draft("Mahalle müzesini canlandırmak için üç yaratıcı fikir öner").split("\n").length,3);
  const invite=draft("Yarın açılacak bir sergi için duyuru yaz");
  assert.match(invite,/Sergi yarın/u);
  assert.doesNotMatch(invite,/\d/u);
  assert.match(quickScenario("Gölge boyu neden değişir?","tr",[]).answer,/Güneş/u);
  assert.match(quickScenario("Porselen kupa neden tercih edilir?","tr",[]).answer,/Metale/u);
});

test("Everyday facts distinguish light from paint and keep unsupported mixtures out",()=>{
  const answer=(s,lang="tr")=>quickScenario(s,lang,[])?.answer;
  assert.match(answer("Mavi ve kırmızı boya karışımı hangi renk?"),/mor/u);
  assert.match(answer("Kırmızı ve mavi ışık karışımı hangi renk?"),/macenta/u);
  assert.match(answer("What color do blue and yellow paint make when mixed?","en"),/green/u);
  assert.match(answer("Rot und Grün als Licht mischen","de"),/Gelb/u);
  assert.match(answer("红色和黄色颜料混合是什么颜色？","zh"),/橙色/u);
  assert.equal(answer("Siyah, sarı ve mavi boyayı karıştırınca hangi renk çıkar?"),undefined);
  assert.equal(answer("Tek kelimeyle yanıtla. Balı hangi hayvan yapar?"),"Arı");
  assert.match(answer("Sıcak kahvemi nasıl soğutabilirim?"),/buharlaşma/u);
});

test("Free-form examples and one-word replies must meet explicit user constraints",async()=>{
  const {respectsRequest}=await import("../app/lib/agent-answer-shape.ts");
  const {conversationMove}=await import("../app/lib/agent-open-talk.ts");
  const prompt="Tavşan sözcüğünü bir cümlede kullan.";
  assert.equal(respectsRequest(prompt,"Ormanda bir tilki vardı."),false);
  assert.equal(respectsRequest(prompt,"Küçük tavşan hızla uzaklaştı. Peşinden gittik."),false);
  assert.ok(respectsRequest(prompt,conversationMove(prompt,"tr",[]).answer));
  assert.equal(respectsRequest("Answer in one word. What is 2 + 2?","It is four."),false);
  assert.equal(respectsRequest("Tek kelimeyle cevapla. Hangi mevsim?","Yaz."),true);
  assert.equal(respectsRequest("Bir kelime için iki örnek ver.","Yağmur yağdı. Yağmur başladı."),true);
});

test("CPU single-sentence generation stops after a complete answer and retains the right subject",async()=>{
  clearLocalAIResponseCache();
  let interrupted=0;
  const engine={interruptGenerate(){interrupted++},chat:{completions:{create:async()=> (async function*(){
    for(const content of ["Bahçede bir tavşan"," gördüm."," Gereksiz ek bilgi."]){
      yield {choices:[{delta:{content}}]};
    }
  })()}}};
  const result=await streamLocalAI(engine,[{role:"user",content:"Tavşan sözcüğünü bir cümlede kullan."}],()=>{},"conversation","tr:cpu:small:lite");
  assert.equal(result,"Bahçede bir tavşan gördüm.");
  assert.equal(interrupted,1);
});

test("Short repeated blocks and echoed writing instructions cannot replace useful copy",async()=>{
  const q="Arkadaşıma kısa bir hoş geldin mesajı yaz.";
  assert.equal(assessLocalAIResponseQuality("İstediğin mesajı yazıyorum:\nHoş geldin!",q).valid,false);
  const lines="İlk adımı at.\nBugün de yola çık.\n";
  assert.equal(assessLocalAIResponseQuality(lines.repeat(2),"Bir spor mesajı yaz.").valid,false);
  assert.equal(assessLocalAIResponseQuality(lines.repeat(2),"Nakaratı iki defa tekrarla.").valid,true);
  const {conversationMove}=await import("../app/lib/agent-open-talk.ts");
  assert.match(conversationMove(q,"tr",[]).answer,/Hoş geldin/u);
  assert.match(conversationMove("Akşam koşusu için motivasyon mesajı hazırla","tr",[]).answer,/adım/u);
  assert.match(conversationMove("Yağmur damlasını bir cümlede betimle.","tr",[]).answer,/yağmur damlasını/u);
  assert.ok(!conversationMove("Çalışma arkadaşımı tek cümlede betimle.","tr",[])?.answer.includes("ayna"));
});

test("grammatical overlap cannot stand in for the subject of a research question",()=>{
  for(const [topic,other,correct] of [
    ["Does a volcano produce lightning", "Lightning on the Volcano", "Can a volcano produce lightning?"],
    ["Does a dolphin recognise its own voice", "Does a parrot recognise its own voice?", "A dolphin can recognise its own voice"],
    ["Can the cactus store its own water","How to store water in your own garden","Cactus water storage: how a cactus can store water"],
    ["Warum baut ein Biber seinen eigenen Damm","Warum baut ein Vogel seinen eigenen Nistplatz","Biber baut Damm"],
    ["Bir arı kendi evini nasıl yapar","Bir kuş kendi yuvasını nasıl yapar","Arı evini nasıl yapar"],
    ["为什么会有潮汐","为什么会有风","潮汐的成因"],
  ]) {
    assert.ok(matchScore(other,topic)<.6,topic);
    assert.ok(matchScore(correct,topic)>=.6,correct);
  }
  for (const title of ["IT security","Her","Own","Sein und Zeit","为什么"]) assert.equal(matchScore(title,title),2);
  assert.ok(matchScore("Solar panels","Can you explain solar panels")>=.6);
  assert.ok(matchScore("Plant growth","How do plants grow")>0);
  assert.ok(matchScore("IT security basics","IT security")>=.6);
  assert.ok(matchScore("My first book","My first book review")>=.6);
  assert.equal(matchScore("Costs in 2023","What are the costs in 2024"),0);
});

import test from "node:test";
import assert from "node:assert/strict";
import {understandQuestion} from "../app/lib/agent-language.ts";
import {dialogueAnswer,recallAnswer} from "../app/lib/agent-dialogue.ts";
import {resolveFastAnswer} from "../app/lib/agent-direct.ts";
import {searchTopic,decideSearch,explicitSubject} from "../app/lib/agent-search-intent.ts";
import {currentQuery,currentAnswer,followUpTopic} from "../app/lib/agent-current.ts";
import {research,briefSummary,articleQuery} from "../app/lib/agent-research.ts";
import {createFastConversationResponse,explainLocalAIError,compactLocalAIConversationHistory, selectLocalAIConversationContext, buildLocalAIMessages,estimateLocalAITokens,LOCAL_AI_PROFILES} from "../app/lib/local-ai.ts";

const signal=new AbortController().signal;
const turn=(goal,answer="",extra={})=>({goal,answer,locale:"tr",mode:"fast",time:1,tools:[],intent:"conversation",...extra});

test("one-edit tolerance recognizes missing and transposed letters but preserves raw data",()=>{
  for(const [locale,raw,expected] of [
    ["tr","Fotsentez nedr?","fotosentez nedir?"],["tr","Başkentı neresi?","Başkentı neresi?"],
    ["en","Is there a weahter forecast?","Is there a weather forecast?"],
    ["de","Wie ist das Weter?","Wie ist das Wetter?"],["zh","北京天汽怎幺样","北京天气怎么样"]
  ]) assert.equal(understandQuestion(raw,locale),expected);
  for(const q of ["Adım Fotsentez","Parola: merhba","Fotsentez metni düzelt","https://merhba.example","a = 1","merhba\nFotsentez","yarım saat","merhba@example.org"])
    assert.equal(understandQuestion(q,"tr"),q);
  assert.equal(currentQuery(understandQuestion("İstanbl'da hava nasl?","tr"),"tr")?.city[0],"İstanbul");
});

test("memory uses only same-language user facts after 25 unrelated topics and respects corrections",()=>{
  const turns=[turn("Adım Selin, Bursa'da yaşıyorum."),...Array.from({length:25},(_,i)=>turn("Konu "+i,"Adım Gülay")),
    turn("Adım Sinan","",{locale:"de"}),turn("Adım Sema\n📎 file"),turn("Adım Aslı","",{web:{articles:[]}})];
  const history=compactLocalAIConversationHistory(turns);
  assert.match(recallAnswer("Adımı ve yaşadığım şehri hatırlıyor musun?","tr",history),/Selin.*Bursa/);
  assert.match(recallAnswer("Benim adım neydi?","tr",[...history,turn("Adım Irmak")]),/Irmak/);
  assert.doesNotMatch(recallAnswer("Benim adım neydi?","tr",[]),/Irmak/);
  assert.equal(decideSearch("Daha önce ne konuşmuştuk?",true),undefined);
});

test("multi-step edits keep a recipe, study schedule or draft until the subject changes",()=>{
  const recipe=turn("Yumurta ve domates ile ne pişirsem?","Yumurta tarifi");
  const follow=turn("İki kişilik olsun","4 yumurta",{usedContext:true});
  assert.match(dialogueAnswer("4 kişilik yap","tr",[recipe,follow]).answer,/8 yumurta/);
  assert.equal(dialogueAnswer("3 kişilik olsun","tr",[recipe,turn("Dün hava nasıldı?")]),undefined);
  const lessons=[turn("Almanca öğrenmek istiyorum"),turn("Günde 10 dakika","",{usedContext:true})];
  assert.equal(dialogueAnswer("30 dakikayı saniyeye çevir","tr",lessons),undefined);
  const draft=[turn("Gecikeceğim, mesaj yaz"),turn("Daha samimi","",{usedContext:true})];
  assert.match(dialogueAnswer("Resmi olsun","tr",draft).answer,/sizi/);
});

test("corrections preserve the base and do not spill into unrelated topics",()=>{
  const history=[turn("840 liranın yüzde 15'i kaç?","840 × 15 ÷ 100 = 126 TL")];
  assert.match(resolveFastAnswer("Peki yüzde 25'i?","tr",history).answer,/210 TL/);
  assert.doesNotMatch(resolveFastAnswer("Peki yüzde 25'i?","tr",[...history,turn("Selam")])?.answer??"",/210 TL/);
  assert.match(resolveFastAnswer("45 dakikayı saniyeye çevirir misin?","tr",[]).answer,/2\.700 s/);
  const rate={topic:"100 dolar kaç TL",articles:[{}],reading:{kind:"rate"}};
  assert.equal(followUpTopic("Ya 250 dolar?",rate,"tr"),"250 USD TRY");
  assert.equal(followUpTopic("Ya 250 euro?",rate,"tr"),undefined);
  assert.equal(followUpTopic("Hangi yıl öldü?",{topic:"Ada Lovelace",articles:[{}]},"tr"),"Ada Lovelace");
});

test("Qwen retains earlier relevant exchanges, filters attachments and fits complete pairs in the lite window",()=>{
  const history=[turn("Deniz feneri","Fenerin rengi turuncu"),
    ...Array.from({length:28},(_,i)=>turn("Değişik konu "+i,"örnek ".repeat(200))),
    turn("Turuncu\n📎 secrets.txt","private")];
  const messages=selectLocalAIConversationContext(history,"tr","Önceki turuncu feneri hatırla","conversation");
  assert.match(messages[0].content,/Deniz feneri/);
  assert.doesNotMatch(JSON.stringify(messages),/private/);
  const prompt=buildLocalAIMessages("tr","Önceki turuncu feneri hatırla",{},messages,false,null,"lite");
  assert.ok(prompt.reduce((sum,m)=>sum+12+estimateLocalAITokens(m.content),0)<=LOCAL_AI_PROFILES.lite.contextTokenBudget);
  assert.match(prompt.map(m=>m.role[0]).join(""),/^s(ua)+u$/);
});

test("academic metadata joins results even on partial outages, filters unrelated matches and duplicate DOIs",async t=>{
  const question="Research scientific papers on photosynthesis";
  const topic=searchTopic(question);
  assert.equal(topic,"photosynthesis");
  t.mock.method(globalThis,"fetch",async(url,options)=>{
    if(!url.startsWith("https://api.openalex.org/")) return new Response("",{status:503});
    assert.equal(options.credentials,"omit");
    assert.equal(new URL(url).searchParams.get("select"),"title,doi,publication_year");
    return Response.json({results:[
      {title:"Photosynthesis and light",publication_year:2024,doi:"https://doi.org/10.1234/test"},
      {title:"Photosynthesis and leaves",doi:"https://doi.org/10.1234/test"},
      {title:"A cookbook",doi:"https://doi.org/10.1234/other"},
      {title:"Photosynthesis",doi:"https://example.org/"}
    ]});
  });
  const result=await research(topic,"en",signal,{question});
  assert.equal(result.papers.length,1);
  assert.equal(result.papers[0].provider,"OpenAlex");
  assert.ok(result.failed.includes("Crossref"));
  assert.match(briefSummary(result,"en"),/titles alone/);
});

test("USGS events use a fixed feed, exclude old reports and never substitute a global reading for a local question",async t=>{
  for (const [locale,q] of [["tr","Son depremler"],["en","Latest earthquakes worldwide"],["de","Aktuelle Erdbeben"],["zh","全球最新地震"]])
    assert.equal(currentQuery(q,locale)?.kind,"quakes");
  assert.equal(currentQuery("İzmir'de son depremler","tr"),undefined);
  const q=currentQuery("Son depremler","tr");
  let generated=Date.now();
  t.mock.method(globalThis,"fetch",async url=>{
    assert.equal(url,"https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson");
    return Response.json({metadata:{count:1,generated},features:[{id:"us123456",properties:{type:"earthquake",place:"Test region",mag:5.1,time:generated-40000}}]});
  });
  assert.match((await currentAnswer(q,"Son depremler","tr",signal)).reading.answer,/Test region/);
  generated-=7200000;
  assert.deepEqual((await currentAnswer(q,"Son depremler","tr",signal)).failed,["USGS"]);
});

test("preference and name questions never treat an instruction as a name",()=>{
  const history=[turn("En sevdiğim renk mavi"),turn("Adım adım açıkla"),turn("Favori rengim mor")];
  assert.match(recallAnswer("En sevdiğim renk neydi?","tr",history),/mor/);
  assert.equal(recallAnswer("Adım adım açıkla","tr",history),undefined);
  assert.equal(decideSearch("Bu konuyu biraz daha açabilir misin?",true),undefined);
  assert.equal(decideSearch("Fotosentez hakkında bilimsel makaleler",true)?.topic,"Fotosentez");
  assert.equal(decideSearch("Fotosentez hakkında bilimsel makaleler",false),undefined);
  assert.equal(decideSearch("Hastalığım hakkında bilimsel makaleler",true),undefined);
});

test("short-lived follow-ups reuse only public references for the same subject",async t=>{
  const previous={topic:"Ada Lovelace",checkedAt:Date.now(),articles:[{provider:"Wikipedia",title:"Ada Lovelace"}],failed:[],papers:[],providers:["Wikidata","Wikipedia"]};
  const hosts=new Set();
  t.mock.method(globalThis,"fetch",async url=>{
    const u=new URL(url);
    hosts.add(u.hostname);
    if(u.searchParams.get("action")==="wbsearchentities") return Response.json({search:[{label:"Ada Lovelace",id:"Q7259"}]});
    return Response.json({claims:{P570:[{mainsnak:{datavalue:{value:{time:"+1852-11-27T00:00:00Z",precision:11}}}}]}});
  });
  const result=await research("Ada Lovelace","tr",signal,{question:"Hangi yıl öldü?",previous});
  assert.match(briefSummary(result,"tr"),/1852/);
  assert.equal(result.articles[1].provider,"Wikipedia");
  assert.deepEqual([...hosts],["www.wikidata.org"]);
  await research("Başka konu","tr",signal,{question:"Hangi yıl öldü?",previous});
  assert.ok(hosts.has("tr.wikipedia.org"));
});

test("original teaching notes require an exact match, separate from provider excerpts",async t=>{
  t.mock.method(globalThis,"fetch",async url=>{
    if(!url.includes("wikipedia.org")) return new Response("",{status:503});
    return Response.json({batchcomplete:true,query:{pages:[{pageid:8,title:"Ay tutulması",extract:"Ay, Dünya’nın gölgesine girer."}]}});
  });
  const options={question:"Ay tutulması nasıl oluşur?"};
  const result=await research("Ay tutulması","tr",signal,options);
  assert.match(result.background,/yörüngesi/);
  assert.equal((await research("Güneş tutulması","tr",signal,options)).background,undefined);
});

test("stalled software WebGPU reports a timeout and has a usable local creative answer",()=>{
  assert.match(explainLocalAIError(new Error("inference-stalled"),"tr").title,/zaman aşımı/);
  const q="Bir kitap kulübü için iki kelimelik özgün bir isim öner.";
  const draft=createFastConversationResponse("tr",q);
  assert.equal(draft,"Sayfa Komşuları");
  assert.equal(createFastConversationResponse("tr","Başka?",[turn(q,draft)]),"Satır Molası");
  assert.equal(createFastConversationResponse("en","Suggest a name for a music club"),"Melody Courtyard");
  assert.equal(createFastConversationResponse("de","Gib mir einen Namen für einen Wanderverein"),"Frühe Schritte");
  assert.equal(createFastConversationResponse("zh","为科学俱乐部取名"),"好奇站台");
});

test("time-of-day greetings stay local without swallowing requests containing a greeting",()=>{
  for (const [locale,morning,evening] of [
    ["tr","Günaydın","İyi akşamlar"], ["en","Good morning","Good evening"],
    ["de","Guten Morgen","Guten Abend"], ["zh","早上好","晚上好"]
  ]) {
    for (const greeting of [morning,evening]) {
      assert.ok(dialogueAnswer(greeting+"!",locale,[])?.answer.startsWith(greeting));
      assert.equal(dialogueAnswer(greeting+", 3 × 7?",locale,[]),undefined);
    }
  }
});

test("noisy questions keep the subject through spelling and search routing",()=>{
  for(const [lang,raw,subject] of [
    ["tr","nasl olusr gökkuşağı?","gökkuşağı"],["tr","nedr fotsntez?","fotosentez"],
    ["tr","fotosenteznedir","fotosentez"],["tr","yapay zeka çalışır nasıl?","yapay zeka"],
    ["en","whta is atmsphre?","atmosphere"],["en","ecosystm what is?","ecosystem"],
    ["de","wie ensteht ein Regnbogen?","Regenbogen"],["de","Fotosythese was ist?","Fotosynthese"],
    ["zh","为什莫会有彩虹？","彩虹"]
  ]){
    const q=understandQuestion(raw,lang);
    assert.equal(decideSearch(q,true)?.topic,subject,raw);
    assert.equal(decideSearch(raw,false),undefined);
  }
  const command=decideSearch("Araştır: fotsntez nedir?",false);
  assert.equal(command.kind,"explicit");
  assert.equal(explicitSubject(command.topic,"tr"),"fotosentez");
  assert.equal(decideSearch("Araştr fotsntez",false),undefined);
  assert.equal(decideSearch("Araştır: parolam fotsntez",false)?.kind,"private");
  for(const value of ["x=Fotsntez","fotsntez@example.org","'fotsntez'","fotsntez42","Fotsntez metni düzelt","Fotsntez değil","sifre: fotsntez"])
    assert.equal(understandQuestion(value,"tr"),value);
  assert.equal(articleQuery("Does the dolphin recognise its own voice"),"dolphin recognise voice");
  assert.equal(articleQuery("My Own Private Idaho"),"My Own Private Idaho");
});

test("a matching article passage can support a short title but a different subject cannot",async t=>{
  const topic="Does a dolphin recognise its own voice";
  let searched="";
  t.mock.method(globalThis,"fetch",async url=>{
    const q=new URL(url).searchParams;
    if(q.has("gsrsearch")){
      searched=q.get("gsrsearch");
      return Response.json({batchcomplete:true,query:{pages:[
        {index:1,pageid:1,title:"Dolphin",extract:"A dolphin can recognise its own voice."},
        {index:2,pageid:2,title:"Parrot",extract:"A parrot may recognise its own voice like a dolphin."}
      ]}});
    }
    return Response.json({message:{items:[]},search:[],docs:[]});
  });
  const result=await research(topic,"en",new AbortController().signal,{question:topic});
  assert.equal(searched,"dolphin recognise voice");
  assert.deepEqual(result.articles.map(r=>r.title),["Dolphin"]);
});

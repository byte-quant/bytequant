import test from "node:test";
import assert from "node:assert/strict";
import {readPassage} from "../app/lib/agent-retrieval.ts";
import {sourceQuestion,copySource} from "../app/lib/agent-source-context.ts";
import {reviewAnalysis,researchPrompt,selectPassage} from "../app/lib/agent-research.ts";
import {preferCandidate} from "../app/lib/agent-candidate.ts";
import {exactWords,respectsRequest} from "../app/lib/agent-answer-shape.ts";
import {readLocalAIConversationHistory,selectLocalAIConversationContext} from "../app/lib/local-ai.ts";
import {localMessages} from "../app/lib/agent-threads.ts";

const read=(query,locale,last)=>readPassage(query,locale,last?.reading);
const passages=[
  ["tr","Metne göre 2024 bütçesi nedir? 2024 bütçesi 35 TL. 2025 bütçesi 80 TL. 2025 hedefi 100 ev.","Peki 2025?","Peki hedefi ne?","Metne göre 2026 bütçesi nedir?"],
  ["en","According to the text, what was the 2024 budget? The 2024 budget was 35 pounds. The 2025 budget was 80 pounds. The 2025 target is 100 homes.","What about 2025?","And the target?","According to the text, what was the 2026 budget?"],
  ["de","Laut dem Text, wie hoch ist das Budget 2024? Budget 2024 beträgt 35 Euro. Budget 2025 beträgt 80 Euro. Das Ziel 2025 sind 100 Häuser.","Und 2025?","Und das Ziel?","Laut dem Text, wie hoch ist das Budget 2026?"],
  ["zh","根据原文，2024年预算是多少？2024年预算为35元。2025年预算为80元。2025年目标为100套房。","那2025年呢？","那目标呢？","根据原文，2026年预算是多少？"]
];
for(const [lang,input,second,third,unknown] of passages){
  test("multi-turn retrieval retains the field, then the year, with original references · "+lang,()=>{
    const a=read(input,lang);
    const b=read(second,lang,a);
    const c=read(third,lang,b);
    for(const [r,n,v] of [[a,1,35],[b,2,80],[c,3,100]]){
      assert.ok(r?.answer.includes("["+n+"]")&&r.answer.includes(String(v)),JSON.stringify(r));
    }
    assert.equal(b.follow,true);
    const ordinal={tr:"İlk cümleyi göster",en:"What does the first sentence say?",de:"Zeig den ersten Satz",zh:"第一句"}[lang];
    assert.match(read(ordinal,lang,c)?.answer??"",/\[1\].*35/u);
    assert.match(read("[1]",lang,c).answer,/\[1\].*35/u);
    assert.doesNotMatch(read(unknown,lang,b).answer,/35|80|100/u);
    assert.doesNotMatch(read("[99]",lang,b).answer,/35|80|100/u);
    assert.equal(read(second,lang),undefined);
    assert.equal(read("2+2",lang,b),undefined);
  });
}

test("passage scope is local, bounded, handles late sentences and ignores year-only matches",()=>{
  const body="Spor salonu bugün kapalı. ".repeat(135)+"Yıldız sergisi giriş katta. Kayıtlar salı günü başlar.";
  const a=read("Metne göre yıldız sergisi nerede? "+body,"tr");
  assert.match(a.answer,/\[136\] Yıldız sergisi/);
  assert.match(read("Sonraki cümle","tr",a).answer,/\[137\] Kayıtlar/);
  assert.equal(read("What about 2025?","en",a),undefined);
  assert.equal(read("Peki hava durumu?","tr",a),undefined);
  assert.equal(read("Private @example.org","tr",a),undefined);
  assert.equal(read("Metne göre bu kaç? "+"a".repeat(20001),"tr"),undefined);
  assert.doesNotMatch(read("Metne göre 2025 bütçesi nedir? 2025 turnuvası iptal edildi.","tr").answer,/turnuvası/);
});

const results={topic:"Transit",articles:[
  {title:"Metro",provider:"Wikidata",href:"https://www.wikidata.org/wiki/Q1",excerpt:"Metro carries 42 passengers."},
  {title:"Rail",provider:"Wikipedia",href:"https://en.wikipedia.org/?curid=3",history:"https://en.wikipedia.org/w/index.php?curid=3&action=history",excerpt:"Rail services transported 65 passengers during the strike."}
],papers:[{title:"Passenger survey",year:2025,provider:"Crossref",href:"https://doi.org/10.1111/test"}],failed:[]};

test("source references resolve without a fetch, retain attribution and separate publication metadata",t=>{
  t.mock.method(globalThis,"fetch",()=>assert.fail("no network during source recall"));
  for(const [lang,q] of [["tr","İkinci kaynağı göster"],["en","What does the second source say?"],["de","Was sagt die zweite Quelle?"],["zh","第二个来源说了什么？"]]){
    const rec=sourceQuestion(q,results,lang);
    assert.match(rec.answer,/^\[2\] Rail/);
    assert.match(copySource(rec),/CC BY-SA 4\.0 .*action=history/);
    const ref=sourceQuestion("[3]",results,lang);
    assert.match(ref.answer,/2025/);
    assert.ok(!ref.history && ref.answer.split("\n").length===3);
  }
  assert.equal(sourceQuestion("[5]",results,"tr").href,undefined);
  assert.equal(sourceQuestion("2. kaynak ne diyor?",results,"tr").href,results.articles[1].href);
  assert.equal(sourceQuestion("Kaynak 1 bana rapor gönder",results,"tr"),undefined);
  assert.equal(sourceQuestion("[1]",undefined,"tr"),undefined);
  assert.equal(sourceQuestion("[1]",{...results,reading:{kind:"weather"}},"tr"),undefined);
});

test("each generated claim must be supported by its own source and not a paper title",()=>{
  const good="Metro carried 42 passengers [1]. Rail had 65 passengers [2].";
  assert.equal(reviewAnalysis(good,results),good);
  for(const bad of ["Metro had 65 passengers [1]. Rail had 42 passengers [2].",
    "Metro carried 42% [1].","Metro carried 42 passengers [1]. An extra claim.",
    "Metro carried 42 passengers [1]. Intelligence doubled [2].",
    "Transit has increased in 2025 [3].","Metro carried 42 people [2].","Rail had 65 people [0]."])
    assert.equal(reviewAnalysis(bad,results),"",bad);
});

test("retrieval reranks supporting records without changing IDs and favours the requested year",()=>{
  const messages=researchPrompt(results,"en","What happened to rail services during the strike?",true);
  const request=JSON.parse(messages[1].content);
  assert.match(request.sources[0],/^\[2\]/);
  assert.match(request.sources[1],/^\[1\]/);
  assert.doesNotMatch(messages[1].content,/Passenger survey/);
  assert.match(selectPassage("The 2022 election was the first. The 2025 election saw greater turnout.","How did turnout change in 2025?","en"),/^The 2025/);
});

test("reading turns never enter archive, restored sessions or unrelated prompts",()=>{
  const base={locale:"en",mode:"fast",intent:"conversation",time:1,tools:[],goal:"Secret question",answer:"Private material"};
  for(const flag of [{citation:{href:"javascript:void(0)"}},{passage:true}]){
    const turn={...base,...flag};
    assert.deepEqual(readLocalAIConversationHistory(JSON.stringify([turn]),"en"),[]);
    assert.deepEqual(localMessages([{...turn,transient:true}]),[]);
    assert.deepEqual(selectLocalAIConversationContext([turn],"en","Tell me about that","conversation"),[]);
  }
});

test("long context retains a relevant sentence that would be truncated by the lite prompt",()=>{
  const turn={locale:"en",mode:"fast",intent:"conversation",time:1,tools:[],goal:"Draw up a timetable",answer:"Practice in the morning. ".repeat(85)+"The evening rehearsal starts at eight."};
  const context=selectLocalAIConversationContext([turn],"en","In the previous plan, when is evening rehearsal?","conversation");
  assert.match(context.at(-1)?.content??"",/evening rehearsal starts at eight/);
});

test("weak generation cannot replace a strong draft, even on a healthy CPU",()=>{
  assert.equal(preferCandidate("Radyoda yeni başlayacak bir çocuk programına isim öner.","tr","Kilacı","Minik Kulaklar Yayında"),false);
  assert.equal(preferCandidate("Ekibimi yeni proje için heyecanlandıracak kısa bir not yaz.","tr","Harika bir proje!","Önce birer fikir getirip en umut verici olanı birlikte deneyelim!"),false);
  assert.equal(preferCandidate("Bir orman için kısa bir başlık öner.","tr","Dalgaların sesi","Orman gezisi"),false);
  assert.equal(preferCandidate("Bir orman için kısa bir başlık öner.","tr","Ormanın sakladığı izler","Orman gezisi"),true);
});

test("exact word counts transfer across subjects and languages without constraining ordinary questions",()=>{
  for(const [q,a] of [["Bir tren garını üç kelimeyle betimle.","Peron, veda, umut."],["Describe a sea in three words","Blue, vast, still."],["Beschreibe Schnee mit drei Wörtern","Kalt, weiß, leise."],["请用三个词描述森林","绿色 安静 美丽"]]){
    assert.equal(exactWords(q),3);
    assert.ok(respectsRequest(q,a),q);
    assert.ok(!respectsRequest(q,a+" extra"));
  }
  assert.equal(exactWords("How many words are in three books?"),undefined);
  assert.equal(exactWords("Describe in at most three words"),undefined);
});

test("an unfinished preface never displaces a usable draft",()=>{
  for(const [lang,prompt,reply,draft] of [
    ["tr","Bir bisiklet turu hakkında bir başlık öner.","İşte bisiklet turu için öneriler:","Bisiklet turu — kıyı boyunca"],
    ["en","Write a title about cycling.","Here are some cycling titles:","Cycling by the river"],
    ["de","Schreibe einen Titel über Radfahren.","Hier sind einige Titel:","Radfahren am See"],
    ["zh","给秋天写一个标题","以下是关于秋天的标题：","秋天的细节"]
  ])assert.equal(preferCandidate(prompt,lang,reply,draft),false);
});

test("short creative fallback preserves an explicit subject in four languages",async()=>{
  const {conversationMove}=await import("../app/lib/agent-open-talk.ts");
  const {miniature}=await import("../app/lib/agent-miniature.ts");
  for(const [lang,input,anchor] of [
    ["tr","Kayıp bir anahtar hakkında tek cümlelik bir masal yaz.","anahtar"],
    ["en","Tell me a one-sentence story about a blue bicycle.","bicycle"],
    ["de","Erzähle eine Geschichte über den kleinen Frosch in einem Satz.","Frosch"],
    ["zh","用一句话写一个关于白兔的故事","白兔"],
    ["tr","Bir yıldız konuşsa gezgine tek cümlede ne derdi?","gezgine"],
    ["tr","Bir kartalın ağzından tek cümlelik bir uyarı yaz.","kartalın"]
  ]){
    const first=conversationMove(input,lang);
    assert.ok(first?.draft && first.answer.includes(anchor),input);
    assert.ok(respectsRequest(input,first.answer));
    assert.equal(preferCandidate(input,lang,"Bu bir deneme cümlesi.",first.answer),false);
  }
  for(const q of ["Bir sahili iki kelimeyle betimle.","Yağmuru dört kelimeyle betimle.","Bir ormanı beş kelimeyle betimle."]){
    const first=conversationMove(q,"tr");
    assert.ok(first?.draft && respectsRequest(q,first.answer));
  }
  for(const [lang,q] of [["tr","Metni çevir"],["en","Tell me a one-sentence story about this."],["tr","Bir tren garının yerini söyle."],["tr","Bir şehri üç kelimeyle betimleme."],["tr","Başkası hakkında iki cümlelik bir masal yaz."]])
    assert.equal(miniature(q,lang),undefined);
});

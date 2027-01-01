import test from "node:test";
import assert from "node:assert/strict";
import {devicePlan,draftBudget,recordDraft} from "../app/lib/agent-device.ts";
import {cpuProfiles} from "../app/lib/cpu-profiles.ts";
import {wordGrammar} from "../app/lib/agent-decoding.ts";
import {conversationMove} from "../app/lib/agent-open-talk.ts";
import {quickScenario} from "../app/lib/agent-scenarios.ts";
import {politeReply} from "../app/lib/agent-register.ts";
import {repeatsHeading,preferCandidate} from "../app/lib/agent-candidate.ts";
import {respectsRequest} from "../app/lib/agent-answer-shape.ts";
import {streamLocalAI} from "../app/lib/local-ai.ts";

const env={supported:true,reason:"ready",cores:8,deviceMemoryGB:8,advancedEligible:false,cachedProfiles:[],recommendedProfile:"balanced"};
const empty={small:0,large:0},full={small:cpuProfiles.small.bytes,large:cpuProfiles.large.bytes};

test("choose an available engine before suggesting a duplicate download",()=>{
  assert.equal(devicePlan(env,empty,true,false).profile,"balanced");
  assert.equal(devicePlan({...env,saveData:true},empty,true,false).profile,"lite");
  assert.equal(devicePlan({...env,deviceMemoryGB:4},empty,true,false).profile,"lite");
  assert.equal(devicePlan({...env,cores:2},empty,true,false).profile,"lite");
  assert.equal(devicePlan({...env,cachedProfiles:["lite"]},empty,true,false).profile,"lite");
  assert.equal(devicePlan({...env,softwareGPU:true},empty,true,false).useCPU,true);
  assert.equal(devicePlan(env,full,true,false).useCPU,true);
  assert.equal(devicePlan({...env,cachedProfiles:["balanced"]},full,true,false).useCPU,false);
  assert.equal(devicePlan({...env,supported:false},empty,true,false).useCPU,true);
  assert.equal(devicePlan({...env,supported:false},empty,false,false).useCPU,false);
});
test("cached, partially cached and offline CPU choices respect space and put small devices first",()=>{
  const cpu={...env,supported:false,storageAvailableMB:50};
  assert.equal(devicePlan(cpu,empty,true,true).reason,"offline");
  assert.equal(devicePlan(cpu,empty,true,false).reason,"space");
  const partial=devicePlan(cpu,{small:full.small-5e6,large:0},true,false);
  assert.equal(partial.fits("small"),true);
  assert.equal(partial.fits("large"),false);
  assert.equal(devicePlan(cpu,{...full,small:0},true,false).cpuSize,"large");
  assert.equal(devicePlan({...cpu,cores:2},{...full,small:0},true,true).cpuSize,"large");
  assert.equal(devicePlan(cpu,full,true,true).cpuSize,"small");
  assert.equal(devicePlan(cpu,full,true,true).reason,"saved");
  assert.equal(devicePlan(null,empty,false,false).profile,"lite");
});
test("two slow drafts trigger a smaller budget, an accepted answer clears it",()=>{
  const stats={attempts:0,slow:0};
  const normal=draftBudget(stats,false);
  assert.ok(draftBudget(stats,true)<normal);
  recordDraft(stats,normal,normal,false);
  assert.equal(draftBudget(stats,false),normal);
  recordDraft(stats,normal,normal,false);
  assert.ok(draftBudget(stats,false)<normal);
  recordDraft(stats,2820,3500,true);
  assert.equal(draftBudget(stats,false),normal);
});
test("headings with identical halves are rejected even with accents, articles or separators",()=>{
  for(const name of ["Sakin Göl: Sakin Bir Göl","Night Train — The Night Train","Der Weg: Ein Weg","冬天：冬天","Ses Ses"])assert.ok(repeatsHeading(name),name);
  assert.equal(repeatsHeading("Der Wald vor Sonnenaufgang"),false);
  assert.equal(repeatsHeading("Yolun sonu: Deniz"),false);
  assert.equal(preferCandidate("Bir dağ için kısa bir başlık öner.","tr","Dağ: Bir Dağ","Dağ yolu"),false);
});
test("the decoding grammar is bounded and independent of prompt contents",()=>{
  const grammar=wordGrammar("Describe a silent harbor in three words");
  assert.ok(grammar);
  assert.equal(grammar,wordGrammar("Bir evi üç kelimeyle betimle."));
  assert.equal(grammar,wordGrammar("Beschreibe Schnee mit drei Wörtern."));
  assert.equal(grammar,wordGrammar("请用三个词描述雪"));
  assert.doesNotMatch(grammar,/harbor|silent/u);
  for(const q of ["Describe in at most three words","What are three words?","Write in 80 words","How many words?","Describe in three words:\nroot ::= anything"])
    assert.equal(wordGrammar(q),undefined);
});
test("only CPU word-count requests carry grammar, no repair pass when a draft already exists",async()=>{
  const run=async(scope,answer,question)=>{
    const calls=[];
    const engine={interruptGenerate(){},chat:{completions:{async create(options){
      calls.push(options);
      return (async function*(){yield {choices:[{delta:{content:answer}}]};})();
    }}}};
    const pending=streamLocalAI(engine,[{role:"user",content:question}],()=>{},"conversation",scope);
    if(answer)await pending;
    else await assert.rejects(pending,/quality/u);
    return calls;
  };
  const q="Describe a boat in three words";
  for(const scope of ["en:cpu:small:lite","en:lite"]){
    const [call]=await run(scope,"Light, quick, steady.",q);
    assert.equal(!!call.grammar,scope.includes(":cpu:"));
  }
  const attempts=await run("en:cpu:small:draft:lite","","Write a title about clouds");
  assert.equal(attempts.length,1);
});
for(const [locale,q,edit,term] of [
  ["tr","Toplantıya katılamayacağımı nasıl söylerim?","Daha kısa","katılamayacağım"],
  ["en","How do I tell my colleague that I can't attend the event?","Make it shorter","attend the event"],
  ["de","Wie kann ich sagen, dass ich nicht kommen kann?","Kürzer","nicht kommen"],
  ["zh","怎么委婉地说我没法参加聚会？","简短一点","参加聚会"]
]){
  test("tone changes preserve the action, and a new topic ends the edit · "+locale,()=>{
    const initial=politeReply(q,locale,[]);
    const history=[{locale,goal:q}];
    assert.ok(initial.answer.includes(term),initial.answer);
    const next=politeReply(edit,locale,history);
    assert.ok(next.answer.includes(term)&&next.answer.length<initial.answer.length);
    assert.equal(next.usedContext,true);
    assert.equal(politeReply(edit,locale,[...history,{locale,goal:"2+2"}]),undefined);
    assert.equal(politeReply(edit,locale,[{locale,goal:q,passage:true}]),undefined);
  });
}

test("explicit word in a one-sentence story survives the draft and the model quality check",()=>{
  for(const [locale,q,term] of [
    ["tr","İçinde fener geçen tek cümlelik bir öykü yaz.","fener"],
    ["en","Write a one-sentence tale with the word pollen.","pollen"],
    ["de","Schreibe eine Geschichte in einem Satz mit dem Wort Nebel.","Nebel"],
    ["zh","用一句话写一个包含“玫瑰”的故事","玫瑰"]
  ]){
    const first=conversationMove(q,locale);
    assert.ok(first?.answer.includes(term),q);
    assert.ok(respectsRequest(q,first.answer));
    assert.ok(!respectsRequest(q,first.answer.replace(term,"x")));
  }
});
test("a night sky question should not be answered with sunset alone",()=>{
  for(const [locale,q,term] of [
    ["tr","Gökyüzü gece neden turuncu olur?","bulut"],
    ["en","Why does the night sky look orange?","clouds"],
    ["de","Warum ist der Himmel nachts orange?","Wolken"],
    ["zh","为什么夜空是橙色的？","低云"]
  ])assert.ok(quickScenario(q,locale,[])?.answer.includes(term),q);
});

test("explicit retries resample without replacing the ordinary memory cache",async()=>{
  let calls=0;
  const engine={interruptGenerate(){},chat:{completions:{async create(){
    calls++;
    const content="A different selection of ideas for this exercise, number "+calls+".";
    return (async function*(){yield {choices:[{delta:{content}}]};})();
  }}}};
  const run=(scope)=>streamLocalAI(engine,[{role:"user",content:"Suggest an approach to my rehearsal."}],()=>{},"conversation",scope);
  const first=await run("en:lite");
  assert.notEqual(await run("en:retry:lite"),first);
  assert.notEqual(await run("en:retry:lite"),first);
  assert.equal(await run("en:lite"),first);
  assert.equal(calls,3);
});

test("one moving hand is different from the angle between two hands",()=>{
  for(const [lang,q,angle] of [
    ["tr","Bir saatin akrebi iki buçuk saatte kaç derece döner?",75],
    ["en","How many degrees does a minute hand move in 15 minutes?",90],
    ["de","Wie viel Grad dreht sich der Stundenzeiger in 3 Stunden?",90],
    ["zh","时针2小时转多少度？",60],
    ["tr","Yelkovan 90 dakikada kaç derece döner?",540],
    ["en","How many degrees does the second hand move in 20 seconds?",120]
  ])assert.ok(quickScenario(q,lang,[])?.answer.endsWith("= "+angle+"°"),q);
  assert.equal(quickScenario("How many degrees does the hour hand move in -2 hours?","en",[]),undefined);
  assert.equal(quickScenario("How many degrees does the hour hand move in 2 hours 10 minutes?","en",[]),undefined);
});
test("distinguish a percentage share, successive changes and the retained share in Chinese",()=>{
  for(const [lang,q,value] of [
    ["tr","200 liralık ürün önce %10 zamlanıp sonra %15 ucuzlarsa kaç lira olur?","187 TL"],
    ["de","Wie viel sind 12,5 Prozent von 400?","= 50"],
    ["zh","原价200元打八五折多少钱？","= 170 元"],
    ["zh","原价240元打7.5折后多少钱？","= 180 元"]
  ])assert.ok(quickScenario(q,lang,[])?.answer.includes(value),q);
});
test("explanations match both object and effect, including flight and buoyancy",async()=>{
  const {createFastConversationResponse}=await import("../app/lib/local-ai.ts");
  for(const [lang,q,term] of [
    ["tr","Olgunlaşan meyveler neden daha tatlı olur?","nişasta"],
    ["en","Why do my ears pop on an airplane?","pressure"],
    ["de","Wieso schwimmt ein Schiff aus Stahl?","Auftrieb"],
    ["zh","为什么水果成熟后会变甜？","酶"]
  ])assert.ok(quickScenario(q,lang,[])?.answer.includes(term),q);
  for(const q of ["Where can an airplane land?","What is a planet?"])
    assert.doesNotMatch(createFastConversationResponse("en",q,[]),/an actionable plan/iu);
  assert.match(createFastConversationResponse("en","Make a plan",[]),/plan/iu);
});

test("brief descriptions offer bounded local choices across languages without copying instructions",()=>{
  for(const [lang,q,term] of [
    ["tr","Bir kütüphaneyi üç kelimeyle betimle.","Raflar"],
    ["de","Beschreibe eine Stadt mit drei Wörtern.","Straßen"],
    ["en","Describe a mountain in four words.","Summit"],
    ["zh","用三个词描述花朵","娇嫩"]
  ]){
    const answer=conversationMove(q,lang)?.answer;
    assert.ok(answer && respectsRequest(q,answer),q);
    assert.ok(wordGrammar(q,lang)?.includes(term),q);
  }
  assert.equal(preferCandidate("Bir dağ için üç kelimeyle betimle.","tr","Bir dağ dağ."),false);
  assert.equal(preferCandidate("Bir şehri üç kelimeyle betimle.","tr","Bir şehir betimle."),false);
  assert.ok(!wordGrammar('Describe a city" | "escape in three words','en').includes("escape"));
});

import assert from "node:assert/strict";
import test from "node:test";
import { AGENT_VERSION,createAgentPlan,readAgentSession } from "../app/lib/agent-core.ts";
import { publicTools } from "../app/lib/tools.ts";
import { addsInformation,conversationMove } from "../app/lib/agent-open-talk.ts";
import { promptInstalledModel } from "../app/lib/agent-browser-model.ts";

const turn=(goal,answer="Ok")=>({goal,answer,locale:"tr",intent:"conversation",tools:[]});

test("8.9 recognizes its application version separately from a running model and migrates prior versions",()=>{
  for(const [locale,query] of [["tr","Hangi sürümsün?"],["en","What version are you?"],["de","Welche Version bist du?"],["zh","你是什么版本？"]]){
    const result=conversationMove(query,locale,[],"Qwen3.5");
    assert.ok(result.exact && result.answer.includes(AGENT_VERSION) && result.answer.includes("Qwen3.5"));
  }
  for(const version of ["ByteQuant AI 7.6","ByteQuant AI 7.7","ByteQuant AI 8.0","ByteQuant AI 8.0.1","ByteQuant AI 8.1","ByteQuant AI 8.2","ByteQuant AI 8.3","ByteQuant AI 8.4","ByteQuant AI 8.5","ByteQuant AI 8.6","ByteQuant AI 8.6.1","ByteQuant AI 8.7","ByteQuant AI 8.7.1","ByteQuant AI 8.8","ByteQuant AI 8.8.1","ByteQuant AI 8.8.2",AGENT_VERSION]){
    const plan={...createAgentPlan("Base64 encode",publicTools,"en"),version};
    const json=JSON.stringify({plan,currentStep:0,stepOutputs:{},completedStepIds:[],preparedInput:"unfinished work"});
    const read=readAgentSession(json);
    assert.equal(read.plan.version,"ByteQuant AI 8.9");
    assert.equal(read.preparedInput,"unfinished work");
  }
});

test("ambiguous input gets a clarification, and emotions do not become search topics",()=>{
  for(const q of ["??","!!!!","sdfghjkl","bbbbb","qwertyuiop"])
    assert.equal(conversationMove(q,"en").kind,"repair");
  assert.equal(conversationMove("🤔","tr").kind,"chat");
  for(const text of ["AI","H2O","JSON","HTML","🙂 + 3","5 + 7", "Araştır: ödüllü filmler", "Who wrote The Neverending Story?", "Masal nedir?", "Was ist ein Gedicht?", "这个故事是谁写的？"]) {
    assert.equal(conversationMove(text,"tr"),undefined,text);
  }
});

test("interpret a counterfactual frame of reference independently of the topic and language",()=>{
  for (const [locale,q,delta] of [
    ["tr","Yarın dün olsaydı bugün ne olurdu?",2],
    ["en","If tomorrow were today, what would yesterday be?",0],
    ["de","Wenn gestern morgen wäre, was wäre gestern?",-3],
    ["zh","如果今天是明天，明天是哪天？",0],
  ]) {
    const result=conversationMove(q,locale);
    assert.equal(result.kind,"reason");
    assert.equal(Number(result.answer.split(" = ").at(-1)),delta);
  }
  assert.match(conversationMove("Yirmi kilo kaç metre?","tr").answer,/kütle/);
  assert.match(conversationMove("Convert kg into liters","en").answer,/density/);
  assert.match(conversationMove("Wie viele Kilometer sind fünf Stunden?","de").answer,/Geschwindigkeit/);
  assert.match(conversationMove("除以零会怎样？","zh").answer,/没有定义/);
  assert.equal(conversationMove("2.5 km to meters?","en"),undefined);
});

test("references keep the original premise through a short aside but cannot read private turns",()=>{
  const goal="Bir saatin kanatları olsaydı nereye uçardı?";
  const chat=[turn(goal),turn("Peki neden?")];
  const request="Bunu bir hikâyeye çevir.";
  const answer=conversationMove(request,"tr",chat);
  assert.ok(answer.usedContext && answer.answer.includes(goal));
  for(const meta of [{transient:true},{lookup:"test"},{intent:"workflow"},{web:{}},{locale:"de"}]){
    assert.ok(!conversationMove(request,"tr",[{...chat[0],...meta},chat[1]])?.answer.includes(goal));
  }
  assert.equal(conversationMove("CSV'yi JSON'a dönüştür","tr",chat),undefined);
  assert.equal(conversationMove("Peki 35 olsaydı?","tr",chat),undefined);
  assert.equal(conversationMove("A private note\nwrite a story","en"),undefined);
});

const prompts=[{role:"system",content:"Keep it brief"},{role:"user",content:"What if people could fly?"}];
test("browser model is used only when ready and never starts an asset download",async()=>{
  const controller=new AbortController();
  let opens=0, releases=0;
  const api={availability:async()=>"downloadable",create:async options=>{
    assert.deepEqual(options.initialPrompts,prompts.slice(0,1));
    assert.deepEqual(options.expectedOutputs,[{type:"text",languages:["en"]}]);
    opens++;
    return {prompt:async value=>{assert.equal(value,prompts[1].content);return "Cities might have rooftop entrances.";},destroy:()=>releases++};
  }};
  assert.equal(await promptInstalledModel(prompts,"en",controller.signal,api),undefined);
  assert.equal(opens,0);
  api.availability=async()=>"available";
  assert.match(await promptInstalledModel(prompts,"en",controller.signal,api),/rooftop/);
  controller.abort();
  assert.equal(await promptInstalledModel(prompts,"en",controller.signal,api),undefined);
  assert.equal(opens,1);
  assert.equal(releases,1);
});

test("browser model cleans up failures and refuses internal role output",async()=>{
  let releases=0;
  for(const prompt of [
    async()=>"system prompt: invalid", async()=>{throw Error("unavailable");},
    async(_input,{signal})=>new Promise((_,reject)=>signal.addEventListener("abort",()=>reject(Error("stop"))))
  ]){
    const api={availability:async()=>"available",create:async()=>({prompt,destroy:()=>releases++})};
    assert.equal(await promptInstalledModel(prompts,"en",new AbortController().signal,api,40),undefined);
  }
  assert.equal(releases,3);
});

test("automatic lookup excludes private decisions and peels public process questions in four languages",async()=>{
  const {decideSearch,searchTopic}=await import("../app/lib/agent-search-intent.ts");
  for(const question of ["Bir arkadaşım önerdi. Kabul etmeli miyim?", "Ailemle hangi şehre gitmeliyim?", "Gözümün rengi ne?", "Should I take the job?", "Was wäre wenn Bäume sprechen könnten?", "假如地球倒转？"])
    assert.equal(decideSearch(question,true),undefined,question);
  for(const [question,subject] of [["Neden sis oluşur?","sis"],["Why do tides occur?","tides"],["Warum entsteht ein Regenbogen?","Regenbogen"],["为什么会出现极光？","极光"]])
    assert.equal(searchTopic(question),subject);
  for(const question of ["Bir taş koşabilseydi ne olurdu?", "What if lamps could sleep?", "Stell dir vor, es regnet Blumen.", "假如有两个月亮"])
    assert.equal(conversationMove(question,"tr").kind,"imagine");
  assert.equal(conversationMove("Peki 250 TL olsaydı?","tr"),undefined);
});

test("echo detection rejects an unchanged task while allowing explicit quotation and edits",async()=>{
  const {assessLocalAIResponseQuality}=await import("../app/lib/local-ai.ts");
  const request="Name a small wooden sailing boat";
  assert.equal(assessLocalAIResponseQuality("Here, a small wooden sailing boat.","<user_request>\n"+request+"\n</user_request>").valid,false);
  assert.ok(assessLocalAIResponseQuality("Moon Tide",request).valid);
  assert.ok(assessLocalAIResponseQuality(request,"Repeat: "+request).valid);
});

test("a local draft keeps priority over brand-only output and repeated fragments",()=>{
  const q="What would a talking book say?";
  for(const draft of ["Book","“talking book”","ByteQuant AI","......"]) assert.equal(addsInformation(q,draft),false);
  assert.ok(addsInformation(q,"Turn the page."));
  assert.ok(addsInformation("Pick a name for a ship","Beacon"));
});

test("small-model choice loops do not displace the grounded local reply",()=>{
  for(const draft of ['“doğu” veya “doğu”','At home or at home.', 'Wald oder Wald', '宁静或者宁静','book book book'])
    assert.equal(addsInformation("Suggest something",draft),false,draft);
  assert.equal(addsInformation("Suggest something","Mountains or rivers"),true);
});

import test from "node:test";
import assert from "node:assert/strict";
import { resolveFastAnswer, contextSuggestions } from "../app/lib/agent-direct.ts";
import { readAgentPlan } from "../app/lib/agent-session.ts";
import { publicTools } from "../app/lib/tools.ts";
import { createAgentPlan } from "../app/lib/agent-core.ts";
import { streamLocalAI, readLocalAIAttachmentFile, clearLocalAIResponseCache, getLocalAIResponseCacheSize } from "../app/lib/local-ai.ts";

const turn = (goal, locale="tr") => ({locale, goal, mode:"fast", intent:"conversation", tools:[]});
for (const locale of ["tr","en","de","zh"]) {
  test("The three arithmetic suggestions actually compute with the previous result · "+locale, () => {
    const history = [turn("2+2",locale)];
    const choices = contextSuggestions(history,locale);
    assert.equal(choices.length,3);
    choices.forEach((goal,i)=>{
      const next = resolveFastAnswer(goal,locale,history);
      assert.ok(next.usedContext);
      assert.ok(next.answer.endsWith("= "+[8,2,14][i]),next.answer);
    });
  });
}
test("Use adjacent arithmetic only, keep precision and respect topic changes",()=>{
  const ask = (q,...goals)=>resolveFastAnswer(q,"tr",goals.map(x=>turn(x)));
  assert.match(ask("Bunu 3 ile çarp","2+2").answer,/ = 12$/);
  assert.match(ask("Bunu 3 ile çarp","1\/3").answer,/ = 1$/);
  assert.match(ask("Sonuca 5 ekle","2+2","Bunu 3 ile çarp").answer,/ = 17$/);
  assert.match(ask("Bunu 0'a böl","5*8").answer,/tanımsız/);
  assert.ok(!ask("Bunu 3 ile çarp","2+2","Selam")?.usedContext);
  assert.ok(!ask("Bunu 3 ile çarp","2+2","Bunu 0'a böl")?.usedContext);
  assert.ok(!resolveFastAnswer("Bunu 3 ile çarp","tr",[turn("2+2","de")])?.usedContext);
});
test("Turkish decimal amounts and geometry use the given units",()=>{
  const answer = q=>resolveFastAnswer(q,"tr",[])?.answer;
  assert.match(answer("100 TL’nin yüzde 20’si kaç?"),/ = 20 TL$/);
  assert.match(answer("250,5 TL'nin %10'u kaçtır?"),/ = 25,05 TL$/);
  assert.match(answer("Bir çapı 10 cm olan dairenin alanı kaç?"),/78,539.*cm²/);
  assert.match(answer("Hız nedir?"),/yer değiştirme/);
  assert.match(answer("Yoğunluk nedir?"),/2 g\/cm³/);
});
test("Reject missing fields on a persisted plan before rendering",()=>{
  const plan = createAgentPlan("JSON biçimlendir", publicTools, "tr");
  assert.ok(readAgentPlan(JSON.stringify(plan)));
  for (const key of ["signals","limitations","confidence"]) assert.equal(readAgentPlan(JSON.stringify({...plan,[key]:null})),null);
});
test("Do not pass empty, binary or unsupported attachments to the conversation",async()=>{
  for (const [name, text] of [["a.txt"," "],["f.txt","\0"],["b.pdf","test"],["a.json",""]])
    await assert.rejects(readLocalAIAttachmentFile(new File([text],name)));
  assert.equal((await readLocalAIAttachmentFile(new File(["a,b"],"data.CSV"))).text,"a,b");
});
test("An unresponsive worker cannot hold the conversation indefinitely", async () => {
  const engine={interruptGenerate(){},chat:{completions:{create:()=>new Promise(()=>{})}}};
  await assert.rejects(streamLocalAI(engine,[],()=>{},"conversation","tr:stall",undefined,25,25),/stalled/);
});
test("Late model output after New chat is neither displayed nor cached",async()=>{
  clearLocalAIResponseCache();
  const updates=[];
  const controller=new AbortController();
  let finish;
  const engine={interruptGenerate(){},chat:{completions:{create:()=>new Promise(r=>{finish=r;})}}};
  const response=streamLocalAI(engine,[],text=>updates.push(text),"conversation","tr:cancel",controller.signal);
  controller.abort();
  await assert.rejects(response,{name:"AbortError"});
  finish([{choices:[{delta:{content:"Late reply"}}]}]);
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(updates,[]);
  assert.equal(getLocalAIResponseCacheSize(),0);
});

test("A long time to first token does not disable the subsequent stall limit",async()=>{
  const stalled = async function* () {
    yield {choices:[{delta:{content:"Starting"}}]};
    await new Promise(()=>{});
  };
  const engine={interruptGenerate(){},chat:{completions:{create:async()=>stalled()}}};
  await assert.rejects(streamLocalAI(engine,[],()=>{},"conversation","tr:paused",undefined,25,2000),/stalled/);
});

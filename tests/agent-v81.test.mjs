import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { cachedCpuBytes,cpuProfiles,bytesPerPart,cpuPartKey } from "../app/lib/cpu-profiles.ts";
import { cpuHashes } from "../app/lib/cpu-hashes.ts";
import { conversationMove } from "../app/lib/agent-open-talk.ts";
import { createFastConversationResponse,referencesLocalAIHistory,needsLookup } from "../app/lib/local-ai.ts";
import { selectPassage,directPassages,copyBrief,briefSummary } from "../app/lib/agent-research.ts";
import { decideSearch } from "../app/lib/agent-search-intent.ts";
import { everydayAnswer } from "../app/lib/agent-everyday.ts";

test("a new explanation in the same chat is neither a greeting nor a fictional continuation",()=>{
  const turns=[{locale:"tr",intent:"conversation",tools:[],goal:"Bir dağ konuşabilseydi ne söylerdi?",answer:"Buradan deniz görünüyor."}];
  const newGoal="Kum fırtınasını hiç görmemiş birine onu tek cümleyle anlat.";
  assert.equal(conversationMove(newGoal,"tr",turns),undefined);
  assert.equal(referencesLocalAIHistory(newGoal),false);
  assert.equal(referencesLocalAIHistory("14 litreyi eşit paylaştıralım."),false);
  assert.equal(referencesLocalAIHistory("Explain it again"),true);
  const answer=createFastConversationResponse("tr",newGoal,turns);
  assert.ok(needsLookup("tr",newGoal,answer));
  assert.doesNotMatch(answer,/Merhaba|deniz|Kurgu/);
  assert.equal(conversationMove("Bir fikri şişeye koysak ne olurdu?","tr",turns).kind,"imagine");
});

test("a short public explanation shares only its topic and still applies privacy filters",()=>{
  for(const [goal,topic] of [
    ["Kum fırtınasını hiç görmemiş birine onu tek cümleyle anlat.","Kum fırtınası"],
    ["Kutup ışıkları konusunu araştır","Kutup ışıkları"],
    ["Describe volcanoes in two sentences","volcanoes"],
    ["Erkläre Gravitation in einem Satz","Gravitation"],
    ["用一句话解释光合作用","光合作用"]
  ]) assert.equal(decideSearch(goal,true)?.topic,topic,goal);
  for(const text of ["Explain my password in one sentence","Explain that in one sentence","Bunu tek cümleyle anlat","Dosyamı tek cümleyle anlat","Explain a@b.org in two sentences"])
    assert.notEqual(decideSearch(text,true)?.kind,"unknown",text);
  assert.equal(decideSearch("Explain volcanoes in one sentence",true,true),undefined);
});

test("equal portions preserve the unit and do not guess when there are extra quantities",()=>{
  for(const [locale,question,out] of [
    ["tr","14,5 litreyi 5 eşit şişeye doldurursam her birine kaç litre düşer?","2,9 litre"],
    ["en","Split 24 kg into 6 equal parts","4 kg"],
    ["de","Teile 15 kg in 3 gleiche Portionen","5 kg"],
    ["zh","12升平均分成4份","3 升"]
  ]) assert.ok(everydayAnswer(question,locale)?.includes(out),question);
  assert.equal(everydayAnswer("Split 3 kg and 4 kg into 2 equal parts","en"),undefined);
  assert.equal(everydayAnswer("Split 5 kg into 4 equal parts with 10% loss","en"),undefined);
});

test("source summaries choose a supporting sentence and never present a related title as evidence",()=>{
  const text="An estuary marks the mouth of a river. It formed in 1930. The banks widened because softer soil washed away.";
  assert.equal(selectPassage(text,"Why did the banks widen?","en"),"The banks widened because softer soil washed away.");
  assert.equal(selectPassage(text,"When did it form?","en"),"It formed in 1930.");
  const source={provider:"Wikipedia",title:"Cloud",history:"https://en.wikipedia.org/w/index.php?curid=1&action=history",href:"https://en.wikipedia.org/?curid=1",excerpt:"A cloud consists of suspended droplets."};
  const result={topic:"Cloud",articles:[source],papers:[],failed:[]};
  assert.equal(directPassages(result,"en").length,1);
  assert.match(copyBrief(result,"en"),/droplets.*\[1\].*CC BY-SA 4.0/);
  assert.equal(directPassages({...result,topic:"Computer science"},"en").length,0);
  const papers=[{title:"Study A",year:2020},{title:"Study B",year:2023}];
  assert.match(briefSummary({...result,articles:[],papers},"en"),/2020–2023.*Study B \[2\]/);
});

test("CPU models use separate immutable revisions and count contiguous local blocks only",async t=>{
  const before=Object.getOwnPropertyDescriptor(globalThis,"caches");
  t.after(()=>{if(before)Object.defineProperty(globalThis,"caches",before);else delete globalThis.caches;});
  const keys=[cpuPartKey("small",0),cpuPartKey("small",2),cpuPartKey("large",1)];
  Object.defineProperty(globalThis,"caches",{configurable:true,value:{has:async()=>true,open:async()=>({keys:async()=>keys.map(url=>({url}))})}});
  assert.equal(await cachedCpuBytes("small"),bytesPerPart);
  assert.equal(await cachedCpuBytes("large"),0);
  for(const [id,profile] of Object.entries(cpuProfiles)){
    assert.match(profile.url,/^https:\/\/huggingface\.co\/unsloth\/Qwen3\.5-(0\.8|2)B-GGUF\/resolve\/[a-f0-9]{40}\//);
    assert.equal(cpuHashes[id].length,Math.ceil(profile.bytes/bytesPerPart));
    assert.ok(cpuHashes[id].every(digest=>/^[a-f0-9]{64}$/u.test(digest)));
  }
});

test("offline shell never warms an external model, keeps downloads separate and bypasses query responses",()=>{
  const sw=readFileSync(new URL("../public/sw.js",import.meta.url),"utf8");
  const install=readFileSync(new URL("../app/components/PwaInstall.tsx",import.meta.url),"utf8");
  assert.match(install,/process\.env\.NEXT_DEPLOYMENT_ID/);
  assert.match(install,/register\("\/sw\.js\?dpl="\s*\+\s*encodeURIComponent\(release\)/);
  assert.match(install,/updateViaCache:\s*"none"/);
  assert.match(sw,/key\.startsWith\("bytequant-shell-"\)/);
  assert.doesNotMatch(sw,/huggingface|\.gguf/);
  assert.match(sw,/!response.redirected && !url.search/);
});

test("imaginary transformations use the new subject, not the previous prompt or a generic reply",()=>{
  const previous=[{locale:"tr",intent:"conversation",tools:[],goal:"Gökyüzünün cebinde ne olsaydı?",answer:"Bir sabah."}];
  const jar=conversationMove("Güneş ışığını şişeye koysak ne kalırdı?","tr",previous);
  assert.match(jar.answer,/camdan/);
  const split=conversationMove("Sessizliği kaç dilime bölebilirim?","tr",previous);
  assert.match(split.answer,/iki parça/);
  assert.notEqual(split.answer,jar.answer);
  for(const [q,locale,expected] of [
    ["Could you divide silence?","en",/snap/i],
    ["Wenn ich Mondlicht in einer Flasche hätte?","de",/Glas/],
    ["如果把回忆装瓶呢？","zh",/日期/],
  ]) assert.match(conversationMove(q,locale).answer,expected);
  assert.equal(conversationMove("Şişeye 2 litre su koysak kaç ml olur?","tr"),undefined);
});

import test from "node:test";
import assert from "node:assert/strict";
import {currentQuery,currentAnswer,followUpTopic} from "../app/lib/agent-current.ts";
import {createFastConversationResponse,needsLookup} from "../app/lib/local-ai.ts";
import {research,briefSummary,researchPrompt} from "../app/lib/agent-research.ts";
import {searchTopic} from "../app/lib/agent-search-intent.ts";

const signal=new AbortController().signal;
for(const [lang,weather,fx] of [
  ["tr","Yarın Ankara’da hava nasıl?","100 dolar kaç TL?"],
  ["en","What is the weather in London tomorrow?","100 USD to TRY"],
  ["de","Wetter in Berlin morgen","100 USD in TRY"],
  ["zh","北京明天天气","100美元兑里拉"]
]) test("Current requests keep local amounts and fixed city centres · "+lang,()=>{
  assert.equal(currentQuery(searchTopic(weather),lang)?.tomorrow,true);
  assert.deepEqual(currentQuery(searchTopic(fx),lang),{kind:"rate",base:"USD",quote:"TRY",amount:100});
});

test("Unsupported dates, cities, credentials and ambiguous conversions are not guessed",()=>{
  for (const q of ["Bu adreste hava nasıl?", "Dün Ankara hava durumu", "London weather next week",
    "My address Berlin weather","EUR/USD GBP", "USD to USD","123456 USD in TRY","Dolar kuru tahmini","1000 USD 300 TRY","USD to TRY no web"]) {
    assert.equal(currentQuery(searchTopic(q),"tr"),undefined,q);
  }
});

test("ECB series uses the latest dated pair, never the user's amount",async t=>{
  const date=n=>new Date(Date.now()-n*86400000).toISOString().slice(0,10);
  const requests=[];
  const data=[3,1,2].map(i=>({date:date(i),base:"USD",quote:"TRY",rate:i===1?11:10}));
  t.mock.method(globalThis,"fetch",async (url,opts)=>{requests.push([new URL(url),opts]);return Response.json(data);});
  const q="521 USD in TRY";
  const ask=()=>currentAnswer(currentQuery(q,"en"),q,"en",signal);
  const result=await ask();
  assert.match(briefSummary(result,"en"),/5,731 TRY/);
  assert.match(result.reading.detail,/\+10%/);
  const [url,opts]=requests[0];
  assert.equal(url.searchParams.get("providers"),"ECB");
  assert.equal(url.hostname,"api.frankfurter.dev");
  assert.equal(opts.credentials,"omit");
  assert.equal(opts.referrerPolicy,"no-referrer");
  assert.equal(url.href.includes("521"),false);
  for(const r of data) r.date=date(9);
  assert.equal((await ask()).reading,undefined);
  await assert.rejects(currentAnswer(currentQuery(q,"en"),q,"en",AbortSignal.abort()),{name:"AbortError"});
});

test("Forecast converts units, supports follow-ups and drops stale records",async t=>{
  const now=Date.parse("2026-03-09T12:20:00Z");
  t.mock.method(Date,"now",()=>now);
  const timeseries=Array.from({length:48},(_,i)=>({time:new Date(now-1200000+3600000*i).toISOString(),
    data:{instant:{details:{air_temperature:10+i,wind_speed:5}},next_1_hours:{details:{precipitation_amount:1}}}}));
  const meta={updated_at:new Date(now).toISOString(),units:{wind_speed:"m/s",air_temperature:"celsius",precipitation_amount:"mm"}};
  const calls=[];
  t.mock.method(globalThis,"fetch",async url=>{calls.push(url);return Response.json({properties:{meta,timeseries}});});
  const ask=q=>currentAnswer(currentQuery(q,"tr"),q,"tr",signal);
  const result=await ask("Ankara hava durumu");
  assert.match(calls[0],/^https:\/\/api.met.no\/weatherapi\/locationforecast\/2.0\/compact\?lat=39.93&lon=32.86$/);
  assert.match(result.reading.detail,/18 km\/h.*6 mm/);
  const next=followUpTopic("Peki yarın?",result,"tr");
  assert.match((await ask(next)).reading.detail,/24 mm/);
  assert.equal(followUpTopic("My private file",result,"en"),undefined);
  meta.updated_at="2026-03-07T01:00:00Z";
  assert.equal((await ask(next)).reading,undefined);
});

test("A process question prioritizes mechanisms over a generic opening line",async t=>{
  t.mock.method(globalThis,"fetch",async url=>Response.json(url.includes("wikipedia")?
    {batchcomplete:true,query:{pages:[{pageid:3,index:1,title:"Aurora",extract:"Aurora is a natural phenomenon. It occurs when charged particles interact with the atmosphere."}]}}:{}));
  const result=await research("Aurora","en",signal,{question:"How is an aurora formed?"});
  assert.match(result.articles[0].excerpt,/^It occurs when/);
  const prompt=JSON.parse(researchPrompt(result,"en","How is an aurora formed?")[1].content);
  assert.equal(prompt.question,"How is an aurora formed?");
  assert.match(prompt.sources[0],/charged particles/);
  assert.equal(searchTopic("Kürk Mantolu Madonna romanının yazarı kim?"),"Kürk Mantolu Madonna");
  assert.equal(searchTopic("Paris hangi ülkede?"),"Paris");
  assert.equal(searchTopic("Kürk Mantolu Madonna’yı kim yazdı?"),"Kürk Mantolu Madonna");
  assert.equal(followUpTopic("Peki nerede doğdu?",{topic:"Marie Curie",articles:[{}]},"tr"),"Marie Curie");
});

test("The author question is distinct from a writing request",()=>{
  for(const [question,expected] of [["Kürk Mantolu Madonna’yı kim yazdı?",true],["Bir davet taslağı yaz",false]]) {
    const answer=createFastConversationResponse("tr",question,[]);
    assert.equal(needsLookup("tr",question,answer),expected);
  }
});

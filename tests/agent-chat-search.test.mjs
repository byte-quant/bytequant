import assert from "node:assert/strict";
import {test} from "node:test";
import {decideSearch} from "../app/lib/agent-search-intent.ts";
import {research,briefSummary,sourceList,evidenceNote} from "../app/lib/agent-research.ts";
import {createFastConversationResponse,needsLookup} from "../app/lib/local-ai.ts";

for (const [locale,question,topic,command] of [
  ["tr","Marie Curie ne zaman doğdu?","Marie Curie","Marie Curie ne zaman doğdu? İnternetten araştır"],
  ["en","Who was Ada Lovelace?","Ada Lovelace","Research Ada Lovelace"],
  ["de","Was ist ein Polarlicht?","Polarlicht","Recherchiere Polarlicht"],
  ["zh","极光是什么？","极光","联网搜索极光"],
]) test("Normal questions initiate a lookup without a keyword · "+locale,()=>{
  assert.ok(needsLookup(locale,question,createFastConversationResponse(locale,question,[])));
  assert.deepEqual(decideSearch(question,true),{kind:"unknown",topic});
  assert.deepEqual(decideSearch(command,false),{kind:"explicit",topic});
  assert.equal(decideSearch(question,false),undefined);
  assert.equal(decideSearch(command,true,true),undefined);
});

test("Public topics retain their script without prompt frames",()=>{
  for (const [input,expected] of [
    ["İnternetten araştır: Güneş enerjisi","Güneş enerjisi"],
    ["Türkiye'nin nüfusu kaç?","Türkiye"],
    ["Kutup ışıklarını internetten araştır","Kutup ışıkları"],
    ["Bana Satürn hakkında bilgi verir misin?","Satürn"],
    ["What is the capital of France?","France"],
    ["Kutup ışıkları nasıl oluşur","Kutup ışıkları"],
    ["Göbeklitepe hakkında bilgi verir misin","Göbeklitepe"],
    ["Where is Stonehenge located?","Stonehenge"],
    ["Wo liegt Heidelberg?","Heidelberg"],
    ["Wann wurde Marie Curie geboren?","Marie Curie"],
    ["玛丽·居里什么时候出生？","玛丽·居里"],
  ]) assert.equal(decideSearch(input,true)?.topic,expected,input);
  assert.equal(decideSearch("İnternetten araştır ve bana özetle",true)?.kind,"clarify");
  assert.equal(decideSearch("Hava durumu nasıl?",true)?.kind,"live");
  assert.equal(decideSearch("What is research ethics?",false),undefined);
});

test("Avoid sending private, negated, context-dependent and file requests",async t=>{
  for (const input of [
    "Şifremi deneme-canary araştır","E-posta adresimi araştır","123 456 789 kimin numarası?",
    "Research private@example.org","research https://example.org/","research my medical diagnosis",
    "Bunu araştır","dosyadaki bilgileri araştır","Research my attached file","Boyum 172 kilom 70 normal mi?","Please do not research London",
    "Bu dosyayı nasıl işlerim?", "研究一下我的账户","不要联网搜索极光","Recherche mein Passwort?",
    "İnternetsiz cevapla Dubai nerede?", "İnternette araştırma yapma", "A\nB nedir?", "What is my IP?",
    "gizli bilgi 12-34-56-78 araştır","research API_KEY=secret","Research bearer AAAA",
  ]) assert.ok(!decideSearch(input,true)?.topic,input);
  const fetcher=t.mock.method(globalThis,"fetch",()=>{throw Error("unexpected");});
  for (const term of ["şifremi", "iban numaram", "my bank account","API key","123 456 789"]) {
    await assert.rejects(research(term,"tr",new AbortController().signal,{question:term}),/invalid-topic/);
  }
  assert.equal(fetcher.mock.callCount(),0);
});

test("Structured answer, partial failure, progress and question privacy",async t=>{
  const progress=[],calls=[];
  t.mock.method(globalThis,"fetch",async (url,options)=>{
    const parsed=new URL(url);
    calls.push([parsed,options]);
    if (parsed.host==="tr.wikipedia.org") return Response.json({batchcomplete:true,query:{pages:[
      {title:"Marie Curie",pageid:1,index:1,extract:"Marie Curie 1867 yılında doğdu."},
      {title:"Bir başka konu",pageid:2,index:2,extract:"Unrelated."}
    ]}});
    if (parsed.host==="www.wikidata.org") {
      if (parsed.searchParams.get("action")==="wbsearchentities")
        return Response.json({search:[{label:"Marie Curie",id:"Q7186"}]});
      return Response.json({claims:{P569:[{mainsnak:{datavalue:{value:{time:"+1867-11-07T00:00:00Z",precision:11}}}}]}});
    }
    if (parsed.host==="api.crossref.org") return new Response(null,{status:503});
    return Response.json({docs:[]});
  });
  const result=await research("Marie Curie","tr",new AbortController().signal,{
    question:"Marie Curie ne zaman doğdu?",onProgress:(done,total)=>progress.push([done,total])
  });
  assert.deepEqual(progress,[[0,4],[1,4],[2,4],[3,4],[4,4]]);
  assert.deepEqual(result.failed,["Crossref"]);
  assert.equal(sourceList(result).length,2);
  assert.match(briefSummary(result,"tr"),/7 Kasım 1867 \[1\]/);
  assert.match(evidenceNote(result,"tr"),/1867.*\[1\] \[2\]/);
  assert.ok(calls.every(([url,options])=>!url.href.includes("zaman") && options.credentials==="omit" && options.referrerPolicy==="no-referrer"));
  assert.equal(calls.length,5);
});

test("Specialist selection, metadata limits and cancellation of all requests",async t=>{
  const calls=[];
  t.mock.method(globalThis,"fetch",async(url,{signal})=>{
    calls.push({url,signal});
    if(url.includes("stackexchange")) return Response.json({items:[
      {question_id:-5,title:"Python",link:"javascript:alert(1)"},
      {question_id:8,title:"<b>Python</b>",link:"javascript:alert(1)",owner:{display_name:"Author"},content_license:"CC BY-SA 4.0"}
    ]});
    return Response.json({});
  });
  const result=await research("Python","en",new AbortController().signal,{question:"Python"});
  assert.equal(result.papers[0].title,"Python");
  assert.equal(result.papers[0].href,"https://stackoverflow.com/questions/8");
  assert.match(result.papers[0].journal,/Author.*CC BY-SA/);
  const controller=new AbortController();
  const pending=research("photosynthesis","en",controller.signal,{question:"photosynthesis"});
  controller.abort();
  await assert.rejects(pending,{name:"AbortError"});
  assert.ok(calls.some(c=>c.url.includes("www.ebi.ac.uk")));
  assert.ok(calls.slice(-4).every(c=>c.signal.aborted));
});

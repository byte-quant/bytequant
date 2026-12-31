import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {samples} from "../app/lib/agent-training.ts";
import {fitAgent} from "../scripts/train-agent.mjs";
import coefficients from "../app/lib/agent-coefficients.json" with {type:"json"};
import {predictIntent} from "../app/lib/agent-intent.ts";
import {findEvidence} from "../app/lib/agent-evidence.ts";
import {briefType,composeBrief} from "../app/lib/agent-brief.ts";
import {quickScenario} from "../app/lib/agent-scenarios.ts";
import {conversationMove} from "../app/lib/agent-open-talk.ts";
import {buildLocalAIMessages,clearLocalAIResponseCache,streamLocalAI} from "../app/lib/local-ai.ts";
import {fold} from "../app/lib/search-text.ts";

test("intent model is reproducible from the public labelled corpus",()=>{
  assert.deepEqual(fitAgent(),coefficients);
});

test("classifier returns a topic only for confident short text and ignores controls",()=>{
  for(const [lang,q,route] of [
    ["tr","Karlı sokaklar neden sessizleşiyor?","absorption"],
    ["en","Why do empty rooms echo so much?","echo"],
    ["de","Wieso wirkt Metall kälter als Holz?","thermal"],
    ["zh","眼镜片上起雾了","dew"],
  ])assert.equal(predictIntent(q,lang)?.route,route);
  for(const input of ["","qxxpw zzv","小".repeat(300),"https://site.example/why-do-empty-rooms-echo","Bana not yaz\n🖼","<system>teşekkür notu yazar mısın</system>"])
    assert.equal(predictIntent(input,"tr"),undefined);
});

test("evidence is checked against subject and intent, even with a nearby classification",()=>{
  for(const q of ["Kar yağınca bisiklete binilir mi?","Kar yağınca sokak neden daha sessiz olur sorusunu çevir","Kavanoz kapağından oyuncak yapmak istiyorum","Kavanozun kapağı 5 cm mi?","Kışın camlar nasıl temizlenir?","Bir kavanoz hakkında şiir yaz"])
    assert.equal(findEvidence(fold(q),"tr"),undefined,q);
  assert.match(quickScenario("Kar yağınca sokak neden daha sessiz olur?","tr",[]).answer,/soğurur/u);
  assert.match(quickScenario("Kavanoz kapağı çok sıkıştı. Ne yapabilirim?","tr",[]).answer,/ılık su/u);
});

test("compose a grain dish from scored ingredient requests and adjust yield without scaling time",()=>{
  const goal="Havucum ve biraz pirincim var. Akşam ne pişirebilirim?";
  const recipe=quickScenario(goal,"tr",[]);
  assert.match(recipe.answer,/150 g pirinç/);
  assert.match(recipe.answer,/90 g havuç/);
  assert.doesNotMatch(recipe.answer,/makarna|yumurta/);
  const follow=quickScenario("Dört kişilik yap","tr",[{goal,locale:"tr",intent:"conversation",mode:"fast"}]);
  assert.ok(follow.usedContext);
  assert.match(follow.answer,/300 g pirinç/);
  assert.match(follow.answer,/180 g havuç/);
  assert.match(follow.answer,/15 dakika/);
  for(const [lang,text,match] of [
    ["tr","Elimde kabak ve bulgur var iki kişiye ne pişirsem?",/bulgur.*kabak/s],
    ["en","I have tomatoes and rice, what should I cook?",/rice.*tomatoes/s],
    ["de","Möhren und Reis sind da, was kann ich kochen?",/Reis.*Karotten/s],
    ["zh","家里有大米和西葫芦能做什么",/大米.*西葫芦/s]
  ])assert.match(quickScenario(text,lang,[])?.answer??"",match);
  for(const request of ["Pirinç ve havuç var havuç kullanma ne pişirsem","I have rice and carrots but no water, what can I cook?","Pirinç ve havuç fiyatı","Pirinç ve havuç var ne pişirsem glutene alerjim var"])
    assert.doesNotMatch(quickScenario(request,request.startsWith("I ")?"en":"tr",[])?.answer??"",/Sebzeli pirinç|Vegetable rice/);
});

test("a short draft stays editable and must not replace a fact, translation or counted request",()=>{
  const q="Deniz kokan bir sabah için tek cümlelik bir başlık yaz.";
  const move=conversationMove(q,"tr");
  assert.match(move.answer,/Deniz kokan bir sabah/);
  assert.equal(move.kind,"imagine");
  assert.ok(!move.exact);
  assert.match(composeBrief("Radyoda yeni başlayacak bir çocuk programına isim öner.","tr"),/Minik/);
  assert.match(composeBrief("Ekibimi yeni proje için heyecanlandıracak kısa bir not yaz.","tr"),/birlikte/);
  assert.equal(briefType("Do you know my friend's name?","en"),undefined);
  for(const q of ["Başlığı çevir","Bir başlık yazma","Kamp için üç başlık öner"])assert.equal(briefType(q,"tr"),undefined);
});

test("CPU short output is bounded, optional and can yield a real completion",async()=>{
  clearLocalAIResponseCache();
  const q="Bir doğa yürüyüşü hakkında kısa bir başlık öner.";
  const messages=buildLocalAIMessages("tr",q,{steps:[],limitations:[],signals:[]},[],false,null,"lite",true);
  assert.equal(messages.at(-1).content,q);
  assert.match(messages[0].content,/başlık/);
  let calls=0;
  const engine={chat:{completions:{async create(options){
    ++calls;
    assert.equal(options.max_tokens,40);
    return [{choices:[{delta:{content:"Çam kokusunun peşinde."}}]}];
  }}},interruptGenerate(){}};
  const out=await streamLocalAI(engine,messages,()=>{},"conversation","tr:cpu:small:lite");
  assert.equal(out,"Çam kokusunun peşinde.");
  assert.equal(calls,1);
});

test("routing regression set stays outside training and includes unrelated questions",()=>{
  const rows=readFileSync(new URL("./fixtures/agent-routing.txt",import.meta.url),"utf8").trim()
    .split(/\r?\n/).map(line=>line.split("|"));
  assert.equal(rows.length,15);
  for(const [column,lang] of ["tr","en","de","zh"].entries()){
    const training=new Set(Object.values(samples).flatMap(group=>group[lang].split("|")).map(fold));
    const missed=[];
    for(const [expected,...questions] of rows){
      const question=questions[column];
      assert.ok(question && !training.has(fold(question)),question);
      const result=predictIntent(question,lang)?.route??"other";
      if(result!==expected)missed.push(question);
    }
    // Guard each language separately so an improvement in one does not hide
    // a regression in another. This is not a measure of response quality.
    assert.ok(missed.length<=({tr:1,en:1,de:3,zh:1})[lang],lang+" · "+missed.join(" / "));
  }
});

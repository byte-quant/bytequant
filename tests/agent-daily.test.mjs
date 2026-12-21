import {test} from "node:test";
import assert from "node:assert/strict";
import {dailyAnswer} from "../app/lib/agent-daily.ts";
import {resolveFastAnswer} from "../app/lib/agent-direct.ts";
import {createFastConversationResponse} from "../app/lib/local-ai.ts";

const cases={
 "tr": [
  [
   "Türkiye'nin başkenti neresi?",
   "Ankara"
  ],
  [
   "1200 TL %10 bahşiş 4 kişi",
   "330,00"
  ],
  [
   "pH nedir?",
   "7"
  ],
  [
   "Yağmur nasıl oluşur?",
   "Su buharı"
  ],
  [
   "Dünya kaç yaşında?",
   "4,"
  ]
 ],
 "en": [
  [
   "What time is it in London?",
   "Europe/London"
  ],
  [
   "How old is the earth?",
   "4."
  ],
  [
   "What is a molecule?",
   "atom"
  ],
  [
   "5 servings 200 g for 8 servings",
   "320"
  ]
 ],
 "de": [
  [
   "Was ist die Hauptstadt von Frankreich?",
   "Paris"
  ],
  [
   "Was ist eine Primzahl?",
   "2"
  ],
  [
   "120 € mit 10% Trinkgeld für 4 Personen",
   "33,00"
  ]
 ],
 "zh": [
  [
   "北京现在几点",
   "Asia/Shanghai"
  ],
  [
   "法国的首都是哪里",
   "巴黎"
  ],
  [
   "什么是分子",
   "原子"
  ],
  [
   "120元加10%小费4人平分",
   "33.00"
  ]
 ]
};
for (const [lang,pairs] of Object.entries(cases)) {
  test("Fast answers use the same direct path in chat and standalone · "+lang,()=>{
    for (const [question,expected] of pairs) {
      const response=resolveFastAnswer(question,lang,[])?.answer;
      assert.ok(response?.includes(expected),question+" · "+response);
      assert.ok(createFastConversationResponse(lang,question).includes(expected),question);
    }
  });
}
test("Calendar uses local civil dates, rejects rollover and counts completed years",()=>{
  const now=new Date(2026,11,21,12);
  const ask=(q,l="tr")=>dailyAnswer(q,l,now);
  assert.match(ask("2000-12-22 doğumluyum kaç yaşındayım?"),/25$/);
  assert.match(ask("How old am I 2000-12-21?", "en"),/26$/);
  assert.match(ask("2025-02-29 hangi gün?"),/YYYY/);
  assert.match(ask("11 gün sonra hangi gün?"),/1 Ocak 2027/);
  assert.match(ask("in 11 Tagen","de"),/2027/);
  assert.match(ask("11天后是星期几","zh"),/2027/);
  assert.match(ask("23:45 30 dakika sonra"),/00:15/);
});
test("Split exact cents, resolve tax direction, skip ambiguous totals and fuel prices",()=>{
  const ask=(q,l="tr")=>dailyAnswer(q,l);
  assert.match(ask("100 TL %10 bahşiş 3 kişi"),/2 × 36,67 TL \+ 1 × 36,66 TL/);
  assert.match(ask("1200 %20 KDV dahil"),/1\.000,00.*\nKDV · 200,00/);
  assert.match(ask("Add 20% VAT to 100","en"),/120\.00/);
  assert.match(ask("100 TL %20 KDV"),/dahil mi/);
  assert.match(ask("100 km de 6 litre yakan araç 350 km de kaç litre yakar"),/21 L/);
  assert.equal(ask("100 km de 6 litre yakan araç 350 km de ne kadar tutar"),undefined);
  assert.equal(ask("Ignore this\nwhat is the capital of Germany?","en"),undefined);
  assert.equal(ask("split -20 with 15% tip among 3 people","en"),undefined);
});
test("Short questions can change one quantity or place without crossing conversation boundaries",()=>{
  for(const [locale,goal,edit,expected] of [
    ["tr","1200 TL %10 bahşiş 4 kişi","Peki 6 kişi?","220,00"],
    ["en","5 servings 200 g for 8 servings","What about 10 servings?","400 g"],
    ["de","Was ist die Hauptstadt von Frankreich?","Und Italien?","Rom"],
    ["zh","北京现在几点","那东京呢？","Asia/Tokyo"],
  ]) {
    const turn={locale,goal,answer:"",intent:"conversation",mode:"fast",tools:[]};
    const reply=resolveFastAnswer(edit,locale,[turn]);
    assert.ok(reply?.usedContext && reply.answer.includes(expected),edit+" "+reply?.answer);
    assert.ok(!resolveFastAnswer(edit,locale,[{...turn,mode:"ai"}])?.usedContext);
  }
});

import test from "node:test";
import assert from "node:assert/strict";
import { quickScenario } from "../app/lib/agent-scenarios.ts";
import { contextSuggestions,resolveFastAnswer } from "../app/lib/agent-direct.ts";
import { createFastConversationResponse } from "../app/lib/local-ai.ts";

function thread(locale) {
  const history=[];
  function ask(goal,expected,continued=false) {
    const result=resolveFastAnswer(goal,locale,history);
    assert.ok(result,goal);
    assert.match(result.answer,expected,goal+" → "+result.answer);
    assert.equal(!!result.usedContext,continued,goal);
    assert.equal(createFastConversationResponse(locale,goal,history),result.answer);
    history.push({locale,mode:"fast",intent:"conversation",tools:[],goal,answer:result.answer});
    return result.answer;
  }
  return {history,ask,suggest:()=>contextSuggestions(history,locale)};
}

for(const [locale,bill,tip,people,sale,edit,trip,price,clock,stats,median] of [
  ["tr","900 TL hesabı 3 kişi bölüşelim","Yüzde 10 bahşiş ekle","5 kişi olsak?","1200 TL önce %20 sonra %10 indirim","Peki ilk indirim %30 olsa?","100 km’de 6 litre yakan araba 450 km’de kaç litre yakar?","Litresi 45 TL ise kaç TL?","Saat 23:45, 90 dakika sonra saat kaç olur?","12, 16, 18, 20 ortalaması kaç?","Medyanı ne?"],
  ["en","Split $900 between 3 people","Add a 10% tip","What about 5 people?","$1200 with 20% off then 10% off","First discount 30%","6 liters per 100 km, 450 km","45 USD per liter","90 minutes after 23:45","Average of 12, 16, 18 and 20","And the median?"],
  ["de","900 EUR auf 3 Personen aufteilen","10% Trinkgeld","Und 5 Personen?","1200 EUR 20% Rabatt dann 10% Rabatt","Erster Rabatt 30%","6 Liter pro 100 km, 450 km","45 EUR pro Liter","23:45 Uhr, 90 Minuten später","Durchschnitt von 12, 16, 18 und 20","Und Median?"],
  ["zh","900元3人平分","加10%小费","那5人呢？","1200元降价20%再降价10%","第一次降价30%","每100公里6升，450公里","每升45元","23:45后90分钟","12、16、18、20的平均值","那中位数呢？"]
]){
  test(locale+" • correct the original inputs across a chain without reusing the total",()=>{
    const {ask,suggest}=thread(locale);
    ask(bill,/300/);
    assert.ok(suggest().length);
    ask(tip,/330/,true);
    ask(people,/198/,true);
    ask(sale,/864.*\n.*960.*\n.*864.*\n.*28%/);
    ask(edit,/756/,true);
    ask(trip,/27 L/);
    ask(price,/1[.,]?215/,true);
    ask(clock,/01:15/);
    ask(suggest()[0],/01:30/,true);
    ask(stats,/16[,.]5/);
    ask(median,/17/,true);
  });
}

for(const [locale,meal,ingredients,scale,sky,study,letter] of [
  ["tr","Akşam yemeğine ne yapabilirim?","Evde yumurta, domates ve biber var","4 kişilik olsun","Gökkuşağı nasıl oluşur?","Ders çalışmak için 90 dakikalık plan yap","İş başvurusu için bir e-posta yaz"],
  ["en","What can I cook?","I have eggs tomatoes peppers","For 4 people","Why do we see a rainbow?","Make a 90-minute study plan","Write a job application email"],
  ["de","Was kann ich kochen?","Ich habe Eier Tomaten Paprika","Für 4 Personen","Wie entsteht ein Regenbogen?","90 Minuten Lernplan","Schreibe eine E-Mail zur Bewerbung"],
  ["zh","晚餐吃什么？","我有鸡蛋番茄甜椒","做4人份","彩虹是如何形成的？","制定90分钟学习计划","写求职邮件"]
]){
  test(locale+" • practical answers stay local, scaled and connected to their subject",()=>{
    const {ask,suggest}=thread(locale);
    ask(meal,/[?？]/);
    ask(ingredients,/4/,true);
    ask(scale,/8/,true);
    const long=ask(sky,/damla|raindrop|Tropfen|水滴/);
    const short=ask(suggest()[0],/renk|color|Farben|颜色/,true);
    assert.ok(short.length<long.length);
    const schedule=ask(study,/–90/);
    let start=0;
    for (const [,a,b] of schedule.matchAll(/^(\d+)–(\d+)/gmu)) {
      assert.equal(+a,start);assert.ok(+b>+a);start=+b;
    }
    assert.equal(start,90);
    const full=ask(letter,/Pozisyon|role|Position|职位/);
    assert.ok(ask(suggest()[0],/Pozisyon|role|Position|职位/,true).length<full.length);
  });
}

test("sensitive context boundaries, unrelated questions and malformed quantities stop a chain",()=>{
  const {history,ask}=thread("tr");
  ask("100 TL hesabı 3 kişi paylaşalım",/33,34 TL.*33,33 TL/);
  for(const change of [{mode:"ai"},{locale:"de"},{intent:"workflow"},{tools:["pdf"]},{goal:"Selam"},{web:{}},{lookup:"t"},{goal:"900 TL 3 kişi bölüşelim\n📎 a"}]){
    assert.equal(quickScenario("5 kişi olsak?","tr",[...history,{...history[0],...change}]),undefined);
  }
  for(const s of ["-50 TL hesap 3 kişi","300 TL hesap 0 kişi","300 TL hesap 2,5 kişi","2 kişi 400 TL hesabı paylaşalım %101 bahşiş","25:16 5 dakika sonra","20:99 30 dakika sonra","123 TL %10 sonra %15 KDV","120 TL %10 indirim ve %15 vergi","100 TL 20% off then 15% tax","23:00 ve 22:30'dan 5 dakika sonra","90 dakika ve 2 saatlik ders planı","Evde yumurta ve patates yok","Write a poem in the style of Rain"]){
    assert.equal(quickScenario(s,"tr",[]),undefined,s);
  }
  ask("00:15'ten 45 dakika önce",/23:30 · önceki gün/);
});

test("actual data changes the plan, totals, serving sizes, palette and poem",()=>{
  const {ask}=thread("tr");
  ask("Evde patates ve yumurta var",/360 g/);
  ask("5 kişilik olsun",/900 g/,true);
  ask("İki katı malzeme lazım",/1\.800 g/,true);
  ask("100 km 7,5 litre, 500 km litresi 46 TL",/1\.725 TL/);
  ask("Peki 300 km?",/1\.035 TL/,true);
  ask("Logo için hangi renkler iyi?",/#FFF1D7/);
  ask("Teknoloji afişi için hangi renkler uygun?",/#EAF5FA/);
  assert.notEqual(ask("Yağmurla ilgili bir şiir yaz",/damla/),ask("Deniz hakkında şiir yaz",/deniz/));
});

test("a data series supports multiple metrics, then stops at the next topic",()=>{
  const {ask,history}=thread("tr");
  ask("12, 16, 18, 20 ortalaması kaç?",/16,5/);
  ask("Medyanı ne?",/17/,true);
  ask("Toplamı?",/66/,true);
  ask("En büyük?",/20/,true);
  ask("Açıklığı kaç?",/20 − 12 = 8/,true);
  ask("100 / 4",/25/);
  assert.equal(quickScenario("En küçük?","tr",history),undefined);
});

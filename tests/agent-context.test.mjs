import test from "node:test";
import assert from "node:assert/strict";
import { contextSuggestions, resolveFastAnswer } from "../app/lib/agent-direct.ts";
import { createFastConversationResponse, selectLocalAIConversationContext } from "../app/lib/local-ai.ts";

function chat(locale) {
  const history = [];
  const ask = goal => {
    const result = resolveFastAnswer(goal,locale,history);
    assert.ok(result,goal);
    assert.equal(result.answer,createFastConversationResponse(locale,goal,history));
    history.push({goal, locale, answer:result.answer, tools:result.tool ? [result.tool] : [],
      time:history.length, intent:"conversation", mode:"fast", usedContext:!!result.usedContext});
    return result;
  };
  return {ask,history,suggestions:()=>contextSuggestions(history,locale)};
}

test("a price can be corrected repeatedly without compounding discounts", () => {
  for (const [locale,initial,edit] of [
    ["tr","1200 TL’ye %20 indirim","%10 olsa?"], ["en","20% discount on 1200","And 10%?"],
    ["de","20% Rabatt auf 1200","Und 10%?"], ["zh","1200 降价 20%","那10%呢？"]
  ]) {
    const {ask,suggestions} = chat(locale);
    assert.match(ask(initial).answer,/960/);
    const [rate,amount,explain] = suggestions();
    assert.match(ask(rate).answer,/900/);
    assert.match(ask(explain).answer,/900/);
    assert.match(ask(amount).answer,/1[.,]500/);
    const result = ask(edit);
    assert.ok(result.usedContext);
    assert.match(result.answer,locale === "tr" ? /1\.800 TL/ : /1[.,]800/);
  }
  const {ask} = chat("tr");
  ask("%20 indirimden sonra 800 TL olan ürünün ilk fiyatı");
  assert.match(ask("Tutar 400 olsun").answer,/500 TL/);
  assert.match(ask("Peki %50?").answer,/800 TL/);
});

test("a new subject, language, attachment, model or workflow ends an edit chain", () => {
  const {ask,history} = chat("tr");
  ask("1200 TL %10 zam");
  assert.match(ask("Peki %20?").answer,/1\.440 TL/);
  for (const change of [{locale:"zh"},{goal:"Merhaba"},{mode:"ai"},{intent:"workflow"},{goal:"1200 TL %10 zam\n📎 x"},{goal:"1200 TL %10 zam…"}]) {
    assert.equal(resolveFastAnswer("Peki %30?","tr",[...history,{...history[0],...change}]),undefined);
  }
  assert.equal(resolveFastAnswer("Tutar -500 olsun","tr",history),undefined);
  assert.equal(resolveFastAnswer("Tutar 500 ve 600","tr",history),undefined);
  assert.equal(resolveFastAnswer("Peki %10?","tr",[]),undefined);
  ask("1200 TL %20 indirim %5 vergi");
  assert.equal(resolveFastAnswer("Tutar 400 olsun","tr",history),undefined);
});

test("document prompts support an actual next decision in each language", () => {
  for (const [locale,csv] of [["tr","CSV tek sütun"],["en","CSV one column"],["de","CSV in einer Spalte"],["zh","CSV 一列"]]) {
    const {ask,suggestions,history} = chat(locale);
    ask("PDF");
    const [merge,split] = suggestions();
    assert.equal(ask(merge).tool,"pdf-birlestirme");
    const order = ask(suggestions()[0]);
    assert.ok(order.usedContext);
    assert.match(order.answer,locale === "zh" ? /五页/ : /5/);
    assert.equal(ask(split).tool,"pdf-bolme");
    ask(csv);
    assert.equal(resolveFastAnswer(merge,locale,history),undefined);
    assert.match(ask(suggestions()[0]).answer,/"12,50"/);
  }
});

test("clock intervals support overnight shifts, breaks and replacing end times", () => {
  for (const [locale,range,end] of [["tr","22:15 ile 01:45 arası kaç saat?","Bitiş 02:15"],["en","From 22:15 to 01:45","End 02:15"],["de","Von 22:15 bis 01:45","Ende 02:15"],["zh","从22:15到01:45多久？","结束02:15"]]) {
    const {ask,suggestions} = chat(locale);
    assert.match(ask(range).answer,/210/);
    assert.match(ask(suggestions()[0]).answer,/210 − 30 = 180/);
    assert.match(ask(end).answer,/240 − 30 = 210/);
    assert.match(ask("12:00–12:45").answer,/45/);
  }
  const {ask} = chat("tr");
  assert.match(ask("24:05–10:00").answer,/23:59/);
  ask("12:10–12:30");
  assert.match(ask("40 dakika mola düş").answer,/uzun/);
  assert.match(ask("5 dakika mola düş").answer,/15 dk/);
  assert.equal(resolveFastAnswer("12:00-16:00 toplantı planla","tr",[]),undefined);
});

test("relevant model context is chronological and handles Turkish and Han terms", () => {
  for (const [locale,topic,query] of [["tr","Çözüm","cozum"],["zh","分析表格数据","表格如何分析"]]) {
    const turns = [topic,topic+" abc",topic+" abc def","xyz",topic].map((goal,time) => ({
      goal,locale,time,answer:"ok",tools:[],mode:"ai",intent:"conversation"
    }));
    const selected = selectLocalAIConversationContext(turns,locale,query+" abc","conversation");
    assert.deepEqual(selected.filter(m=>m.role==="user").map(m=>m.content.split("\n")[1]),turns.filter(t=>t.goal!=="xyz").map(t=>t.goal));
  }
});

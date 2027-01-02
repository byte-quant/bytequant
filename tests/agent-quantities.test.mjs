import test from "node:test";
import assert from "node:assert/strict";
import { resolveFastAnswer, contextSuggestions } from "../app/lib/agent-direct.ts";
import { createFastConversationResponse } from "../app/lib/local-ai.ts";
import { quantityAnswer } from "../app/lib/agent-quantities.ts";

const ask = (q, locale="tr", turns=[]) => resolveFastAnswer(q,locale,turns)?.answer.split("\n")[0];
const turn = (goal,locale="tr") => ({goal,locale,intent:"conversation",mode:"fast",tools:[]});

test("fast unit conversion handles localized questions, scales and offsets", () => {
  for (const [q, lang, expected] of [
    ["2,5 km kaç metre?","tr","2,5 km = 2.500 m"],
    ["1,5 saat kaç dakika?","tr","1,5 h = 90 min"],
    ["250 gram kaç kg?","tr","250 g = 0,25 kg"],
    ["32 °F kaç °C?","tr","32 °F = 0 °C"],
    ["How many grams in 2 kg?","en","2 kg = 2,000 g"],
    ["-40°C to °F","en","-40 °C = -40 °F"],
    ["Wie viele Meter sind 2,5 km?","de","2,5 km = 2.500 m"],
    ["0 Kelvin in Celsius","de","0 K = -273,15 °C"],
    ["250毫升等于多少升？","zh","250 ml = 0.25 l"],
    ["2.5千米是多少米？","zh","2.5 km = 2,500 m"],
  ]) assert.equal(ask(q,lang),expected,q);
});

test("both conversion suggestions work successively and expire when the conversation changes", () => {
  for (const [locale,goal] of Object.entries({tr:"2,5 km kaç metre?",en:"2.5 km to meters",de:"2,5 Kilometer in Meter",zh:"2.5千米是多少米？"})) {
    const history = [turn(goal,locale)];
    const prompts = contextSuggestions(history,locale);
    assert.equal(prompts.length,2);
    for (const prompt of prompts) {
      const response = resolveFastAnswer(prompt,locale,history);
      assert.equal(response?.usedContext,true,prompt);
      assert.match(response.answer,/^10 km = /);
      history.push({...turn(prompt,locale),...response});
    }
    assert.match(history.at(-1).answer,/ cm\n/);
    for (const barrier of [turn("Hello",locale),turn("0 K to m",locale),{...turn(goal,locale),mode:"ai"},turn(goal,"other"),turn("📎 "+goal,locale)]) {
      assert.equal(resolveFastAnswer(prompts[0],locale,[...history,barrier])?.usedContext,undefined);
    }
  }
});

test("compound speed units retain their denominators across languages and follow-ups", () => {
  assert.match(ask("1 km/h to m/s","en"),/^1 km\/h = 0\.2777777\d* m\/s$/);
  assert.equal(ask("72 km/saat kaç m/s?"),"72 km/h = 20 m/s");
  assert.equal(ask("Peki 36?", "tr", [turn("72 km/saat kaç m/s?")]),"36 km/h = 10 m/s");
  assert.equal(ask("36 公里/小时等于多少米/秒","zh"),"36 km/h = 10 m/s");
  assert.match(ask("1 mph in m/s","de"),/0,44704 m\/s/);
  assert.match(ask("1 mph to kg","en"),/different/);
});

test("incompatible, ambiguous and incomplete inputs never yield an invented measurement", () => {
  assert.match(ask("1 litre kaç kg?"),/yoğunlu/);
  assert.match(ask("1 min to cm","en"),/different/);
  assert.match(ask("-1 K to °F","en"),/absolute zero/);
  assert.match(ask("1,000 m to km","en"),/thousands/);
  for (const input of ["1 kg + 5 kg + to g","1 kg + 5 m to g","1 kg + 5 kg + 2 to g","1 metre kaç cm ve mm","1 km/h to m/","1 m² to cm²","100 tl kaç kg","2 kg to g\n1 kg to g","10,,20 ortalaması","average of 2, , 4","average speed for 120 km in 2 hours","2 km to"]) {
    assert.equal(quantityAnswer(input,"tr",[]),undefined,input);
  }
});

test("averages, medians and percentage changes explain daily calculations in four languages", () => {
  for (const [locale,avg,median,price] of [
    ["tr","10, 20 ve 30’un ortalaması kaç?","9, 2, 8 ve 4 medyanı kaç?","80 TL 100 TL oldu, yüzde kaç arttı?"],
    ["en","Average of 10, 20 and 30","Median of 9, 2, 8 and 4","Percentage change from 80 to 100"],
    ["de","Durchschnitt von 10, 20 und 30","Median von 9, 2, 8 und 4","Prozentuale Änderung von 80 auf 100"],
    ["zh","10、20、30的平均值","9、2、8、4的中位数","从80到100变化百分之几"],
  ]) {
    assert.match(ask(avg,locale),/ = 20$/);
    assert.match(ask(median,locale),/ = 6$/);
    assert.match(ask(price,locale),/25/);
    assert.match(resolveFastAnswer(price,locale,[]).answer,/÷ 80 × 100 = 25/);
  }
  assert.equal(ask("ortalama -2,5; 0,5; 8"),"Ortalama = 2");
  assert.equal(ask("100'den 80'e yüzde kaç düştü?"),"%20 azalış");
  assert.match(ask("Percentage change from 0 to 12","en"),/undefined/);
});

test("the entire fast response path uses the same parser and rejects partial operations", () => {
  assert.match(createFastConversationResponse("tr","1,5 saat kaç dakika?"),/90 min/);
  assert.match(createFastConversationResponse("tr","1 saat 30 dakika kaç saniye?"),/5\.400 s/);
  assert.match(createFastConversationResponse("en","2 hours and 15 minutes in minutes"),/135 min/);
  assert.match(createFastConversationResponse("tr","10,20,30 ortalaması"),/Ortalama = 20/);
  assert.match(createFastConversationResponse("tr","250 gram kaç kg?"),/0,25 kg/);
  assert.match(createFastConversationResponse("tr","1 GB kaç MB?"),/1\.000 MB/);
  assert.match(createFastConversationResponse("en","1 GiB in MiB"),/1,024 MiB/);
  assert.match(createFastConversationResponse("en","2 inches to cm"),/5.08 cm/);
  assert.match(createFastConversationResponse("en","1 cup to ml"),/236.5882365 ml/);
  // Both operands must be converted. A result from only the last operand is wrong.
  assert.match(createFastConversationResponse("en","1 kg + 5 kg to g"),/^1,000 g \+ 5,000 g = 6,000 g$/);
  assert.doesNotMatch(createFastConversationResponse("en","1 kg + 5 kg + to g"),/5,?000 g/);
  assert.doesNotMatch(createFastConversationResponse("en","average of 2, , 4"),/mean: 3/i);
  assert.equal(ask("2 km in","en"),undefined);
});

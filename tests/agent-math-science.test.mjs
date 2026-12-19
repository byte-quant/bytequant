import assert from "node:assert/strict";
import test from "node:test";
import { resolveFastAnswer } from "../app/lib/agent-direct.ts";
import { mathAnswer } from "../app/lib/agent-math.ts";
import { everydayAnswer } from "../app/lib/agent-everyday.ts";
import { scienceAnswer } from "../app/lib/agent-science.ts";
import {
  buildAllowlistedLocalAIAppConfig, createFastConversationResponse,
  explainLocalAIError, localModelVariant, LOCAL_AI_MODEL_LIB_PREFIX,
} from "../app/lib/local-ai.ts";

const examples = [
  ["tr","2+3*4?",/Sonuç: 14/], ["tr","3+5 kaç",/Sonuç: 8/],
  ["tr","5x8 kaç eder?",/Sonuç: 40/], ["tr","Karekök 144 kaçtır?",/Sonuç: 12/],
  ["tr","-2^2 + 2³",/Sonuç: 4/], ["tr","5 faktöriyel",/Sonuç: 120/],
  ["tr","(2 + 3) üzeri 2",/Sonuç: 25/], ["tr","2x + 3 = 11",/= 4$/],
  ["tr","3x + 6 = x + 10 ise x kaçtır?",/= 2$/], ["tr","10 bölü 0",/tanımsız/],
  ["tr","yarıçapı 4 cm olan dairenin alanı kaç?",/50,265.*cm²/],
  ["en","What is the square root of 64?",/Result: 8/],
  ["de","Wie viel ist 2,5 mal 4?",/Ergebnis: 10/], ["zh","计算 (12 + 8) × 3",/60/],
  ["tr","3 kg kütle 4 m/s² ivme ile kuvvet kaç N?",/= 12 N/],
  ["tr","120 km yolu 2 saatte gidersem ortalama hızım kaç?",/60 km\/h/],
  ["tr","Yoğunluk 40 g 20 cm³",/2 g\/cm³/], ["tr","12 V ve 6 ohm için akım?",/= 2 A/],
  ["en","Average speed for 120 km in 2 hours?",/60 km\/h/],
  ["de","Geschwindigkeit bei 120 km in 2 Stunden?",/60 km\/h/],
  ["zh","120千米用2小时，平均速度是多少？",/60 km\/h/],
  ["tr","Suyun formülü nedir?",/H2O.*su/], ["tr","H₂O’nun mol kütlesi kaçtır?",/18,015 g\/mol/],
  ["tr","Ca(OH)2 mol kütlesi",/74,092 g\/mol/], ["tr","3 mol su kaç gram?",/54,045 g/],
  ["tr","CO2 kaç atom içerir?",/atom sayısı: 3/],
  ["en","Molar mass of Ca(OH)2",/74\.092 g\/mol/],
  ["de","Molmasse von Ca(OH)2",/74,092 g\/mol/],
  ["zh","Ca(OH)2 的摩尔质量",/74\.092 g\/mol/],
  ["tr","Ne yemek yapsam?",/makarna/], ["tr","Türkiye'nin başkenti neresi?",/Ankara/],
  ["tr","5 kişi 750 TL hesabı paylaşsak?",/150 TL/], ["tr","Hava neden mavi?",/Rayleigh/],
  ["tr","Atom nedir?",/proton/], ["tr","Bugün günlerden ne?",/takvim/],
];
for (const [locale, query, result] of examples) {
  test("Fast reply " + locale + " · " + query, () => {
    const answer = resolveFastAnswer(query, locale, [])?.answer;
    assert.match(answer ?? "", result);
    assert.equal(createFastConversationResponse(locale,query),answer);
  });
}

test("avoid partial results, impossible formulas, crossed bill adjustments and time ambiguity", () => {
  assert.equal(mathAnswer("hesapla 3+4 bilinmeyen", "tr"),undefined);
  assert.equal(mathAnswer("2026-12-19", "tr"),undefined);
  assert.match(mathAnswer("1 + (3 *", "tr"),/kontrol/);
  assert.match(mathAnswer("√(-1)", "tr"),/gerçek/);
  assert.match(mathAnswer("x+1=x+2", "tr"),/yok/);
  for (const query of ["H0 mol kütlesi","Xx2 mol kütlesi","Ca(OH mol kütlesi","Fe3+ mol kütlesi","H2O + CO2 mol kütlesi"]) {
    assert.doesNotMatch(scienceAnswer(query, "tr") ?? "", /g\/mol/);
  }
  assert.equal(scienceAnswer("2 kg 4 m/s kuvvet", "tr"),undefined);
  assert.equal(everydayAnswer("4 kişi 100 TL hesap %10 bahşiş kişi başı", "tr"),undefined);
  assert.match(everydayAnswer("yarın hangi gün?", "tr",new Date(2026,11,31,12)), /1 Ocak 2027/);
});

test("both precisions use the pinned WebLLM libraries for all three model sizes", async () => {
  const runtime = await import("@mlc-ai/web-llm");
  for (const profile of ["lite","balanced","advanced"]) for (const fp16 of [true,false]) {
    const variant=localModelVariant(profile,fp16);
    const [entry]=buildAllowlistedLocalAIAppConfig(runtime,profile,fp16).model_list;
    assert.ok(entry.model_lib.startsWith(LOCAL_AI_MODEL_LIB_PREFIX));
    assert.equal(entry.model_lib,variant.modelLibUrl);
    assert.equal(entry.vram_required_MB,variant.vramRequiredMB);
    assert.equal(entry.model_id,variant.modelId);
    assert.equal(entry.model,variant.modelUrl);
    assert.ok(entry.model_id.includes(fp16 ? "-q4f16_" : "-q4f32_"));
  }
  assert.equal(explainLocalAIError("WebGPU device was lost", "tr").code,"memory");
  assert.equal(explainLocalAIError("model-download-timeout", "tr").code,"network");
});

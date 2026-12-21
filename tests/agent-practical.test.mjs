import {test} from "node:test";
import assert from "node:assert/strict";
import {resolveFastAnswer} from "../app/lib/agent-direct.ts";
import {practicalAnswer} from "../app/lib/agent-practical.ts";
import {cpuWeights} from "../app/lib/model-download.ts";

for (const [locale,days,energy,shape,wifi] of [
  ["tr","2024-02-28 ile 2024-03-01 arası kaç gün?", "100 W günde 5 saat 30 gün kaç kWh?", "3 cm 4 cm dikdörtgen alanı ve çevresi","Wi-Fi çalışmıyor"],
  ["en","How many days between 2024-02-28 and 2024-03-01?", "100 W 5 hours daily for 30 days energy consumption", "Area and perimeter of rectangle 3 cm by 4 cm", "My Wi-Fi is not working"],
  ["de","Wie viele Tage zwischen 28.02.2024 und 01.03.2024?", "100 W täglich 5 Stunden für 30 Tage Stromverbrauch", "Rechteck 3 cm und 4 cm Fläche und Umfang", "WLAN geht nicht"],
  ["zh","2024年2月28日到2024年3月1日相差几天？", "100瓦每天5小时30天耗电多少千瓦时", "长方形3厘米4厘米的面积和周长", "无线网连不上"]
]) test("Fast mode resolves everyday tasks on the device · "+locale,()=>{
  const answer=q=>resolveFastAnswer(q,locale,[])?.answer;
  assert.match(answer(days),/^2\s/);
  assert.match(answer(energy),/^15 kWh/);
  assert.match(answer(shape),/= 12 .*²\n.*= 14 /);
  assert.match(answer(wifi),/1\..*\n2\..*\n3\./);
});

test("Don't silently substitute units, business-day rules or power tariffs",()=>{
  assert.match(practicalAnswer("31.02.2025 ile 01.03.2025 arası kaç gün?","tr"),/geçersiz/);
  assert.match(practicalAnswer("3 cm 4 cm dikdörtgen köşegeni", "tr"),/5 cm/);
  assert.match(practicalAnswer("Triangle area base 8 cm height 3 cm","en"),/12 cm²/);
  for (const input of ["1 cm 1 m dikdörtgen alanı", "100 W günde 30 saat 5 gün kaç kWh?", "3 gün 2 saat 2 kW kaç kWh?",
    "100 W daily 2 hours for 2.5 days energy", "100 W 1 hour electricity price", "2024-04-15 tarihine kaç iş günü var?"])
    assert.equal(practicalAnswer(input,"tr"),undefined,input);
});

test("The CPU downloader rejects unverified cache entries and incomplete downloads",async t=>{
  const previous=Object.getOwnPropertyDescriptor(globalThis,"caches");
  t.after(()=>{
    if (previous) Object.defineProperty(globalThis,"caches",previous);
    else delete globalThis.caches;
  });
  let writes=0;
  Object.defineProperty(globalThis,"caches",{configurable:true,value:{open:async()=>({
    match:async()=>new Response("bad cache"), put:async()=>{writes++;}
  })}});
  const fetcher=t.mock.method(globalThis,"fetch",async()=>new Response("too short"));
  t.mock.method(globalThis,"setTimeout",fn=>{fn();});
  await assert.rejects(cpuWeights(()=>{}),/incomplete/);
  assert.equal(writes,0);
  assert.equal(fetcher.mock.callCount(),3);
  for (const {arguments:[url,opts]} of fetcher.mock.calls) {
    assert.match(url,/^https:\/\/huggingface\.co\/Qwen\/Qwen2\.5-0\.5B-Instruct-GGUF\/resolve\/[a-f0-9]{40}\//);
    assert.equal(opts.credentials,"omit");
    assert.equal(opts.referrerPolicy,"no-referrer");
  }
});

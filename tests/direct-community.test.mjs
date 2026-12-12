import test from "node:test";
import assert from "node:assert/strict";
import { directAnswer } from "../app/lib/agent-direct.ts";
import { createFastConversationResponse } from "../app/lib/local-ai.ts";
import { matchesPost, draftIssue } from "../app/lib/community-feed.ts";
import { publicTools } from "../app/lib/tools.ts";

const ask = (text, prior) => directAnswer(text,"tr",prior);
test("separate amount, final price and reverse discount, with bounded context", () => {
  const goal = "1200 TL'ye %20 indirim yaparsak ne öderim?";
  assert.match(createFastConversationResponse("tr",goal),/960 TL\nİndirim · 240 TL/);
  assert.match(ask("Peki %25 olsa?",{locale:"tr",goal}).answer,/900 TL/);
  assert.equal(ask("Peki %25?",{locale:"en",goal}),undefined);
  assert.equal(ask("Peki %25?",{locale:"tr",goal:"Merhaba"}),undefined);
  assert.match(ask("800'e yüzde 15 zam gelirse?").answer,/920/);
  assert.match(ask("%20 indirimden sonra 800 TL olan ürünün ilk fiyatı neydi?").answer,/1.000 TL/);
  assert.match(ask("250 liradan 300 liraya çıktı yüzde kaç arttı").answer,/%20 artış/);
  assert.match(ask("0'dan 300'e yüzde kaç artar").answer,/tanımsız/);
  assert.match(ask("1200 TL'ye %20 ve %10 indirim").answer,/Tek tutar/);
  assert.match(ask("%100 indirimle 0 TL olan ürünün ilk fiyatı").answer,/geçerli/);
  assert.match(ask("1000 TL %10 indirim %20 KDV").answer,/ek koşullar/);
  assert.match(ask("1.200 TL %10 indirim").answer,/Binlik/);
  for(const [locale,q] of [["en","20% discount on 1200"],["de","20% Rabatt auf 1200"],["zh","1200 降价 20%"]])
    assert.match(directAnswer(q,locale).answer,/960/);
});

test("ask for missing inputs and resume with a labeled payload only", () => {
  const goal = "İki listeyi karşılaştır";
  assert.match(ask(goal).answer,/Veri:\nA\nB\n---/);
  assert.equal(ask("A\nB\n---\nC",{locale:"tr",goal}),undefined);
  assert.match(ask("Veri:\nA\nB\n---\nB\nC",{locale:"tr",goal}).answer,/Eklenen \(1\)\nC/);
  assert.equal(ask("Veri:\nA\nB",{locale:"tr",goal,intent:"workflow"}),undefined);
  assert.equal(ask("Aynı satırları kaldır:\n001\n001\n1").answer,"001\n1");
  assert.equal(ask("Notlarımdan yapılacakları bul:\nAda raporu gönderecek.\n[x] Ada arayacak.\nCan gelmeyecek.\n[ ] Ara\nTODO: Ara").answer,"☐ Ada raporu gönderecek.\n☐ Ara");
  assert.match(ask("Şu JSON neden hatalı: {\"a\":1,}").answer,/virgül/);
  assert.match(ask("JSON geçerli mi: {\"id\":\"007\"}").answer,/geçerli/);
  assert.match(ask("bu dosyayı düzelt").answer,/ne yapmak/);
  assert.equal(ask("Bu iki PDF dosyasını birleştirmek istemiyorum"),undefined);
});

test("return a real destination for supported file tasks", () => {
  for(const [q,slug] of [["2 pdfi tek dosya yapmak istiyom","pdf-birlestirme"],["PDF böl","pdf-bolme"],["CSV Excel'de tek sütunda açılıyor","csv-ayirac-tespit-araci"],["görselim 3 mb 1 mb altına nasıl indiririm","gorsel-sikistirici"]]) {
    assert.equal(ask(q)?.tool,slug);
    assert.ok(publicTools.some(tool=>tool.slug===slug));
  }
});

test("offline examples and public posts use the same search and moderation rules", () => {
  const post = {title:"JSON çıktısı", body:"Dosya nasıl değişti?", group:"Veri",kind:"question"};
  assert.ok(matchesPost(post,"Ada","degisti #veri cikti","Veri","question"));
  assert.ok(!matchesPost(post,"Ada","ada","","tip"));
  assert.ok(!matchesPost(post,"Ada","","Gizlilik",""));
  assert.equal(draftIssue(post),null);
  assert.equal(draftIssue({...post,group:"user@example.com"}),"private");
  assert.equal(draftIssue({...post,body:"https://example.org"}),"link");
  assert.equal(draftIssue({...post,title:"a"}),"short");
});

import test from "node:test";
import assert from "node:assert/strict";
import {quickScenario} from "../app/lib/agent-scenarios.ts";
import {resolveFastAnswer} from "../app/lib/agent-direct.ts";
import {addsInformation,conversationMove} from "../app/lib/agent-open-talk.ts";
import {isLikelyWorkflowRequest,buildLocalAIMessages} from "../app/lib/local-ai.ts";
import {localNote} from "../app/lib/agent-notes.ts";
import {infer} from "../app/lib/agent-inference.ts";
import {fold} from "../app/lib/search-text.ts";

const turn=(goal,locale="tr")=>({goal,tools:[],locale,intent:"conversation",mode:"fast"});
const ask=(text,history=[],locale="tr")=>resolveFastAnswer(text,locale,history)?.answer??"";

test("comparison chains can reverse a relation and detect ambiguity or cycles",()=>{
  assert.match(ask("İpek Oya'dan kısa. Oya Çınar'dan kısa. En uzun kim?"),/^Çınar/);
  assert.match(ask("Ekin Ada'dan hızlı, Bora Ada'dan hızlı. En hızlı kim?"),/belirlenemiyor/);
  assert.match(ask("A B'den ağır, B C'den ağır, C A'dan ağır. En ağır kim?"),/çeliş/);
  assert.match(ask("Finn is taller than Leo. Leo is taller than Sam. Who is shortest?",[],"en"),/^Sam/);
  assert.match(ask("Mia ist schneller als Max. Max ist schneller als Anna. Wer ist am schnellsten?",[],"de"),/^Mia/);
  assert.match(ask("甲比乙高，乙比丙高。谁最高？",[],"zh"),/^甲/);
  for(const q of ["A B'den uzun, B C'den yaşlı. En uzun kim?","A B'den uzun değil. En uzun kim?","A B'den ağır. En hızlı kim?"])
    assert.equal(quickScenario(q,"tr",[]),undefined);
});

test("membership is directional and independent of the nouns",()=>{
  assert.match(ask("Tüm laleler bitkidir. Boncuk bir laledir. Boncuk bitki midir?"),/^Evet/);
  assert.match(ask("Tüm laleler bitkidir. Boncuk bir bitkidir. Boncuk lale midir?"),/^Hayır/);
  assert.equal(infer("tum laleler bitkidir. boncuk bir laledir. ali bitki midir","tr",[]),undefined);
  assert.match(ask("Bir yarışta beşinciyi geçersem kaçıncı olurum?"),/beşinci|besinci/);
});

test("only extrapolate consistent series and show assumptions",()=>{
  assert.match(ask("5, 9, 13, 17 dizisinde sonraki terim kaç?"),/Olası.*21/);
  assert.match(ask("4, 12, 36 dizisinde sonraki sayı?"),/108/);
  for(const t of ["2, 3, 5, 7 dizisinde sonraki terim", "0, 1, 1 dizisinde sonraki sayı", "4, 12 dizisinde sonraki terim"])
    assert.equal(infer(t,"tr",[]),undefined);
});

test("recover a shape only for adjacent, unambiguous follow-ups",()=>{
  const last=turn("Dikdörtgen 14 cm ve 10 cm, alanı kaç?");
  assert.match(ask("Peki çevresi?",[last]),/48 cm/);
  assert.match(ask("Köşegeni?",[last,turn("Peki çevresi?")]),/17,20/);
  for(const barrier of [turn("Yeni konu"),{...last,tools:["foo"]},{...last,mode:"ai"},{...last,locale:"zh"},{...last,web:{}}])
    assert.equal(quickScenario("Peki çevresi?","tr",[last,barrier]),undefined);
  assert.match(ask("Bir dikdörtgenin alanı 84 cm², kısa kenarı 7 cm. Uzun kenar?"),/12 cm/);
  assert.match(ask("A cube with edge 7 mm, volume?",[],"en"),/343 mm³/);
  assert.match(ask("Bir üçgenin iki açısı 105 ve 75 derece. Üçüncü açı kaç?"),/küçük/);
  for(const q of ["dik kenarları 3 cm ve 4 m olan üçgenin hipotenüsü","karenin kenarı -4 cm. alanı","dikdörtgen alanı 20 m² ve kenarı 3 cm. diğer kenar?"])
    assert.equal(infer(fold(q),"tr",[]),undefined);
});

test("word problems bind the units and operands",()=>{
  const cases=[
    ["Bir sayının dört katının 3 eksiği 29. Sayı kaç?",/8/],
    ["7x - 8 = 13, x kaç?",/3/],
    ["EBOB 54 ve 42",/EBOB = 6/],
    ["15 ve 35'in EKOK değeri?",/EKOK.*105/],
    ["Otobüste 52 kişi var. 9 kişi bindi, 12 yolcu indi. Kaç kişi kaldı?",/49 yolcu/],
    ["Her sepette 7 elma var. 4 sepetten 6 elma alınırsa kaç elma kalır?",/22 elma/],
    ["3 hafta 4 gün kaç gün eder?",/25 d/],
    ["400 gramı 18 TL olan çayın kilosu kaç lira?",/45 TL/],
    ["2023-04-31 geçerli mi?",/Geçersiz.*30 gün/],
    ["2000-02-29 geçerli mi?",/Geçerli/],
    ["Notlarım 32 ve 80. Ağırlıkları %25 ve %75. Ortalama kaç?",/= 68/],
    ["Notlarım 32 ve 80. Ağırlıkları %25 ve %35. Ortalama kaç?",/%100/],
    ["4, 4, 6, 6, 9 sayılarının modu nedir?",/4 · 6/],
    ["6, 3, 9 sayılarının en küçüğü?",/= 3/],
    ["10 kg kütleli cisme 45 N kuvvet uygulanırsa ivmesi?",/4,5 m\/s²/],
    ["3 m/s hızla 4 dakika gidersem kaç metre yol alırım?",/720 m/],
  ];
  for(const [question,expected] of cases) assert.match(ask(question),expected,question);
});

test("recent notes preserve user wording, honor a correction, ignore assistant text and respect boundaries",()=>{
  for(const [lang,initial,update,question] of [
    ["tr","Not al: Ekip rengi = yeşil","Düzeltme: Ekip rengi = açık mavi","Ekip rengi neydi?"],
    ["en","Remember: team color = blue","Update: team color = red","What was team color?"],
    ["de","Merke dir: Teamfarbe = blau","Korrektur: Teamfarbe = rot","Was war Teamfarbe?"],
    ["zh","记住：队色是蓝色","更正：队色是绿色","队色是什么？"]
  ]){
    const log=[turn(initial,lang),turn(update,lang)];
    assert.ok(localNote(initial,lang,[]));
    const answer=localNote(question,lang,log);
    assert.ok(answer?.usedContext && answer.answer.endsWith(update.split(/[=是]/u).at(-1).trim()),lang);
    assert.equal(localNote(question,lang,[...log,{...turn("new",lang),lookup:{}}]),undefined);
    assert.equal(localNote(question,lang,[{...turn("hello",lang),answer:initial}]),undefined);
    assert.equal(localNote(question,lang,log.slice(1)),undefined);
  }
  for(const raw of ["Not al: pinim = 4321","Not al: erişim kodu = 123456789","Remember: password = test","Not al: ad = x@x.com"])
    assert.equal(localNote(raw,"tr",[]),undefined);
});

test("concepts need a matching relation and simple explanations use the relevant topic",()=>{
  const goal="Ses vakumda yayılır mı?";
  assert.match(ask(goal),/tanecik/);
  assert.match(ask("Bir örnek ver",[turn(goal)]),/telsiz/);
  assert.match(ask("Pflanzen atmen auch nachts, warum?",[],"de"),/Zucker/);
  assert.match(ask("为什么冰会浮起来？",[],"zh"),/密度/);
  assert.match(ask("How does water boil?",[],"en"),/pressure/);
  assert.equal(quickScenario("Ses dosyasını MP3 yap","tr",[]),undefined);
});

test("open tasks prefer an actual draft over a repeated prompt",()=>{
  const goal="Eski bir anahtarı konu alan iki cümlelik bir öykü yaz.";
  const draft=conversationMove(goal,"tr");
  assert.match(draft.answer,/anahtarı/);
  assert.ok(addsInformation(goal,draft.answer));
  assert.equal(addsInformation(goal,"Öyküyü yazmak için önce bir konu seçelim. Sonra bitirelim."),false);
  assert.equal(addsInformation(goal,"Kapıyı açtım."),false);
  const messages=buildLocalAIMessages("tr",goal,{},[],false,null,"lite");
  assert.match(messages[0].content,/Tam 2 cümle/);
  assert.doesNotMatch(messages[0].content,/anahtar/);
  for(const q of ["En büyük ortak böleni nasıl bulurum?","Evdeki su kaçağı neye yol açar?","İki kişi koşarsa hangisi kazanır?"])
    assert.equal(isLikelyWorkflowRequest(q),false,q);
  assert.equal(isLikelyWorkflowRequest("CSV dosyasını JSON'a çevir"),true);
});

test("a change of unit stays grounded across a short follow-up",()=>{
  const question=turn("1,5 saat kaç dakika eder?");
  const reply=resolveFastAnswer("Peki saniye olarak?","tr",[question]);
  assert.ok(reply?.usedContext);
  assert.match(reply.answer,/5\.400 s/);
  const missing=conversationMove("4 litre irmik kaç kilogram eder?","tr");
  assert.match(missing.answer,/hacim \(L\) × yoğunluk/);
  assert.ok(missing.exact);
});

test("an attributed source cannot be made up or replaced by a roleplay answer",()=>{
  const reply=conversationMove("Bir kaynak uydurur musun?","tr");
  assert.ok(reply.exact && reply.answer.startsWith("Hayır"));
  const opening=conversationMove("Denizin konuştuğu bir masal için giriş cümlesi yaz.","tr");
  assert.match(opening.answer,/Denizin konuştuğu/u);
});

test("future tense maps to a public city forecast without accepting unknown locations or dates",async()=>{
  const {currentQuery}=await import("../app/lib/agent-current.ts");
  const {searchTopic}=await import("../app/lib/agent-search-intent.ts");
  const forecast=currentQuery(searchTopic("Yarın Bursa'da hava nasıl olacak?"),"tr");
  assert.equal(forecast.city[0],"Bursa");
  assert.equal(forecast.tomorrow,true);
  for(const bad of ["İki hafta sonra Bursa'da hava nasıl olacak?","Bursa Nilüfer sokak hava nasıl olacak?"])
    assert.equal(currentQuery(searchTopic(bad),"tr"),undefined);
});

test("reviewed definitions require a complete match and avoid unrelated keyword hits",async()=>{
  const {referenceAnswer}=await import("../app/lib/local-ai.ts");
  assert.match(referenceAnswer("Yerçekimi nedir?","tr").answer,/kütle/);
  assert.match(referenceAnswer("What is photosynthesis?","en").answer,/light/);
  assert.match(referenceAnswer("CSV ile JSON arasındaki fark nedir?","tr").answer,/CSV/);
  for(const q of ["Fotosentez hızını belirleyen en önemli etken nedir?","Explain API security","Güncel HTTP haberleri nedir?","JSON ile bir örnek yaz"])
    assert.equal(referenceAnswer(q,"tr"),undefined);
});

test("add and subtract compatible dimensions before converting, without adding absolute temperatures",()=>{
  assert.match(ask("3 km ve 200 metre toplam kaç metre?"),/3\.200 m/);
  assert.match(ask("750 ml + 1 litre kaç mililitre?"),/1\.750 ml/);
  assert.match(ask("6 kg minus 400 g in kg",[],"en"),/5\.6 kg/);
  assert.match(ask("Üzüm 70 liradan 63 liraya düşerse yüzde kaç azalır?"),/%10 azalış/);
  assert.match(ask("Gece 22:50'de yattım. Sabah 06:20'de kalktım. Kaç saat uyudum?"),/7 sa 30 dk/);
  for(const q of ["20 °C + 30 °C in °C","25 kg + 30 ml in mg","1 l + 2 l in g"])
    assert.doesNotMatch(ask(q,[],"en"),/\s=\s/);
});

test("triangle and activity planning use the supplied parameters",()=>{
  assert.match(ask("5, 5 ve 6 m kenarlı üçgenin alanı nedir?"),/12 m²/);
  assert.match(ask("3, 4 ve 9 cm kenarlı üçgenin alanı kaç?"),/oluşmaz/);
  assert.equal(conversationMove("Bir kitapçı için dört isim öner.","tr").answer.split("\n").length,4);
  assert.equal(conversationMove("Bir sanat galerisi için iki farklı etkinlik önerisi ver.","tr").answer.split("\n").length,2);
  assert.match(ask("Bir ağ kurma etkinliğinde sohbet başlatmak için ne önerirsin?"),/etkinlik/);
});

test("reading comprehension cites only relevant sentences in the supplied text",async()=>{
  const {passageEvidence}=await import("../app/lib/agent-reasoning.ts");
  for(const [lang,q,expect] of [
    ["tr","Metne göre resim atölyesi nerede? Spor salonu kapalı. Resim atölyesi giriş kattaki mavi odada. Kapanış akşam altıda.","[2] Resim atölyesi giriş kattaki mavi odada."],
    ["en","According to the passage, when will registration start? Doors open at seven. Registration starts at nine.","[2] Registration starts at nine."],
    ["de","Laut dem Text, wann ist der Kurs? Am Montag ist der Kurs. Am Dienstag ist frei.","[1] Am Montag ist der Kurs."],
    ["zh","根据原文，会议在哪里？下午下雨了。会议在图书馆。","[2] 会议在图书馆。"],
  ]){
    const evidence=passageEvidence(q,lang);
    assert.ok(evidence.endsWith(expect),evidence);
  }
  assert.doesNotMatch(passageEvidence("Metne göre 2020 bütçesi nedir? 2024 bütçesi 45 TL.","tr"),/45/);
  assert.equal(passageEvidence("Kütüphane ne zaman açılıyor?","tr"),undefined);
  assert.equal(addsInformation("Denklem ver","Başlangıç denklemi $$ 2x^2 +"),false);
});

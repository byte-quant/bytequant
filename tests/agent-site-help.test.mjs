import assert from "node:assert/strict";
import test from "node:test";
import { directAnswer } from "../app/lib/agent-direct.ts";
import { createFastConversationResponse, compactLocalAIConversationHistory, readLocalAIConversationHistory } from "../app/lib/local-ai.ts";
import { pathFor } from "../app/lib/site.ts";

test("Fast Agent answers Turkish Community questions before entering workflow or model mode", () => {
  for (const prompt of ["Topluluk özelliğini nasıl kullanabilirim?", "Topluluğa nasıl katılırım?", "Toplulukta nasıl paylaşım yaparım?", "topluluk ozelligi ne ise yarar", "Global akış nerede?", "Topluluktaki paylaşımları nereden görebilirim?", "Topluluk özelliği nasıl çalışıyor?"]) {
    const reply = directAnswer(prompt, "tr");
    assert.equal(pathFor("tr", reply.siteDestination), "/topluluk");
    assert.match(reply.answer, /Global akışa bağlan/);
    assert.match(reply.answer, /okumak için profil gerekmez/);
    assert.match(reply.answer, /Taslak hazırlamak yayınlamak değildir/);
    assert.match(reply.answer, /Nostr profilinizi.*“Yayımla”/s);
    assert.match(reply.answer, /Özel taslaklarınızı cihaz arşivinde/);
    assert.equal(createFastConversationResponse("tr", prompt), reply.answer);
  }
});

test("Fast Agent directs Turkish news how-to to real actions, not purported live answers", () => {
  for (const prompt of ["Gündemdeki haberleri nasıl takip edebilirim?", "Güncel haberleri nereden okuyabilirim?", "Gündem bölümünü nasıl kullanırım?", "Haberleri nereden takip edebilirim?", "ByteQuant gündem bölümü nedir?", "Sitenizdeki haberleri nasıl takip edebilirim?", "Gündem nasıl çalışır?"]) {
    const reply = directAnswer(prompt, "tr");
    assert.equal(pathFor("tr", reply.siteDestination), "/guncel");
    assert.match(reply.answer, /kaynak filtresi/);
    assert.match(reply.answer, /Resmî kaynaktan oku/);
    assert.match(reply.answer, /“Kaydet”.*“Kaydedilenler”/);
    assert.match(reply.answer, /yalnızca bu cihazda/);
    assert.doesNotMatch(reply.answer, /Canlı internete|bildirim|abone/);
    assert.equal(createFastConversationResponse("tr", prompt), reply.answer);
  }
});

test("Site help does not intercept external sites, live-news retrieval, automation, or other locales", () => {
  for (const prompt of [
    "Bugünün haberlerini listele.", "Gündemde ne var bugün?", "Discord topluluğunu nasıl açarım?",
    "BBC haberlerini nereden okuyabilirim?", "CSV verisini JSON'a dönüştür: konu,topluluk",
    "Toplulukta paylaş ve sonra listeyi temizle", "Gündemdeki haberleri JSON'a dönüştür",
  ]) assert.equal(directAnswer(prompt, "tr")?.siteDestination, undefined, prompt);
  for (const locale of ["en", "de", "zh"]) {
    assert.equal(directAnswer("Topluluk özelliğini nasıl kullanabilirim?", locale)?.siteDestination, undefined);
    assert.equal(directAnswer("Gündemdeki haberleri nasıl takip edebilirim?", locale)?.siteDestination, undefined);
  }
});

test("history validates the known destination keys and never preserves an arbitrary navigation target", () => {
  const turn = {locale: "tr", goal: "Topluluk nerede?", answer: "topluluk", tools: [], time: 1, intent: "conversation", mode: "fast", siteDestination: "community"};
  assert.deepEqual(readLocalAIConversationHistory(JSON.stringify(compactLocalAIConversationHistory([turn])), "tr"), [turn]);
  assert.deepEqual(readLocalAIConversationHistory(JSON.stringify([{...turn, siteDestination: "https://untrusted.invalid/"}]), "tr"), []);
});

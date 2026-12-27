import assert from "node:assert/strict";
import test from "node:test";
import { publisherUrl, validatedNews } from "../app/lib/validated-news.ts";
import { newsItems } from "../app/lib/generated-news.ts";
import { decideSearch, safeKeywords, containsCredentials } from "../app/lib/agent-search-intent.ts";

test("source labels must match the official HTTPS publisher both in a news card and in a quote", () => {
  const known = validatedNews(newsItems);
  assert.ok(known.length > 0);
  for (const item of known) assert.ok(publisherUrl(item.source, item.url));
  assert.equal(publisherUrl("NASA","https://science.nasa.gov/missions/")?.hostname,"science.nasa.gov");
  for (const [source,url] of [
    ["NASA","https://example.org/"],["NASA","https://www.nist.gov/"],
    ["NIST","http://www.nist.gov/"],["NIST","https://www.nist.gov:8080/"],
    ["NOAA",""], ["unknown","https://www.nasa.gov/"],[null,null],["toString","https://example.org/"],
  ]) assert.equal(publisherUrl(source,url), undefined);
});

test("login and verification prompts never become search topics in any locale", () => {
  for (const text of ["Giriş kodum örnek nedir?", "Doğrulama kodu örnek araştır",
    "Research login code example", "What is PIN ４３２１?", "Recherchiere Zugangscode Beispiel",
    "验证码 １２３４５６ 是什么", "搜索恢复码示例", "What is pass\u200bcode sample?"]) {
    assert.equal(containsCredentials(text),true,text);
    assert.equal(safeKeywords(text),false,text);
    assert.ok(!["explicit","unknown","live"].includes(decideSearch(text,true)?.kind),text);
  }
  for(const q of ["Example ١٢٣٤٥٦", "Example １２３４５６", "Example＠example.org"]) assert.equal(safeKeywords(q),false);
  for(const q of ["Kutup ışıkları", "Pine trees", "Wasserkreislauf", "北极光"]) assert.ok(safeKeywords(q),q);
});

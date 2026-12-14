import { sentenceCount } from "../app/lib/search-text.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { quickRequest, processText } from "../app/lib/quick-work.ts";
import { validatedNews } from "../app/lib/validated-news.ts";
import { locales, pathFor } from "../app/lib/site.ts";
import { fileCheck } from "../app/lib/file-checks.ts";

test("list comparison preserves case and identifiers and removes duplicate rows", () => {
  assert.equal(processText("compare"," 01\r\n01\nA\nb","1\na\nb","en"),"Added (2)\n1\na\n\nRemoved (2)\n01\nA\n\nUnchanged (1)\nb");
  assert.equal(processText("compare", "x", " ", "de"), "");
  assert.equal(processText("clean", "  A\t  B  \n\n\n  C  ", "", "tr"), "A B\n\nC");
});

test("direct commands require a payload and work in all four locales", () => {
  for (const [locale, instruction, task, expected] of [
    ["tr","Listeleri karşılaştır","Görevleri çıkar","Ada raporu gönderecek."],
    ["en","Compare lists","Extract tasks","Ada will send it."],
    ["de","Listen vergleichen","Aufgaben finden","Ada soll den Bericht senden."],
    ["zh","比较列表","提取任务","小林负责发报告。"],
  ]) {
    assert.equal(quickRequest(instruction,locale),undefined);
    assert.equal(quickRequest(instruction + ":\nA\n---\nB",locale),processText("compare","A","B",locale));
    assert.equal(quickRequest(task + "：\n...\n" + expected + "\n[ ] ABC",locale),"☐ " + expected + "\n☐ ABC");
    assert.equal(quickRequest("hello: " + expected,locale),undefined);
  }
});

test("homepage and feed reject off-source and repeated news", () => {
  const item = {id:"1", title:"Solar observations", source:"NASA", url:"https://www.nasa.gov/a", date:"2026-01-01", sourceSummary:"Example"};
  assert.deepEqual(validatedNews([{...item,url:"https://example.org/"},item,{...item,id:"2",title:"Second title",url:item.url+"#news"}]),[item]);
});

test("the seven entry points keep one main title and accessible local actions in every locale", async () => {
  for (const locale of locales) {
    for (const [key, marker] of Object.entries({ home:"desk-quick", tools:"desk-category", blog:"desk-reading", agent:"agent-conversation-welcome", community:"question-draft", news:'data-news-note="editorial"', workstation:"workstation-launch-button" })) {
      const html = (await readFile("out" + pathFor(locale,key).replace(/\/$/,"") + "/index.html","utf8")).replace(/<script\b[\s\S]*?<\/script>/gi,"");
      assert.equal(html.match(/<h1\b/g)?.length,1,key);
      assert.ok(html.includes(marker), locale + " " + key);
      if (key === "home") {
        assert.ok(html.indexOf("desk-quick") < html.indexOf('id="experiments"'));
        assert.ok(html.includes('class="desk-cases"') || html.includes("container desk-cases"));
      }
    }
    for (const slug of ["pdf-birlestirme","pdf-bolme","csv-inceleyici","json-csv-donusturucu","gorsel-sikistirici","metin-farki-diff"]) assert.ok(fileCheck(slug,locale).length > 30);
  }
});

test("measure revision examples with full-width punctuation, decimals and final fragments", () => {
  assert.equal(sentenceCount("选择文件。核对预览。点击提交。"),3);
  assert.equal(sentenceCount("Dosyayı seçin. Önizlemeyi kontrol edin. Gönder düğmesine basın."),3);
  assert.equal(sentenceCount("Version 1.2 is ready! Next step"),2);
});

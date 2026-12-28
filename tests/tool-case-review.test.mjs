import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {fieldLessons} from "../app/lib/field-lessons.ts";
import {practiceQuestions} from "../app/lib/practice-questions.ts";
import {toolExampleReviewDate} from "../app/lib/editorial-release.ts";
import {publicTools} from "../app/lib/tools.ts";
import {problems} from "../app/lib/reasoning-problems.ts";

const cases = [
  "yaml-json-donusturucu",
  "prompt-sablon-degisken-doldurucu",
  "yerel-metin-ozetleyici",
  "prompt-sinirlandirici-ayirici",
  "seo-slug-olusturucu",
  "gorsel-boyutlandirici",
  "birim-donusturucu",
  "tarih-farki-hesaplayici",
  "json-schema-olusturucu",
  "metin-temizleyici"
];
for(const locale of ["tr","en","de","zh"]) {
  test("The ten reviewed tasks ship independent cases and exercises · "+locale,()=>{
    const paragraphs=new Set();
    for(const key of cases){
      const [title,example,check]=fieldLessons[key][locale];
      const html=readFileSync(new URL("../out/"+(locale==="tr"?"araclar":locale+"/tools")+"/"+key+"/index.html",import.meta.url),"utf8");
      assert.ok(html.includes(title),key);
      const steps=publicTools.find(tool=>tool.slug===key).steps[locale];
      assert.equal(steps.length,3);
      assert.doesNotMatch(steps.join(" "),/Lokale Verarbeitung starten|Prüfen Sie danach Folgendes|运行设备端处理|验收检查：/u);
      if(key==="prompt-sinirlandirici-ayirici") assert.doesNotMatch(steps.join(" "),/INI-/u);
      assert.equal(toolExampleReviewDate(key),"2026-12-21");
      assert.equal(Object.values(practiceQuestions).filter(q=>q[locale]===practiceQuestions[key][locale]).length,1);
      assert.notEqual(problems[key][1],problems[key][2]);
      for (const text of [title,example,check]) {
        assert.ok(text && !paragraphs.has(text),key);
        paragraphs.add(text);
      }
    }
    const input=fieldLessons["yerel-metin-ozetleyici"][locale][1].match(/[“„]([^”“]+)[”“]/u)[1];
    assert.ok(input.length>=80);
    assert.equal(input.match(/[.。]/gu).length,3);
  });
}

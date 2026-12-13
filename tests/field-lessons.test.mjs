import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { fieldLessons } from "../app/lib/field-lessons.ts";
import { publicTools } from "../app/lib/tools.ts";
import { toolPath } from "../app/lib/site.ts";

test("case studies belong to published tools and appear in all four static versions",()=>{
  const bodies=new Set();
  for(const [slug,translations] of Object.entries(fieldLessons)){
    assert.ok(publicTools.some(t=>t.slug===slug),slug);
    for(const locale of ["tr","en","de","zh"]){
      const [title,...paragraphs]=translations[locale];
      const page=readFileSync("out"+toolPath(locale,slug).replace(/\/$/,"")+"/index.html","utf8").split("</main>")[0];
      const article=page.match(/<article class="case-reading">([\s\S]*?)<\/article>/)?.[1];
      assert.ok(article && title.trim() && paragraphs.length,slug+"/"+locale);
      for(const part of [title,...paragraphs]){
        assert.ok(part.trim() && !bodies.has(part),part);
        bodies.add(part);
        const escaped=part.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#x27;");
        assert.ok(article.includes(escaped),slug+"/"+locale+": "+part.slice(0,50));
      }
    }
  }
});

test("examples preserve invisible characters and distinguish percent encoding",()=>{
  for(const [input,expected] of [["A","QQ=="],["A ","QSA="],["A\n","QQo="],["A\r\n","QQ0K"],["Ç","w4c="],["ABC","QUJD"]]){
    assert.equal(Buffer.from(input).toString("base64"),expected);
    assert.ok(fieldLessons["base64-kodlayici"].tr.join(" ").includes(expected));
  }
  assert.equal(encodeURIComponent("C# & F"),"C%23%20%26%20F");
  assert.equal(encodeURIComponent("%23"),"%2523");
});

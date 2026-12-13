import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("tool pages expose visible answer-first content that matches richer structured data", async () => {
  const source = await read("app/components/ToolPage.tsx");
  assert.match(source, /"@type": "WebPage"/);
  assert.match(source, /mainEntity: \{ "@id": `\$\{pageUrl\}#application` \}/);
  assert.match(source, /mainEntityOfPage: \{ "@id": `\$\{pageUrl\}#page` \}/);
  assert.match(source, /className="container tool-answer-card"/);
  assert.match(source, /id="tool-workbench"/);
  assert.match(source, /id="how-to"/);
  const editorial = await read("app/components/ToolEditorialReview.tsx");
  assert.match(editorial, /id="tool-faq"/);
  assert.match(source,/faq=\{faq\}/);
  assert.match(source,/mainEntity: faq\.map/);
  assert.match(editorial,/faq\.slice/);
});

test("home discovery schema stays useful without serializing the full catalog twice", async () => {
  const [source, library] = await Promise.all([read("app/components/HomePage.tsx"), read("app/components/ToolLibraryPage.tsx")]);
  assert.match(source, /"@type": "CollectionPage"/);
  assert.match(source, /"@type": "ItemList"/);
  assert.match(source, /"@type": "FAQPage"/);
  assert.match(source, /numberOfItems: featuredTools\.length/);
  assert.match(library, /numberOfItems: publicTools\.length/);
  assert.doesNotMatch(source, /featureList:[^\n]+\.\.\.tools\.map/);
});

test("review dates are synchronized across sitemap, visible tools, and schema", async () => {
  const [review, sitemap, toolPage, experience] = await Promise.all([
    read("app/lib/content-review.ts"),
    read("app/sitemap.ts"),
    read("app/components/ToolPage.tsx"),
    read("app/components/ToolExperience.tsx"),
  ]);
  assert.match(review, /CONTENT_REVIEW_DATE = "2026-08-24"/);
  assert.match(sitemap, /CONTENT_REVIEW_DATE_TIME/);
  assert.equal(toolPage.match(/dateModified: schemaDate\(toolPageDate\(tool.slug\)\)/g)?.length, 2, "WebPage and WebApplication must use the same update date");
  assert.match(experience, /dateTime=\{toolPageDate\(slug\)\}/);
  assert.match(toolPage, /schemaDate\(toolPageDate\(tool.slug\)\)/);
});

test("progressive Three.js scene adapts by page and pauses in hidden tabs", async () => {
  const [scene, styles] = await Promise.all([
    read("app/components/AmbientScene.tsx"),
    read("app/globals.css"),
  ]);
  for (const mode of ["tools", "agent", "workstation", "community", "updates", "editorial"]) assert.match(scene, new RegExp(`${mode}:`));
  assert.match(scene, /document\.addEventListener\("visibilitychange"/);
  assert.match(scene, /document\.removeEventListener\("visibilitychange"/);
  assert.match(scene, /canvas\.dataset\.scene = mode/);
  assert.match(styles, /Release 4\.8: answer-first tool pages/);
  assert.match(styles, /prefers-reduced-motion:reduce/);
});

test("llms discovery file states canonical, locale, and claim boundaries", async () => {
  const source = await read("public/llms.txt");
  assert.match(source, /Navigation and new learning-guide update: 2026-12-12/);
  assert.match(source, /Authoritative discovery and citation rules/);
  assert.match(source, /Canonical HTML is the source of truth/);
  assert.match(source, /does not assert ratings/);
});

test("German and Chinese guide indexes publish their own social URL and locale", async () => {
  const [german, chinese] = await Promise.all([
    read("app/de/blog/page.tsx"),
    read("app/zh/blog/page.tsx"),
  ]);
  assert.match(german, /localizedSocialMetadata\("de", title, description, "\/de\/blog"\)/);
  assert.match(chinese, /localizedSocialMetadata\("zh", title, description, "\/zh\/blog"\)/);
});

test("tool questions are specific across the catalog and preserve literal markup",async()=>{
  const {publicTools}=await import("../app/lib/tools.ts");
  const {toolQuestions}=await import("../app/lib/tool-questions.ts");
  for(const locale of ["tr","en","de","zh"]){
    const questions=new Set();
    for(const {slug} of publicTools){
      const entries=toolQuestions(slug,locale);
      assert.ok(entries.length);
      for(const [question,answer] of entries){
        assert.ok(question.trim() && answer.trim(),slug);
        assert.ok(!questions.has(question),slug);
        questions.add(question);
      }
    }
    assert.match(toolQuestions("html-varlik-kodlayici",locale).at(-1)[0],/&lt;i&gt;/);
  }
});

test("all public model notices identify original licenses and download packages",async()=>{
  for(const lang of ["","en/","de/","zh/"]){
    for(const path of lang?["agent","about","privacy","faq"]:["ajan","hakkimizda","gizlilik-politikasi","sss"]){
      const html=(await read("out/"+lang+path+"/index.html")).split("</main>")[0];
      assert.match(html,/Apache-2\.0/);
      assert.doesNotMatch(html,/Qwen ?3(?!\.5)/);
      for(const size of ["0.8B","2B","4B"]){
        assert.ok(html.includes("Qwen/Qwen3.5-"+size+"/blob/main/LICENSE"));
        assert.ok(html.includes("mlc-ai/Qwen3.5-"+size+"-q4f16_1-MLC"));
      }
    }
  }
});

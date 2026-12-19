import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { practiceQuestions } from "../app/lib/practice-questions.ts";
import { problems } from "../app/lib/reasoning-problems.ts";
import { toolQuestions } from "../app/lib/tool-questions.ts";
import { locales } from "../app/lib/site.ts";
import { publicTools } from "../app/lib/tools.ts";

test("every interactive exercise has a localized question, choice of answers and working solution link", () => {
  assert.deepEqual(Object.keys(practiceQuestions).sort(), publicTools.map(t => t.slug).sort());
  for (const {slug} of publicTools) {
    const [exercise] = problems[slug];
    for (const locale of locales) {
      const dir = (locale === "tr" ? "araclar/" : locale + "/tools/") + slug;
      const page = readFileSync(new URL("../out/" + dir + "/index.html", import.meta.url), "utf8");
      const entries = toolQuestions(slug, locale);
      const prompt = practiceQuestions[slug][locale];
      assert.match(prompt, /[?？]$/, dir);
      assert.equal(entries.at(-1)[0], prompt+" "+exercise, dir);
      const section = page.match(/<fieldset class="reason-check">([\s\S]*?)<\/fieldset>/)?.[1];
      assert.ok(section, dir);
      assert.equal(section.match(/aria-pressed="false"/g)?.length, 2, dir);
      assert.ok(section.includes('<details id="answer-' + entries.length + '"'), dir);
      assert.ok(section.includes('role="status"'),dir);
    }
  }
});

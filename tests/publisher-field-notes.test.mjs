import test from "node:test";
import assert from "node:assert/strict";
import { toolQuestions } from "../app/lib/tool-questions.ts";
import { guideModified, guideSections } from "../app/lib/guide-cases.ts";
import { toolExampleReviewDate, toolPageDate } from "../app/lib/editorial-release.ts";
import notes from "../app/lib/guide-field-notes.json" with { type: "json" };
import diagnoses from "../app/lib/tool-diagnostics.json" with { type: "json" };
import { firstChange } from "../app/lib/run-difference.ts";
import { loanCost } from "../app/lib/loan-cost.ts";
import { practiceIndex } from "../app/lib/related-practice.ts";
import { taskChoices } from "../app/lib/task-checks.ts";
import { publicTools } from "../app/lib/tools.ts";
import { adFreeRoute } from "../app/lib/publisher-routes.ts";
import { inlineMarkdown } from "../app/lib/markdown-inline.ts";

test("localized diagnoses lead with distinct questions and retain the practice task", () => {
  const questions = new Set(), answers = new Set();
  for (const [slug, versions] of Object.entries(diagnoses)) {
    assert.ok(publicTools.some(t => t.slug === slug), slug);
    for (const [locale, [q, ...parts]] of Object.entries(versions)) {
      const entries = toolQuestions(slug, locale);
      assert.ok(entries.length >= 2);
      const answer = parts.join("\n\n");
      assert.deepEqual(entries[0], [q, answer]);
      assert.equal(answer.split("\x60").length % 2, 1, q);
      assert.ok(!questions.has(q), q);
      assert.ok(!answers.has(answer), q);
      questions.add(q);
      answers.add(answer);
    }
  }
  assert.ok(questions.size >= 204);
});

test("field notes add a final chapter only to the matching guide edition", () => {
  const headings = new Set();
  for (const [slug, versions] of Object.entries(notes)) {
    for (const [locale, [heading, ...paragraphs]] of Object.entries(versions)) {
      assert.deepEqual(guideSections(slug, locale, []).at(-1), {heading, paragraphs});
      assert.ok(!headings.has(heading), heading);
      headings.add(heading);
      assert.ok(guideModified(slug, locale, "2026-12-01") >= "2026-12-28");
      assert.equal(guideModified(slug, locale, "2027-01-01"), "2027-01-01");
    }
  }
  assert.ok(headings.size >= 46);
});

test("practice links stay in the task group and do not concentrate on the same few tools", () => {
  const links = practiceIndex(publicTools), hits = new Map();
  for (const tool of publicTools) {
    const options = links.get(tool.slug);
    const allowed = taskChoices(tool, publicTools).adjacent.map(t => t.slug);
    assert.ok(options.length >= 3 && options.length <= 4, tool.slug);
    assert.equal(new Set(options.map(t => t.slug)).size, options.length);
    assert.ok(toolPageDate(tool.slug) >= toolExampleReviewDate(tool.slug));
    for (const {slug} of options) {
      assert.notEqual(slug, tool.slug);
      assert.ok(allowed.includes(slug));
      hits.set(slug, (hits.get(slug) ?? 0) + 1);
      assert.ok(hits.get(slug) <= 5);
    }
  }
});

test("a missing line is distinct from a blank line and excerpts preserve supplementary characters", () => {
  assert.equal(firstChange("a", "a"), null);
  assert.deepEqual(firstChange("a\n", "a"), {line:2, a:'""', b:null});
  const diff = firstChange("a\n\t🍋", "a\n\t🍎");
  assert.equal(diff.line, 2);
  assert.equal(JSON.parse(diff.a), "\t🍋");
  assert.equal(JSON.parse(diff.b), "\t🍎");
});

test("fixed payment handles zero and small rates, with a single upfront fee", () => {
  assert.deepEqual(loanCost(1200,0,12,30), {payment:100, interest:0, total:1230, monthlyRate:0});
  assert.ok(Math.abs(loanCost(1200,1e-13,12,0).total - 1200) < 1e-8);
  assert.ok(Math.abs(loanCost(1000,2,1,5).total - 1025) < 1e-8);
  for (const input of [[100,0,1.5,0],[0,1,1,0],[1,1,601,0],[1,-1,1,0],[1,1,1,-1],[Infinity,1,1,0]]) {
    assert.equal(loanCost(...input), null);
  }
});

test("unreviewed, interactive and fallback routes stay ad-free", () => {
  for (const path of ["/ajan/", "/zh/agent", "/de/community/index.html", "/topluluk/?q=1", "/en/updates/", "/workspace", "/is-istasyonu/", "/404.html"]) {
    assert.ok(adFreeRoute(path), path);
  }
  for (const path of ["/","/en/tools/","/blog/","/de/tools/gpa-cevirici/"]) assert.ok(!adFreeRoute(path));
});

test("inline markdown respects code boundaries, plain text, and URL characters", () => {
  assert.equal(inlineMarkdown("\x60**a** <x>\x60"), "<code>**a** &lt;x&gt;</code>");
  assert.equal(inlineMarkdown("[**doc**](https://example.org/a_b_c?x=1&y=2)"),
    '<a href="https://example.org/a_b_c?x=1&amp;y=2" rel="noopener noreferrer"><strong>doc</strong></a>');
  assert.ok(!inlineMarkdown("[link](https://user@example.org/read)").includes("<a "));
  assert.ok(!inlineMarkdown("[link](mailto:info@example.org%0A)").includes("<a "));
});

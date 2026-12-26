import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { publicTools } from "../app/lib/tools.ts";
import { getToolGuidanceDetails } from "../app/lib/tool-guidance.ts";
import { createAgentPlan } from "../app/lib/agent-core.ts";
import { AGENT_VERSION } from "../app/lib/agent-session.ts";

const source = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("ByteQuant AI 8.0.1 keeps the complete catalog available to natural-language routing", () => {
  assert.equal(AGENT_VERSION, "ByteQuant AI 8.0.1");
  assert.equal(publicTools.length, 342);
  const examples = [
    ["Fotoğrafları tek bir PDF dosyası yap", "tr", "gorselden-pdf"],
    ["Format and validate this JSON", "en", "json-bicimlendirici"],
    ["JWT dekodieren und Zeitangaben prüfen", "de", "jwt-decoder"],
    ["把 CSV 转换成 JSON", "zh", "json-csv-donusturucu"],
  ];
  for (const [goal, locale, slug] of examples) {
    const plan = createAgentPlan(goal, publicTools, locale);
    assert.equal(plan.steps[0]?.toolSlug, slug, `${locale}: ${goal}`);
  }
});

test("all 342 tool pages receive a localized input, method, output, verification, and boundary contract", () => {
  for (const tool of publicTools) {
    const guidance = getToolGuidanceDetails(tool);
    for (const locale of ["tr", "en", "de", "zh"]) {
      for (const field of ["input", "method", "output", "verification", "boundary"]) {
        const minimumLength = locale === "zh" ? 12 : 24;
        assert.ok(
          guidance[field][locale].trim().length >= minimumLength,
          `${tool.slug}/${locale}: thin ${field}`,
        );
      }
    }
  }
});

test("the published tool review and runtime families improve every workbench without replacing it", async () => {
  const [page, brief, workbench, css] = await Promise.all([
    source("app/components/ToolPage.tsx"),
    source("app/components/ToolEditorialReview.tsx"),
    source("app/components/ToolWorkbench.tsx"),
    source("app/globals.css"),
  ]);
  assert.match(page, /data-input-output-contract="guided-v4"/);
  assert.match(page, /<ToolWorkbench[\s\S]*<ToolEditorialReview/);
  assert.match(page, /data-input-profile=\{guidance\.input\[locale\]\}/);
  assert.match(brief, /demo\.input\.map/);
  assert.match(brief, /demo\.output/);
  assert.match(brief, /guidance\.boundary\[locale\]/);
  assert.match(brief, /tool\.steps\[locale\]/);
  assert.match(brief, /<details className="task-demo"/);
  assert.match(workbench, /data-input-experience=\{experience\}/);
  assert.match(workbench, /tool-runtime-\$\{experience\}/);
  assert.match(css, /\.task-demo/);
  assert.match(css, /\.tool-runtime-anchor textarea/);
  assert.match(css, /\.tool-runtime-structured/);
  assert.match(css, /\.tool-runtime-guided/);
});

import { AGENT_VERSION } from "../app/lib/agent-session.ts";
import { publicTools } from "../app/lib/tools.ts";
import { guideTopics } from "../app/lib/guide-topics.ts";
import { posts } from "../app/lib/posts.ts";
import { percentageReport, readAmounts } from "../app/lib/percentage.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { experiments, measure, parseExperiment } from "../app/lib/experiments.ts";
import { fold } from "../app/lib/search-text.ts";
import { locales, pathFor, toolPath, postPath } from "../app/lib/site.ts";

test("experiments separate setup, points and relative change, and slow majorities", () => {
  assert.equal(measure("speed", 1200, 400).result, 20);
  assert.equal(measure("speed", 0, 400).result, 50);
  assert.equal(measure("speed", 0, 0).result, 100);
  assert.equal(measure("rate", 40, 50).result, 25);
  assert.equal(measure("rate", 50, 40).result, -20);
  assert.equal(measure("rate", 0, 50).result, null);
  assert.equal(measure("delay", 900, 1).a, 272);
  assert.equal(measure("delay", 900, 2).b, 120);
  assert.equal(measure("delay", 900, 3).b, 900);
});

test("sharing accepts only known experiments with valid slider positions", () => {
  for (const [kind, { initial }] of Object.entries(experiments))
    assert.deepEqual(parseExperiment("#lab-" + kind + "-" + initial.join("-")), { kind, values: initial });
  for (const bad of ["#lab-speed-25-400", "#lab-delay-10-4", "#lab-rate-0-101", "#lab-other-0-0", "#lab-delay-900-1&x"])
    assert.equal(parseExperiment(bad), undefined);
  assert.equal(fold("HIZLI ÖLÇÜM İÇİN"), "hizli olcum icin");
  assert.equal(fold("Straße Über"), "strasse uber");
  assert.equal(fold("平均值"), "平均值");
});

test("each locale links the server-rendered lab to its guide and calculator", async () => {
  const body = async (path) => (await readFile("out" + path.replace(/\/$/, "") + "/index.html", "utf8")).replace(/<script\b[\s\S]*?<\/script>/gi, "");
  for (const locale of locales) {
    const home = await body(pathFor(locale, "home"));
    assert.match(home, /class="lab-readout"/);
    assert.match(home, /2000 − 1600/);
    for (const kind of ["rate", "delay", "speed"]) {
      const { guide, tool } = experiments[kind];
      const article = await body(postPath(locale, guide));
      assert.match(article, /class="bq-lab embedded-lab"/);
      assert.ok(article.includes(toolPath(locale, tool)));
      const calculator = await body(toolPath(locale, tool));
      assert.match(calculator, /class="bq-lab embedded-lab"/);
      if (kind !== "speed") assert.ok(calculator.includes(postPath(locale, guide)));
    }
  }
});

test("rate fields and legacy handoffs use the same percentage calculation", () => {
  assert.deepEqual(readAmounts('{"old":40,"next":50}'), { old:"40", new:"50" });
  assert.equal(percentageReport("old=40\nnew=50", false, "tr").lines.length, 2);
  assert.match(percentageReport("old=40\nnew=50", true, "tr").lines[2], /puan farkı = 10/);
  assert.match(percentageReport("old=40,5\nnew=81", false, "de").lines[1], /100%/);
  assert.match(percentageReport("part=45\nwhole=180", false, "zh").lines[0], /25%/);
  assert.match(percentageReport("base=240\nrate=12.5", false, "en").lines[0], /270/);
  assert.match(percentageReport("old=0\nnew=5", false, "en").lines[1], /undefined/);
  for (const bad of ["old=5\nnew=", "old=4\nold=5\nnew=6", "old=1,2,3\nnew=0", "part=5", "abc"])
    assert.ok(percentageReport(bad, false, "en").error);
});

test("every guide is discoverable under a short list of subject filters", () => {
  for (const locale of locales) {
    const topics = posts.map(post => guideTopics(post, locale));
    assert.ok(topics.every(group => group.length > 0));
    assert.ok(new Set(topics.flat()).size <= 10);
  }
});

test("discovery documents identify the shipped agent and tool collection", async () => {
  for (const file of ["README.md", "public/llms.txt"]) {
    const text = await readFile(file, "utf8");
    assert.ok(text.includes(AGENT_VERSION));
    assert.ok(text.includes(publicTools.length + " distinct"));
    assert.ok(text.includes(experiments.rate.guide));
  }
});

test("main pushes and daily updates share one checked deployment pipeline", async () => {
  const push = await readFile(".github/workflows/publish.yml", "utf8");
  const deploy = await readFile(".github/workflows/deploy.yml", "utf8");
  assert.match(push, /push:\s+branches: \[main\]/);
  assert.match(push, /uses: \.\/\.github\/workflows\/deploy\.yml/);
  assert.doesNotMatch(push, /schedule:|secrets:|pull_request/);
  assert.match(deploy, /workflow_call:/);
  assert.match(deploy, /schedule:/);
  assert.doesNotMatch(deploy, /^  push:/m);
  assert.match(deploy, /needs: build/);
});

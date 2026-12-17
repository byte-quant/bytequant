import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FrontierWorkbench, runFrontierTool } from "../app/components/FrontierWorkbenches.tsx";

const plan = (tasks, locale, minutes = 5) =>
  runFrontierTool("zaman-bloklama-plani", ["09:00", ...tasks].join("\n"), `break=${minutes}`, "default", locale);

for (const [locale, pause] of Object.entries({ tr: "5 dk mola", en: "5m break", de: "5 Min. Pause", zh: "5 分钟休息" })) {
  test(`time blocks show the actual gap and no transition after the final task (${locale})`, async () => {
    const { output, metrics } = await plan(["A|25|1", "B|25|2"], locale);
    assert.deepEqual(output.split("\n").slice(2), [
      `| 09:00 | 09:25 | A | 1 | ${pause} |`,
      "| 09:30 | 09:55 | B | 2 | — |",
    ]);
    assert.deepEqual(metrics.map(([, value]) => value), [2, "09:55"]);
  });
}

test("one task has no trailing gap; multiple tasks keep every intermediate gap", async () => {
  const single = await plan(["A|25|1"], "en");
  assert.equal(single.output.split("\n").at(-1), "| 09:00 | 09:25 | A | 1 | — |");
  assert.deepEqual(single.metrics, [["Blocks", 1], ["Ends", "09:25"]]);

  const multiple = await plan(["A|10|1", "B|15|2", "C|20|3"], "en", 8);
  assert.deepEqual(multiple.output.split("\n").slice(2), [
    "| 09:00 | 09:10 | A | 1 | 8m break |",
    "| 09:18 | 09:33 | B | 2 | 8m break |",
    "| 09:41 | 10:01 | C | 3 | — |",
  ]);
  assert.deepEqual(multiple.metrics, [["Blocks", 3], ["Ends", "10:01"]]);
});

const inputLabels = {
  tr: "Zaman Bloklama Planı · İşlenecek veri",
  en: "Time-Blocking Planner · Data to process",
  de: "Zeitblock-Planer · Zu verarbeitende Daten",
  zh: "时间分块规划器 · 待处理数据",
};

for (const [locale, label] of Object.entries(inputLabels)) {
  test(`time block planner associates its visible input label and instructions (${locale})`, () => {
    const markup = renderToStaticMarkup(createElement(FrontierWorkbench, { slug: "zaman-bloklama-plani", locale }));
    const field = markup.match(/<textarea\b[^>]*data-agent-key="input"[^>]*>/u)?.[0];
    assert.ok(field);
    const labelId = field.match(/aria-labelledby="([^"]+)"/u)?.[1];
    assert.ok(labelId, "primary input has an accessible label reference");
    assert.ok(markup.includes(`<span id="${labelId}">${label}</span>`));
    assert.match(field, /aria-describedby="zaman-bloklama-plani-input-format"/u);
  });
}

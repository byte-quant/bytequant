import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FrontierWorkbench, runFrontierTool } from "../app/components/FrontierWorkbenches.tsx";
import { focusPlanningFixtures as sample, focusPlanningSlug } from "../app/lib/focus-planning-guide.ts";
import { getLocalizedGuide } from "../app/lib/localized-guides.ts";
import { getPost } from "../app/lib/posts.ts";

const controls = {
  tr: { raw: "Ham metin", primary: "İşlenecek veri", secondary: "Karşılaştırma veya kurallar" },
  en: { raw: "Raw text", primary: "Data to process", secondary: "Comparison or rules" },
  de: { raw: "Rohtext", primary: "Zu verarbeitende Daten", secondary: "Vergleich oder Regeln" },
  zh: { raw: "原始文本", primary: "待处理数据", secondary: "对照内容或规则" },
};
const renderTool = (slug, locale) => renderToStaticMarkup(React.createElement(FrontierWorkbench, { slug, locale }));
const matchButton = (html, label) => assert.ok(html.includes(`aria-pressed="false">${label}</button>`));

const locales = ["tr", "en", "de", "zh"];
const metric = (result, index) => result.metrics[index][1];
const process = (slug, rows, locale, second = "") => runFrontierTool(slug, rows.join("\n"), second, "default", locale);

for (const locale of locales) {
  test(`focus-planning guide retains tested outcomes (${locale})`, async () => {
    const guide = ["tr", "en"].includes(locale) ? getPost(focusPlanningSlug).sections[locale] : getLocalizedGuide(focusPlanningSlug).copy[locale].sections;
    assert.equal(guide.length, 6);
    const { raw, primary, secondary } = controls[locale];
    const blockUi = renderTool("zaman-bloklama-plani", locale);
    for (const label of [primary, secondary]) {
      assert.ok(guide[1].paragraphs[0].includes(label));
      assert.ok(blockUi.includes(label));
    }
    for (const [index, slug] of [
      [2, "pomodoro-oturum-planlayici"],
      [3, "etkinlik-kontrol-listesi-olusturucu"],
      [4, "toplanti-maliyeti-hesaplayici"],
    ]) {
      assert.ok(guide[index].paragraphs[0].includes(raw));
      matchButton(renderTool(slug, locale), raw);
    }
    assert.deepEqual(guide.slice(1, 5).map((section) => section.bullets), [sample.blocks.input, sample.pomodoro, sample.checklist, sample.meeting]);
    const blocks = await process("zaman-bloklama-plani", sample.blocks.input, locale, sample.blocks.settings);
    assert.equal(metric(blocks, 0), 2);
    assert.equal(metric(blocks, 1), "09:55");
    // Check scheduled times, not the display label in the last row's transition cell.
    const timeRows = [...blocks.output.matchAll(/^\| (\d{2}:\d{2}) \| (\d{2}:\d{2}) \| ([AB]) \|/gm)]
      .map((match) => match.slice(1, 4));
    assert.deepEqual(timeRows, [["09:00", "09:25", "A"], ["09:30", "09:55", "B"]]);
    const minutes = (clock) => clock.split(":").map(Number).reduce((hour, minute) => hour * 60 + minute);
    assert.equal(minutes(timeRows[1][0]) - minutes(timeRows[0][1]), 5);
    assert.equal(minutes(timeRows[1][1]) - minutes(timeRows[0][0]), 55);
    const focus = await process("pomodoro-oturum-planlayici", sample.pomodoro, locale);
    assert.equal(metric(focus, 0), 6);
    assert.equal(metric(focus, 1), "12:05");
    assert.match(focus.output, /10:55.*11:10/);
    const checklist = await process("etkinlik-kontrol-listesi-olusturucu", sample.checklist, locale);
    assert.equal(metric(checklist, 1), 0);
    assert.ok(checklist.output.indexOf("2027-01-11") < checklist.output.indexOf("2027-01-12"));
    const missingOwner = await process("etkinlik-kontrol-listesi-olusturucu", ["B|2027-01-12|", sample.checklist[1]], locale);
    assert.equal(metric(missingOwner, 1), 1);
    const meeting = await process("toplanti-maliyeti-hesaplayici", sample.meeting, locale);
    assert.equal(metric(meeting, 1), "60");
    const withoutPrep = await process("toplanti-maliyeti-hesaplayici", sample.meeting.filter((setting) => !setting.startsWith("preparationMinutes=")), locale);
    assert.equal(metric(withoutPrep, 1), "45");
  });
}

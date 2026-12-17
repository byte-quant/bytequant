import assert from "node:assert/strict";
import test from "node:test";
import { fieldsFor, runEssentialTool } from "../app/components/EssentialWorkbenches.tsx";
import { getTool } from "../app/lib/tools.ts";

const slug = "zaman-dilimi-toplanti-planlayici";
const demo = Object.fromEntries(fieldsFor(slug).map(f => [f.key, f.demo]));
const daylight = { tr: /Yaz saati/, en: /daylight-saving/, de: /Sommerzeit/, zh: /夏令时/ };

test("fixed-offset meeting dates are independent of the device zone in all four languages", async () => {
  const previous = process.env.TZ;
  try {
    for (const [zone, summerOffset] of [["UTC", 0], ["Europe/Istanbul", -180], ["America/New_York", 240]]) {
      process.env.TZ = zone;
      assert.equal(new Date("2026-07-28T12:00Z").getTimezoneOffset(), summerOffset, zone);
      for (const [locale, warning] of Object.entries(daylight)) {
        const run = async (values) => (await runEssentialTool(slug, values, locale)).text;
        const output = await run(demo);
        assert.equal(output.split("\n\n")[0], "UTC+00:00: 2026-07-28 11:00\nUTC+02:00: 2026-07-28 13:00\nUTC+08:00: 2026-07-28 19:00");
        assert.match(output, warning);
        for (const [datetime, source, targets, expected] of [
          ["2026-01-01 00:15", "+05:45", "-03:30,+05:45", "UTC-03:30: 2025-12-31 15:00\nUTC+05:45: 2026-01-01 00:15"],
          ["2024-02-29T23:30:59.5", "-03:30", "+05:45", "UTC+05:45: 2024-03-01 08:45"],
          ["2026-03-08T02:30", "+00:00", "+00:00", "UTC+00:00: 2026-03-08 02:30"],
          ["2026-11-01T01:30", "-04:00", "+00:00", "UTC+00:00: 2026-11-01 05:30"],
          ["2026-11-01T01:30", "-05:00", "+00:00", "UTC+00:00: 2026-11-01 06:30"],
          ["2026-01-01", "+00:00", "-00:30", "UTC-00:30: 2025-12-31 23:30"],
        ]) assert.equal((await run({ datetime, source, targets })).split("\n\n")[0], expected, `${zone}/${locale}: ${datetime}`);
      }
    }
  } finally {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  }
});

test("ambiguous or impossible dates and offsets give localized errors, never partial results", async () => {
  for (const locale of Object.keys(daylight)) {
    const run = overrides => runEssentialTool(slug, { ...demo, ...overrides }, locale);
    for (const datetime of ["", "2023-02-29T14:00", "2026-04-31", "2026-01-01T24:00", "2026-07-28T14:60", "07/28/2026", "2026-07-28T14:00Z", "2026-07-28T14:00+03:00"])
      await assert.rejects(run({ datetime }), /2026-07-28T14:00/);
    for (const offset of ["+3", "Europe/Istanbul", "+24:00", "-03:60", "00:00"]) {
      await assert.rejects(run({ source: offset }), /UTC/);
      await assert.rejects(run({ targets: "+00:00," + offset }), /UTC/);
    }
    await assert.rejects(run({ targets: ",\n " }), /UTC/);
  }
});

test("public catalog describes fixed offsets rather than offering named time zones", () => {
  const tool = getTool(slug);
  for (const locale of Object.keys(daylight)) {
    assert.match(tool.short[locale], /UTC/);
    assert.match(tool.description[locale], /14:00.*11:00/);
    assert.doesNotMatch([tool.description[locale], ...tool.steps[locale]].join(" "), /IANA|Europe\/Istanbul/);
  }
});

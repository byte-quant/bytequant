import assert from "node:assert/strict";
import test from "node:test";
import { runEssentialTool } from "../app/components/EssentialWorkbenches.tsx";
import { countBusinessDays } from "../app/lib/business-day-count.ts";

const slug = "is-gunu-hesaplayici";
const labels = {
  tr: ["İş günü", "Hafta sonu", "Hariç tutulan tatil"],
  en: ["Business days", "Weekend days", "Excluded holidays"],
  de: ["Arbeitstage", "Wochenendtage", "Ausgeschlossene Feiertage"],
  zh: ["工作日", "周末天数", "排除的节假日"],
};

test("inclusive civil dates and typed holidays stay stable across device zones and locales", async () => {
  const previous = process.env.TZ;
  try {
    for (const [zone, janOffset] of [["UTC",0],["Pacific/Auckland",-780],["Pacific/Kiritimati",-840],["America/New_York",300],["Europe/Istanbul",-180]]) {
      process.env.TZ = zone;
      assert.equal(new Date("2026-01-12T12:00Z").getTimezoneOffset(), janOffset, zone);
      for (const [locale, words] of Object.entries(labels)) {
        for (const [start, end, holidays, expected] of [
          ["2026-01-12", "2026-01-12", "2026-01-12", [0,0,1]],
          ["2026-01-12", "2026-01-12", "", [1,0,0]],
          ["2026-01-11", "2026-01-11", "2026-01-11", [0,1,0]],
          ["2026-01-09", "2026-01-13", "2026-01-09\r\n2026-01-13 2026-01-13\t2026-01-11 2026-01-15", [1,2,2]],
          ["2024-02-28", "2024-03-01", "2024-02-29", [2,0,1]],
          ["2026-03-06", "2026-03-09", "", [2,2,0]],
          ["2011-12-30", "2011-12-30", "", [1,0,0]],
          ["1969-12-22", "1970-01-04", "1970-01-01", [9,4,1]],
        ]) {
          const r = await runEssentialTool(slug, { start, end, holidays }, locale);
          assert.equal(r.text, words.map((word, i) => word + ": " + expected[i]).join("\n"), `${zone}/${locale}: ${start}..${end}`);
        }
      }
    }
  } finally {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  }
});

test("reject reversed endpoints and invalid calendar dates, including a bad entry mixed with real holidays", async () => {
  for (const locale of Object.keys(labels)) {
    const run = v => runEssentialTool(slug, {start:"2026-01-12", end:"2026-01-12", holidays:"", ...v}, locale);
    await assert.rejects(run({end:"2026-01-11"}));
    for (const bad of ["01/12/2026", "2026-02-29", "2026-04-31", "2026-01-12T10:00Z"]) {
      await assert.rejects(run({ start: bad }), /YYYY-MM-DD/);
      await assert.rejects(run({ end: bad }), /YYYY-MM-DD/);
      await assert.rejects(run({ holidays: "2026-01-12\n" + bad }), /YYYY-MM-DD/);
    }
  }
});

test("long spans, short remainders and pre-epoch weekdays match a day-by-day reference", () => {
  for (const start of ["1900-02-25", "1999-12-28", "2000-02-25", "2026-11-01"]) {
    const ms = Date.parse(start + "T00:00:00Z");
    let business = 0, weekends = 0;
    for (let i = 0; i < 400; i++) {
      const day = new Date(ms + i * 86400000);
      if ([0,6].includes(day.getUTCDay())) weekends++; else business++;
      assert.deepEqual(countBusinessDays(start, day.toISOString().slice(0,10), ""), {business, weekends, holidays:0});
    }
  }
});

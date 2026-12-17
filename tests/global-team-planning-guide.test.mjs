import assert from "node:assert/strict";
import test from "node:test";
import { fieldsFor } from "../app/components/EssentialWorkbenches.tsx";
import { getPost } from "../app/lib/posts.ts";
import { getLocalizedGuide } from "../app/lib/localized-guides.ts";

const slug = "global-team-planning-time-zones-business-days";
const source = "https://www.iana.org/time-zones";

for (const locale of ["tr", "en", "de", "zh"]) {
  test(`team-planning guide matches real field labels and the examples (${locale})`, () => {
    const bilingual = locale === "tr" || locale === "en";
    const guide = bilingual ? getPost(slug) : getLocalizedGuide(slug);
    const body = bilingual ? guide.sections[locale] : guide.copy[locale].sections;
    assert.ok(guide.sources.some(({ url }) => url === source));
    for (const field of fieldsFor("zaman-dilimi-toplanti-planlayici")) {
      assert.ok(body[0].paragraphs[0].includes(field.label[locale]), field.key);
    }
    for (const field of fieldsFor("is-gunu-hesaplayici")) {
      assert.ok(body[1].paragraphs.join(" ").includes(field.label[locale]), field.key);
    }

    const local = "2026-07-28T14:00";
    const offset = "+03:00";
    assert.ok(body[0].paragraphs[0].includes(local));
    assert.ok(body[0].paragraphs[0].includes(offset));
    assert.ok(body[0].paragraphs[0].includes("+00:00"));
    assert.ok(body[0].paragraphs[1].includes("11:00"));
    assert.equal(new Date(`${local}${offset}`).toISOString(), "2026-07-28T11:00:00.000Z");

    const business = body[1].paragraphs.join(" ");
    assert.ok(business.includes("2026-07-24") && business.includes("2026-07-27"));
    assert.equal(new Date("2026-07-24").getUTCDay(), 5);
    assert.equal(new Date("2026-07-27").getUTCDay(), 1);
    assert.ok(business.includes("2026-02-30"));
  });
}

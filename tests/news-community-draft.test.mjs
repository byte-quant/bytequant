import assert from "node:assert/strict";
import test from "node:test";
import { newsCommunityDraft } from "../app/lib/news-community-draft.ts";

const announcement = {
  title: "A new observatory opens",
  url: "https://example.org/news/observatory",
  source: "Example Research",
  sourceSummary: "Publisher feed excerpt",
};

test("attaches a public headline and link without copying the feed excerpt", () => {
  assert.deepEqual(newsCommunityDraft(announcement), {
    title: announcement.title, body: "", url: announcement.url, source: announcement.source,
  });
});

test("keeps ByteQuant's own reading note and source attribution", () => {
  const note = { title: "Yeni gözlemevi açıldı", facts: "Bu çalışma iki farklı ölçüm yöntemini karşılaştıracak." };
  assert.deepEqual(newsCommunityDraft(announcement, note), {
    title: note.title, body: note.facts, url: announcement.url, source: announcement.source,
  });
});

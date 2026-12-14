import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { editorialNewsNote, withVerifiedEditorialNews } from "../app/lib/editorial-news-notes.ts";
import { newsGeneratedAt, newsItems } from "../app/lib/generated-news.ts";
import { editorialNews } from "../app/lib/validated-news.ts";

const gov = "https://www.gov.uk/government/news/mhra-seeks-views-on-software-and-ai-medical-devices-improvements";
const nasa = "https://science.nasa.gov/photojournal/nasas-europa-clipper-captures-crescent-earth/";
const locales = { tr:"guncel", en:"en/updates", de:"de/updates", zh:"zh/updates" };

test("manual official entries retain source dates and URLs without relabeling the feed snapshot", () => {
  const feed = editorialNews(newsItems);
  const first = withVerifiedEditorialNews(feed).filter(item => item.url === gov || item.url === nasa);
  assert.deepEqual(first.map(({ url, date, source, summaryOrigin }) => [url, date, source, summaryOrigin]), [
    [gov, "2026-12-11", "GOV.UK", "metadata"],
    [nasa, "2026-12-09", "NASA", "metadata"],
  ]);
  assert.equal(withVerifiedEditorialNews([...first, ...feed]).filter(item => item.url === gov).length, 1);
  assert.equal(withVerifiedEditorialNews([...first, ...feed]).filter(item => item.url === nasa).length, 1);
  assert.ok(first.every(item => !feed.some(old => old.id === item.id)));
  assert.ok(Number.isFinite(Date.parse(newsGeneratedAt)));
});

test("only an exact verified official announcement gets independent notes in all four locales", () => {
  for (const url of [gov, nasa]) {
    const item = withVerifiedEditorialNews([]).find(entry => entry.url === url);
    const notes = Object.keys(locales).map(locale => editorialNewsNote(item, locale));
    assert.equal(new Set(notes.map(note => note.title)).size, 4);
    assert.equal(new Set(notes.map(note => note.facts)).size, 4);
    assert.equal(new Set(notes.map(note => note.why)).size, 4);
    assert.equal(editorialNewsNote({...item, url: url + "?different=page"}, "tr"), undefined);
    assert.equal(editorialNewsNote({...item, url: url.replace(/^(https:\/\/)[^/]+/, "$1example.org")}, "tr"), undefined);
    assert.equal(editorialNewsNote({...item, source: "NIST"}, "tr"), undefined);
  }
});

test("actual news entry exports open with translated notes and keep unreviewed excerpts marked", async () => {
  for (const [locale, route] of Object.entries(locales)) {
    const html = await readFile("out/" + route + "/index.html", "utf8");
    const main = html.split("</main>")[0];
    const articles = main.split('class="news-grid"')[1].split("</article>").slice(0, 12);
    const visible = withVerifiedEditorialNews(editorialNews(newsItems)).slice(0, articles.length);
    for (const [url, source, date] of [[gov, "GOV.UK", "2026-12-11"], [nasa, "NASA", "2026-12-09"]]) {
      const index = visible.findIndex(item => item.url === url);
      if (index < 0) continue; // A later feed refresh may move the story to the next page.
      const article = articles[index];
      const note = editorialNewsNote({url, source}, locale);
      assert.ok(article.includes('href="' + url + '"'));
      assert.ok(article.includes('dateTime="' + date + '"'));
      assert.ok(article.includes('<h3 lang="' + locale + '"'));
      assert.ok(article.includes('data-news-note="editorial"'));
      assert.ok(article.includes(note.title));
      assert.ok(article.includes(note.why));
      assert.match(article, /<details class="news-attribution-note">.*<p lang="en">/s);
    }
    const fallback = articles.find(article => article.includes('data-news-note="feed"'));
    assert.ok(fallback);
    assert.match(fallback, /<h3 lang="en" tabindex="-1">/);
    assert.match(fallback, /<details class="news-attribution-note">.*<p lang="en">/s);
    assert.doesNotMatch(fallback, /data-news-note="editorial"/);
    assert.ok(main.includes(newsGeneratedAt));
    assert.ok(main.indexOf('class="news-grid"') < main.indexOf("news-reading-example"));
  }
});

test("the reading desk renders searchable, stateful controls without burying the feed", async () => {
  for (const route of Object.values(locales)) {
    const page = (await readFile(`out/${route}/index.html`, "utf8")).split("</main>")[0];
    assert.match(page, /<div class="news-search" role="search" aria-label="[^"]+"/);
    assert.match(page, /<details class="news-extra"><summary>/);
    assert.match(page, /<p class="news-result-count" role="status">/);
    assert.match(page, /<details class="news-actions"><summary>/);
    assert.ok(page.indexOf('class="news-console"') < page.indexOf('class="news-grid"'));
    assert.equal((page.match(/<h1\b/g) ?? []).length, 1);
  }
});

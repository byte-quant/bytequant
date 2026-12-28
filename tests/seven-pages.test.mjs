import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { HUB_UPDATED, toolExampleReviewDate } from "../app/lib/editorial-release.ts";

const read = (name) => readFile(new URL("../out/" + name, import.meta.url), "utf8");
const localized = ["", "agent/", "community/", "updates/", "tools/", "blog/", "workstation/"];
const turkish = ["", "ajan/", "topluluk/", "guncel/", "araclar/", "blog/", "is-istasyonu/"];

test("all 28 entry pages expose one identity, navigation and valid in-page destinations", async () => {
  const xml = await read("sitemap.xml");
  for (const prefix of ["", "en/", "de/", "zh/"]) {
    for (const [i, path] of (prefix ? localized : turkish).entries()) {
      const route = prefix + path;
      const page = await read(route + "index.html");
      const url = "https://bytequant.org/" + route;
      const title = page.match(/<title>(.*?)<\/title>/)?.[1];
      assert.equal(title?.match(/ByteQuant/g)?.length, 1, route);
      assert.equal(page.match(/<h1\b/g)?.length, 1, route);
      assert.ok(page.includes(`rel="canonical" href="${url}"`), route);
      assert.match(page, /name="referrer" content="strict-origin-when-cross-origin"/, route);
      const policy = page.indexOf('http-equiv="Content-Security-Policy"');
      assert.ok(policy > 0 && policy < page.indexOf("<script"), route);
      assert.equal((page.match(/http-equiv="Content-Security-Policy"/g) ?? []).length, 1, route);
      assert.match(page, /aria-current="page"/, route);
      const entry = xml.split(`<loc>${url}</loc>`)[1]?.split("</url>")[0];
      assert.ok(entry?.match(/<lastmod>([^<]+)/)?.[1] >= HUB_UPDATED, route);
      for (const [, anchor] of page.matchAll(/href="#([\w-]+)"/g)) {
        assert.ok(page.includes(`id="${anchor}"`), route + "#" + anchor);
      }
      if (i === 5) {
        const articles = page.match(/<article class="guide-card guide-explorer-card"[^>]*>/g);
        assert.ok(articles?.length > 6, route);
        assert.equal(articles.filter(tag => !tag.includes("hidden=")).length, 6, route);
      }
      if (i === 6) {
        for (const [, id] of page.matchAll(/"url":"[^"]+#((?:step|answer)-\d+)"/g)) {
          assert.ok(page.includes(`id="${id}"`), route + "#" + id);
        }
        assert.ok(page.includes(url + "#answer-1"), route);
      }
    }
  }
});

test("sitemap dates follow the tool revision, not the build clock", () => {
  assert.equal(toolExampleReviewDate("zaman-dilimi-toplanti-planlayici"), "2026-12-21");
  assert.equal(toolExampleReviewDate("http-durum-kodu-gezgini"), "2026-12-21");
  assert.equal(toolExampleReviewDate("zaman-bloklama-plani"), "2026-12-20");
  assert.equal(toolExampleReviewDate("is-gunu-hesaplayici"), "2026-12-20");
  assert.equal(toolExampleReviewDate("metin-temizleyici"), "2026-12-21");
});

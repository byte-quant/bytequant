import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (file) => readFile(new URL("../out/" + file, import.meta.url), "utf8");

test("localized homes offer four real starting routes before the optional text demo", async () => {
  const variants = [
    ["index.html", ["/ajan/", "/araclar/", "/guncel/", "/topluluk/"]],
    ["en/index.html", ["/en/agent/", "/en/tools/", "/en/updates/", "/en/community/"]],
    ["de/index.html", ["/de/agent/", "/de/tools/", "/de/updates/", "/de/community/"]],
    ["zh/index.html", ["/zh/agent/", "/zh/tools/", "/zh/updates/", "/zh/community/"]],
  ];
  for (const [file, routes] of variants) {
    const page = await read(file);
    const start = page.match(/<nav class="desk-start-routes" aria-labelledby="desk-start-title">([\s\S]*?)<\/nav>/);
    assert.ok(start, file);
    assert.deepEqual([...start[1].matchAll(/href="([^"]+)"/g)].map((match) => match[1]), routes, file);
    assert.ok(start.index < page.indexOf('class="lab-more desk-quick-toggle"'), file);
    assert.match(page, /<details class="lab-more desk-quick-toggle"><summary>/);
    assert.match(page, /class="desk-quick" id="quick"/);
  }
});

test("shopping and media-literacy exercises do not interrupt the primary journeys", async () => {
  const pairs = [
    ["index.html", "guncel/index.html"], ["en/index.html", "en/updates/index.html"],
    ["de/index.html", "de/updates/index.html"], ["zh/index.html", "zh/updates/index.html"],
  ];
  for (const [homeFile, updatesFile] of pairs) {
    const [home, updates] = await Promise.all([read(homeFile), read(updatesFile)]);
    const experiments = home.indexOf('id="experiments"');
    const reading = home.indexOf('id="knowledge-readings-title"');
    const participation = home.indexOf('id="knowledge-participation-title"');
    const feed = updates.indexOf('class="section news-feed-section"');
    const guide = updates.indexOf('<details class="lab-more news-reading-example">');
    assert.ok(reading >= 0 && experiments > reading && participation > experiments, homeFile);
    assert.doesNotMatch(home, /<section class="container pack-story"/);
    const prefix = homeFile.replace(/index.html$/, "");
    const price = await read(prefix + (prefix ? "tools/" : "araclar/") + "birim-fiyat-karsilastirici/index.html");
    assert.match(price, /<section class="container pack-story"/);
    assert.ok(feed >= 0 && guide > feed, updatesFile);
    assert.ok(updates.indexOf('class="container task-reading news-analysis"') > guide, updatesFile);
  }
});

test("home entry cards have four distinct decorative icons without replacing their labels", async () => {
  for (const file of ["index.html", "en/index.html", "de/index.html", "zh/index.html"]) {
    const page = await read(file);
    const nav = page.match(/<nav class="desk-start-routes" aria-labelledby="desk-start-title">([\s\S]*?)<\/nav>/)?.[1] ?? "";
    assert.equal((nav.match(/<svg class="desk-route-icon"[^>]*aria-hidden="true"/g) ?? []).length, 4, file);
    const iconPaths = [...nav.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(iconPaths).size, 4, file);
    assert.equal((nav.match(/class="desk-route-copy"/g) ?? []).length, 4, file);
  }
});

test("home practical cards lead with direct actions and keep examples optional", async () => {
  for (const file of ["index.html", "en/index.html", "de/index.html", "zh/index.html"]) {
    const home = await read(file);
    const cards = home.match(/<div class="desk-case-cards">([\s\S]*?)<\/section>/)?.[1] ?? "";
    assert.equal((cards.match(/class="desk-case-action"/g) ?? []).length, 3, file);
    assert.equal((cards.match(/<details><summary>/g) ?? []).length, 3, file);
    assert.match(home, /<ul class="desk-home-digest"/);
  }
});

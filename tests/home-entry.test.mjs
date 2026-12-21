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
    assert.match(page, /<details name="home-workshop" class="lab-more desk-quick-toggle"><summary>/);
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
    assert.ok(participation >= 0 && reading > participation && experiments > reading, homeFile);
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

test("four homepages present localized editorial notes, legal navigation and a single top-level heading", async () => {
  for (const file of ["index.html", "en/index.html", "de/index.html", "zh/index.html"]) {
    const html = (await read(file)).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1, file);
    const news = html.match(/<ul class="desk-home-digest">([\s\S]*?)<\/ul>/)?.[1] ?? "";
    assert.equal((news.match(/<time dateTime="\d{4}-\d{2}-\d{2}"/g) ?? []).length, 2, file);
    assert.equal((news.match(/hrefLang="en"/gi) ?? []).length, 2, file);
    assert.doesNotMatch(news, /<h3>NASA’s Europa Clipper Captures|<h3>MHRA seeks views/);
    assert.match(html, /class="home-next-links"/);
    assert.match(html, /id="faq"/);
  }
});

test("localized homepage search has a named search landmark and a separate status announcement", async () => {
  for (const file of ["index.html", "en/index.html", "de/index.html", "zh/index.html"]) {
    const page = await read(file);
    const search = page.match(/<form class="hero-tool-search" role="search" aria-label="[^"]+">([\s\S]*?)<\/form>/)?.[1] ?? "";
    const help = search.match(/<input\b[^>]*aria-describedby="([^"]+)"/)?.[1];
    assert.ok(help && search.includes(`<small id="${help}">`), file);
    assert.match(search, /<span class="sr-only" role="status"><\/span>/, file);
  }
});

test("header menus are exclusive and secondary sections remain reachable in every locale", async () => {
  for (const prefix of ["", "en/", "de/", "zh/"]) {
    const home = await read(prefix + "index.html");
    const agent = await read(prefix ? prefix + "agent/index.html" : "ajan/index.html");
    for (const page of [home, agent]) {
      const header = page.match(/<header class="site-header">([\s\S]*?)<\/header>/)?.[1] ?? "";
      assert.equal(header.match(/<details [^>]*name="site-menu"/g)?.length, 3, prefix);
      assert.match(header, /<div class="mobile-menu-product-grid">[\s\S]*?<svg/);
    }
    for (const [page, id, minimum] of [[home, "faq", 12], [agent, "agent-faq", 7]]) {
      const section = page.match(new RegExp(`<section id="${id}"[^>]*>(.*?)</section>`, "s"))?.[1] ?? "";
      const questions = [...section.matchAll(/<details id="answer-\d+"><summary>([^<]+)<\/summary><p>(.*?)<\/p><\/details>/gs)];
      assert.ok(questions.length >= minimum, prefix + id);
      const ids = [...section.matchAll(/<details id="answer-(\d+)"/g)].map(match => Number(match[1]));
      assert.deepEqual(ids, questions.map((_,i) => i + 1), prefix + id);
      const groups = section.split('<details class="questions-more">');
      assert.equal(groups.length, id === "faq" ? 2 : 1);
      if (id === "faq") assert.equal(groups[0].match(/<details id="answer-/g)?.length, 6);
      assert.equal(new Set(questions.map(([, title]) => title)).size, questions.length);
      assert.ok(questions.every(([, , answer]) => answer.trim().length > 0));
    }
    const workshops = [...home.matchAll(/<details name="home-workshop"[^>]*><summary>([\s\S]*?)<\/summary>/g)];
    assert.equal(workshops.length, 8, prefix);
    for (const [,summary] of workshops) {
      assert.match(summary, /<strong>[^<]+<\/strong><small>[^<]+<\/small>/);
    }
    const manual=agent.slice(agent.indexOf('class="agent-manual"'),agent.indexOf('<section id="agent-faq"'));
    assert.equal((manual.match(/<details name="agent-guide"><summary>/g)??[]).length,4,prefix);
    for(const id of ["agent-worked-examples","agent-capabilities","agent-use-cases","agent-privacy"])
      assert.ok(manual.includes('id="'+id+'"'),prefix+id);
    assert.ok(agent.includes('id="agent-visual"'));
    assert.match(agent, /class="agent-worked-grid"[\s\S]*?<dl>[\s\S]*?<code>[^<]+<\/code>/);
    assert.match(agent, /class="agent-cases"><details><summary>[\s\S]*?<\/summary><p>[^<]+<\/p>/);
  }
});

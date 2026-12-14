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

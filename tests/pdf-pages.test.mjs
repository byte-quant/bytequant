import assert from "node:assert/strict";
import test from "node:test";
import { PDFDocument } from "pdf-lib";
import { appendDocument, imagePage } from "../app/lib/pdf-pages.ts";

test("moving the cover changes the join, preserving both report pages in order", async () => {
  const report = await PDFDocument.create();
  report.addPage([401, 600]);
  report.addPage([402, 600]);
  const cover = await PDFDocument.create();
  cover.addPage([403, 600]);
  for (const [sources, ranges, widths] of [
    [[report, cover], ["1–2", "3"], [401, 402, 403]],
    [[cover, report], ["1", "2–3"], [403, 401, 402]],
  ]) {
    const output = await PDFDocument.create();
    for (const [i, source] of sources.entries()) assert.equal(await appendDocument(output, source), ranges[i]);
    const saved = await PDFDocument.load(await output.save());
    assert.deepEqual(saved.getPages().map(page => page.getWidth()), widths);
  }
  await assert.rejects(appendDocument(report, await PDFDocument.create()), /Empty PDF/);
});

test("A4 chooses each orientation independently and image mode uses pixel counts as points", () => {
  assert.deepEqual(imagePage(800,1200,"a4").size, [595.28,841.89]);
  assert.deepEqual(imagePage(1200,800,"a4").size, [841.89,595.28]);
  assert.deepEqual(imagePage(800,1200,"image").size, [800,1200]);
  for (const mode of ["a4","image"]) {
    for (const [w,h] of [[800,1200],[1200,800],[32,32],[48,1],[1,1]]) {
      const { size, placement: p } = imagePage(w,h,mode);
      assert.ok(p.width > 0 && p.width <= w && p.height > 0 && p.height <= h);
      assert.ok(p.x >= 0 && p.y >= 0 && p.x + p.width <= size[0] && p.y + p.height <= size[1]);
      assert.ok(Math.abs(p.width / p.height - w / h) < 1e-8);
    }
  }
});

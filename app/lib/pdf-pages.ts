import type { PDFDocument } from "pdf-lib";

export type PageMode = "a4" | "image";

export async function appendDocument(output: PDFDocument, source: PDFDocument) {
  const first = output.getPageCount() + 1;
  const pages = await output.copyPages(source, source.getPageIndices());
  if (!pages.length) throw new Error("Empty PDF");
  for (const page of pages) output.addPage(page);
  return pages.length === 1 ? String(first) : `${first}–${output.getPageCount()}`;
}

export function imagePage(width: number, height: number, mode: PageMode) {
  const size: [number, number] = mode === "image" ? [width, height]
    : width > height ? [841.89, 595.28] : [595.28, 841.89];
  // Keep a visible image even on a page smaller than the usual 24 pt margins.
  const inset = Math.min(24, size[0] / 10, size[1] / 10);
  const scale = Math.min((size[0] - 2 * inset) / width, (size[1] - 2 * inset) / height, 1);
  const w = width * scale;
  const h = height * scale;
  return { size, placement: { x: (size[0] - w) / 2, y: (size[1] - h) / 2, width: w, height: h } };
}

import { parseCsv } from "./csv-conversion";
import type { Locale } from "./site";

export function csvPreview(source: string, locale: Locale) {
  if (!source || source.length > 100_000) return null;
  try {
    const rows = parseCsv(source,locale).filter(row=>row.some(cell=>cell.length));
    if (!rows.length) return null;
    const columns = rows[0].length;
    const samples = rows.slice(0,6);
    return {
      columns, records: rows.length - 1,
      preview: samples.map(row => row.slice(0,8)),
      drift: rows.slice(1).findIndex(row=>row.length!==columns),
      clipped: rows.length>6 || samples.some(row=>row.length>8)
    };
  } catch { return null; }
}

// Ranges are 1-based. Keep the first occurrence, including for overlapping intervals.
export function pageSelection(value: string, count: number) {
  if (!Number.isSafeInteger(count) || count < 1 || value.length > 2048) return null;
  const selected = new Set<number>();
  let steps = 0;
  for (const token of value.split(",")) {
    const match = token.trim().match(/^(\d+)(?:-(\d+))?$/);
    if (!match) return null;
    const start = Number(match[1]), end = Number(match[2] ?? match[1]);
    steps += end - start + 1;
    if (start < 1 || end < start || end > count || steps > 100_000) return null;
    for (let page = start; page <= end; page++) selected.add(page-1);
  }
  return Array.from(selected);
}

export function localDateField(date: Date) {
  const year = date.getFullYear();
  if (year < 1 || year > 9999) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0,-1);
}

export function parseLocalDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?$/.test(value)) return null;
  const date = new Date(value);
  // Reject skipped local times during a daylight-saving transition instead of silently shifting by an hour.
  return Number.isFinite(date.getTime()) && localDateField(date).startsWith(value) ? date : null;
}

export function sameLocalInstant(date: Date) {
  return parseLocalDate(localDateField(date))?.getTime() === date.getTime();
}

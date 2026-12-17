// A page update is not a claim that every algorithm was re-reviewed that day.
export const TOOL_PAGE_UPDATED = "2026-12-13";

export const LAB_RELEASE = "2026-12-12";
// Significant revisions only. Publishing the static bundle does not change these dates.
export const HUB_UPDATED = "2026-12-17";
const correctedTools = new Set(["http-durum-kodu-gezgini", "is-gunu-hesaplayici", "zaman-dilimi-toplanti-planlayici", "zaman-bloklama-plani"]);
export function toolPageDate(slug: string) {
  if (!slug) throw new Error("Missing tool slug");
  return correctedTools.has(slug) ? "2026-12-17" : TOOL_PAGE_UPDATED;
}

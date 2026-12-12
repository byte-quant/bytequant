import { experiments } from "./experiments";

// A page update is not a claim that every algorithm was re-reviewed that day.
export const TOOL_PAGE_UPDATED = "2026-09-19";

export const LAB_RELEASE = "2026-12-12";
export function toolPageDate(slug: string) {
  return Object.values(experiments).some(item => item.tool === slug) ? LAB_RELEASE : TOOL_PAGE_UPDATED;
}

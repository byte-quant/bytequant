import { categories, getTool } from "./tools";
import type { Locale } from "./site";

// Fold individual editorial labels into the same ten subject areas as the library.
// A guide can belong to multiple areas, and keeps its precise label on its card.
export function guideTopics(guide: { relatedTools: string[] }, locale: Locale) {
  return [...new Set(guide.relatedTools.flatMap(slug => {
    const tool = getTool(slug);
    return tool ? [categories[tool.category].label[locale]] : [];
  }))];
}

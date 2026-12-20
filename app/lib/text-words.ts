import type { Locale } from "./site";

export function words(text: string, locale: Locale) {
  const normalized = text.toLocaleLowerCase(locale);
  if (typeof Intl.Segmenter === "function") {
    const segments = new Intl.Segmenter(locale, { granularity: "word" }).segment(normalized);
    return [...segments].filter((segment) => segment.isWordLike).map((segment) => segment.segment);
  }
  return normalized.match(/[\p{L}\p{N}’'-]+/gu) ?? [];
}

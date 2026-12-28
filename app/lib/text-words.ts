import type { Locale } from "./site";

export function words(text: string, locale: Locale) {
  const normalized = text.toLocaleLowerCase(locale);
  if (typeof Intl.Segmenter === "function") {
    const segments = new Intl.Segmenter(locale, { granularity: "word" }).segment(normalized);
    return [...segments].filter((segment) => segment.isWordLike).map((segment) => segment.segment);
  }
  return normalized.match(/[\p{L}\p{N}’'-]+/gu) ?? [];
}

export function characterCount(text:string, locale:Locale) {
  if (typeof Intl.Segmenter!=="function") return Array.from(text).length;
  let count=0;
  for(const part of new Intl.Segmenter(locale,{granularity:"grapheme"}).segment(text)) if(part.segment)count++;
  return count;
}

export function convertCase(input: string, mode: string, locale: Locale) {
  const tag = locale;
  const protectedParts = input.split(/((?:https?:\/\/|www\.)\S+|[\p{L}\p{N}.+_-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,})/giu);
  return protectedParts.map((part, index) => {
    if (index % 2 === 1) return part;
    if (mode === "upper") return part.toLocaleUpperCase(tag);
    if (mode === "lower") return part.toLocaleLowerCase(tag);
    const lowered = part.toLocaleLowerCase(tag);
    if (mode === "sentence") return lowered.replace(/(^|[.!?。！？]\s*)(\p{L})/gu, (_, start, char: string) => start + char.toLocaleUpperCase(tag));
    return lowered.replace(/\p{L}[\p{L}\p{M}]*/gu, (word, offset) => {
      const original = part.slice(offset, offset + word.length);
      if (original.length <= 6 && original.length >= 2 && original === original.toLocaleUpperCase(tag)) return original;
      return word[0].toLocaleUpperCase(tag) + word.slice(1);
    });
  }).join("");
}

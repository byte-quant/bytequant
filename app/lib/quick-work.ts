import type { Locale } from "./site";
import { fold } from "./search-text";

export const modes = ["compare", "clean", "tasks"] as const;
export type QuickMode = typeof modes[number];
export const names = {
  tr: ["Liste farkı", "Metni düzelt", "Görevleri çıkar"],
  en: ["Compare lists", "Clean text", "Find tasks"],
  de: ["Listenvergleich", "Text bereinigen", "Aufgaben"],
  zh: ["比较列表", "整理文本", "提取任务"],
};

export function processText(mode: QuickMode, text: string, other: string, locale: Locale) {
  const l = (tr: string, en: string, de: string, zh: string) => ({ tr, en, de, zh })[locale];
  const lines = (s: string) => s.split(/\r\n?|\n/u).map(x => x.trim()).filter(Boolean);
  const first = lines(text);
  if (!first.length) return "";
  if (mode === "clean") {
    return text.replace(/\r\n?/gu, "\n").replace(/[ \t]+/gu, " ").replace(/ *\n */gu, "\n").replace(/\n{3,}/gu, "\n\n").trim();
  }
  if (mode === "tasks") {
    const found = first.filter(line => !/^(?:[-*•]\s*)?(?:\[x\]|☑|✓|done\b|tamamlandı\b|erledigt\b|已完成)|(?:mayacak|meyecek)[.!]?$|\b(?:will not|won't|must not|nicht)\b|无需|不需要/iu.test(line) && /^(?:[-*•]\s*)?(?:\[\s*\]|todo\b|action\b|görev\b|aksiyon\b|aufgabe\b|待办|任务)|(?:acak|ecek|ılacak|ilecek|malı|meli)(?:[.!?]|$)|\b(?:will|must|soll|muss)\s|需要|负责/iu.test(line));
    return Array.from(new Set(found.map(line => "☐ " + line.replace(/^(?:[-*•]\s*)?(?:\[\s*\]|todo\b|action\b|görev\b|aksiyon\b|aufgabe\b|待办|任务)\s*[:：-]?\s*/iu, "")))).filter(line => line.trim() !== "☐").join("\n");
  }
  const left = new Set(first);
  const right = new Set(lines(other));
  if (!right.size) return "";
  const group = (title: string, items: string[]) => [title + " (" + items.length + ")", ...items].join("\n");
  return [
    group(l("Eklenen", "Added", "Neu", "新增"), [...right].filter(x => !left.has(x))),
    group(l("Çıkarılan", "Removed", "Entfernt", "移除"), [...left].filter(x => !right.has(x))),
    group(l("Ortak", "Unchanged", "Gemeinsam", "共有"), [...left].filter(x => right.has(x))),
  ].join("\n\n");
}

export function quickRequest(input: string, locale: Locale) {
  const separator = input.search(/[:：\n]/);
  if (separator < 1 || separator > 110) return;
  const instruction = fold(input.slice(0, separator));
  const payload = input.slice(separator + 1).trim();
  if (!payload) return;
  if (/list.*(?:karsilastir|fark|vergleich)|compare.*lists|比较列表/.test(instruction)) {
    const parts = payload.split(/\r?\n[ \t]*---[ \t]*\r?\n/u);
    if (parts.length === 2) return processText("compare", parts[0], parts[1], locale);
  }
  if (/bosluk.*(?:temizle|duzelt)|(?:clean|normalize).*spaces|leerzeichen.*bereinigen|清理空格/.test(instruction))
    return processText("clean", payload, "", locale);
  if (/(?:gorev|aksiyon).*cikar|(?:extract|find).*tasks|aufgaben.*(?:finden|extrahieren)|提取任务/.test(instruction)) {
    const tasks = processText("tasks", payload, "", locale);
    return tasks || ({ tr: "Görev işareti bulamadım. Yapılacak satırların başına [ ] ekleyin.", en: "No task markers found. Prefix action lines with [ ].", de: "Keine Aufgaben erkannt. Fügen Sie [ ] vor den Aufgaben ein.", zh: "没有匹配的任务。请在待办行前加 [ ]。" })[locale];
  }
}

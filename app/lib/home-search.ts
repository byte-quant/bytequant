import type { Locale } from "./site";
import { fold, taskForQuery } from "./search-text";

// A file symptom can call for a different tool than the file type alone.
export const homeTasks = [
  {
    slug: "csv-ayirac-tespit-araci",
    question: { tr: "CSV neden tek sütunda açılıyor?", en: "Why does my CSV open in one column?", de: "Warum hat meine CSV nur eine Spalte?", zh: "为什么 CSV 只有一列？" },
    tip: { tr: "Önce ayırıcıyı kontrol et. Virgül yerine noktalı virgül gerekebilir.", en: "Check the delimiter first. You may need a semicolon instead of a comma.", de: "Trennzeichen prüfen. Vielleicht braucht die Datei ein Semikolon statt eines Kommas.", zh: "先检测分隔符，文件可能使用分号而非逗号。" },
    matches: (q: string) => /csv|excel|tablo|表格/.test(q) && /tek sutun|one column|single column|eine[rn]? spalte|一列/.test(q),
  },
  {
    slug: "gorsel-sikistirici",
    question: { tr: "Fotoğrafım 1 MB sınırını aşıyor", en: "My photo exceeds 1 MB", de: "Mein Foto ist größer als 1 MB", zh: "照片超过 1 MB" },
    tip: { tr: "Bir kopyayı sıkıştırıp dosya boyutunu ve yazıların okunaklılığını kontrol et.", en: "Compress a copy, then check its size and text legibility.", de: "Eine Kopie komprimieren, dann Größe und Lesbarkeit prüfen.", zh: "压缩副本后检查文件大小和文字清晰度。" },
  },
  {
    slug: "pdf-bolme",
    question: { tr: "PDF’den tek sayfa nasıl ayırırım?", en: "How do I extract one PDF page?", de: "Wie trenne ich eine PDF-Seite ab?", zh: "如何从 PDF 提取一页？" },
    tip: { tr: "İstediğin sayfanın PDF okuyucudaki sıra numarasını gir.", en: "Use the page position shown in the PDF viewer.", de: "Die Seitenposition aus dem PDF-Reader eingeben.", zh: "输入 PDF 阅读器中显示的页面序号。" },
  },
] as const;

export function homeTask(query: string, locale: Locale) {
  const q = fold(query.trim());
  return homeTasks.find(task => fold(task.question[locale]) === q || ("matches" in task && task.matches(q)))?.slug
    ?? taskForQuery(query);
}

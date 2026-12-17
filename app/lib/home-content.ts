import type { Locale } from "./site";
import { editorialNewsNote, withVerifiedEditorialNews } from "./editorial-news-notes";

export const homeTitles = {
  tr: "Ücretsiz PDF, görsel ve veri araçları · Rehberler",
  en: "Free PDF, image and data tools · Guides",
  de: "Kostenlose PDF-, Bild- und Datentools · Ratgeber",
  zh: "免费 PDF、图片与数据工具及实用指南",
};

export const homeIntro = {
  tr: "ByteQuant ile PDF’leri birleştir, fotoğrafları sıkıştır ve tabloları tarayıcında incele. Rehberlerle öğren, teknoloji gündemini kaynağından oku.",
  en: "Use ByteQuant to merge PDFs, compress photos and inspect tables in your browser. Learn with guides and follow technology news at the source.",
  de: "Mit ByteQuant kannst du PDFs verbinden, Fotos verkleinern und Tabellen im Browser prüfen. Entdecke Ratgeber und Technikmeldungen aus erster Hand.",
  zh: "使用 ByteQuant 在浏览器中合并 PDF、压缩照片、检查表格。阅读实用指南，从原始来源了解科技动态。",
};

export function homeDigest(locale: Locale) {
  return withVerifiedEditorialNews([]).flatMap(item => {
    const note = editorialNewsNote(item, locale);
    return note ? [{ item, note }] : [];
  });
}

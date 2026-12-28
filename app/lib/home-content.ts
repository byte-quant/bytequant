import type { Locale } from "./site";
import { editorialNewsNote, withVerifiedEditorialNews } from "./editorial-news-notes";

export const homeTitles = {
  tr: "Ücretsiz PDF, görsel ve veri araçları · Rehberler",
  en: "Free PDF, image and data tools · Guides",
  de: "Kostenlose PDF-, Bild- und Datentools · Ratgeber",
  zh: "免费 PDF、图片与数据工具及实用指南",
};

export const homeIntro = {
  tr: "PDF’leri birleştir, görselleri sıkıştır ve tabloları tarayıcında incele. Dosyaların cihazında kalır.",
  en: "Merge PDFs, compress images and inspect tables in your browser. Your files stay on your device.",
  de: "PDFs verbinden, Fotos verkleinern und Tabellen im Browser prüfen. Deine Dateien bleiben auf deinem Gerät.",
  zh: "直接在浏览器中合并 PDF、压缩图片或检查表格。文件始终留在你的设备上。",
};

export function homeDigest(locale: Locale) {
  return withVerifiedEditorialNews([]).flatMap(item => {
    const note = editorialNewsNote(item, locale);
    return note ? [{ item, note }] : [];
  });
}

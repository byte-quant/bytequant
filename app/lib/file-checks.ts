import type { Locale } from "./site";

const tips: Record<string, Record<Locale, string>> = {
  "pdf-birlestirme": {
    tr: "Birleştirdikten sonra ekler ters mi? Dosyaları 01-form, 02-ek, 03-imza diye adlandır. Seçim sırasını ekranda kontrol et. Sonucun sayfa sayısı doğru olsa bile her ekin ilk sayfasını ayrı aç.",
    en: "Attachments reversed? Name the files 01-form, 02-appendix, 03-signature. Check the order on screen. Open the first page of each attachment even when the total page count is correct.",
    de: "Anlagen vertauscht? Dateien 01-Formular, 02-Anhang und 03-Unterschrift nennen. Reihenfolge am Bildschirm und danach jede erste Anlagenseite prüfen, auch wenn die Seitenzahl stimmt.",
    zh: "附件顺序反了？将文件命名为 01-表格、02-附件和 03-签名。在界面核对顺序。即使总页数正确，也要逐一打开各附件的首页。",
  },
  "pdf-bolme": {
    tr: "Kapak ve içindekiler numarasızsa basılı 1. sayfa dosyada 3. sırada olabilir. Önce tek sayfa ayır. Başlığı doğruladıktan sonra aynı farkın aralığın sonunda da geçerli olup olmadığına bak.",
    en: "An unnumbered cover and contents can put printed page 1 at file position 3. Extract one page first. Check its heading, then verify the offset again at the end of the range.",
    de: "Nach Deckblatt und Inhaltsverzeichnis kann die gedruckte Seite 1 an Position 3 stehen. Erst eine Seite entnehmen, Überschrift prüfen und den Versatz auch am Bereichsende kontrollieren.",
    zh: "若封面和目录未编号，印刷页码 1 可能是文件第 3 页。先取一页核对标题，再确认范围末尾的页码偏移量。",
  },
  "gorsel-sikistirici": {
    tr: "Bir ekran görüntüsünde kaliteyi düşürünce ince harflerin çevresinde gölge oluşabilir. Aynı boyutlarda iki çıktı al. En küçük yazıdaki 0 ile O ve 1 ile l ayrımını okuyabildiğin en küçük dosyayı seç.",
    en: "Reducing screenshot quality can leave halos around thin letters. Export twice at the same dimensions. Choose the smaller file only if 0 and O, and 1 and l, remain distinct in the smallest text.",
    de: "Bei niedriger Qualität entstehen oft Säume um feine Schrift. Zwei Versionen mit gleichen Abmessungen exportieren. Die kleinere nur wählen, wenn 0 und O sowie 1 und l unterscheidbar bleiben.",
    zh: "压缩截图可能让细字周围出现光晕。用相同尺寸导出两次。只有最小字号的 0 和 O、1 和 l 仍可辨时，才选择较小文件。",
  },
  "csv-inceleyici": {
    tr: "Adres alanında virgül varsa başlığı ve ilk satırı birlikte dene. Örneğin kod,adres başlığı altında 12,\"İzmir, Konak\" iki alan vermeli. Üç alan görüyorsan tırnakların düz çift tırnak olduğunu kontrol et.",
    en: "Test the header and one row together. Under code,address the row 12,\"Izmir, Konak\" should yield two fields. If you see three, check for straight double quotes around the address.",
    de: "Kopfzeile und Datenzeile zusammen prüfen. Unter Code,Adresse muss 12,\"Izmir, Konak\" zwei Felder ergeben. Bei drei Feldern die geraden doppelten Anführungszeichen kontrollieren.",
    zh: "同时检查表头和一行数据。在 code,address 下，12,\"Izmir, Konak\" 应为两列。若出现三列，检查地址两端是否为半角直双引号。",
  },
  "json-csv-donusturucu": {
    tr: "Sipariş numarası 0012 ise JSON örneğinde onu çift tırnak içinde tut. Dönüşümden sonra CSV’yi önce metin olarak aç. Sıfırlar oradaysa ama tabloda yoksa içe aktarma adımında sütun türünü metne çevir.",
    en: "Keep order ID 0012 in double quotes in JSON. Open the CSV as plain text first. If the zeros survive there but disappear in the spreadsheet, import that column as text.",
    de: "Auftragsnummer 0012 in JSON in doppelte Anführungszeichen setzen. Die CSV zuerst als Text öffnen. Fehlen die Nullen erst in der Tabelle, die Spalte als Text importieren.",
    zh: "JSON 中的订单号 0012 要用双引号括住。先以纯文本打开 CSV。若零仅在表格里消失，重新导入并把该列指定为文本。",
  },
  "metin-farki-diff": {
    tr: "İki sözleşme taslağında bir paragraf taşındıysa hem silinmiş hem eklenmiş gibi görünebilir. Önce iki sürümde o paragrafı tek başına karşılaştır. Sonra yeni konumundaki madde numarasını kontrol et.",
    en: "A moved paragraph can appear as both a deletion and an addition. Compare that paragraph alone in the two drafts before checking the section number at its new location.",
    de: "Ein verschobener Absatz kann als Löschung und Ergänzung erscheinen. Zuerst den Absatz allein in beiden Entwürfen vergleichen, dann seine neue Abschnittsnummer prüfen.",
    zh: "移动的段落可能同时显示为删除与新增。先只比较两个版本的该段文字，再核对新位置的章节编号。",
  },
};

export function fileCheck(slug: string, locale: Locale) {
  return tips[slug]?.[locale];
}

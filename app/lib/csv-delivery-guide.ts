import type { Tool } from "./tools";
import type { ArticleSection } from "./posts";
import type { Locale } from "./site";

export const csvDeliverySlug = "csv-ndjson-teslim-kalite-rehberi";
export const csvDeliveryUpdated = "2026-12-17";
export const csvDeliveryDescription = {
  "tr": "İki hayalî ürünle CSV aktarımını sınayın: 007 kodu üç haneli kalmalı, A;B tek hücreye sığmalı ve 12 ile 3 adet doğru ürünlerin yanında görünmeli.",
  "en": "Test a CSV delivery with two invented products. Preserve the zeros in 007, keep A;B together and check that the counts of 12 and 3 still belong to the right IDs.",
  "de": "Prüfen Sie eine CSV-Lieferung mit zwei erfundenen Artikeln: 007 behält die Nullen, A;B bleibt ein Feld und die Mengen 12 und 3 bleiben den richtigen Artikeln zugeordnet.",
  "zh": "用两件虚构商品检验 CSV 转换：保留编号 007 的前导零，把 A;B 留在同一单元格，并检查 12 件和 3 件是否仍对应各自的商品。"
};
export const csvDeliverySources = [
  { title: { tr: "RFC 4180: virgülle ayrılmış CSV’de tırnak kuralları", en: "RFC 4180: quoting in comma-delimited CSV", de: "RFC 4180: Anführungszeichen in kommagetrennten CSV-Dateien", zh: "RFC 4180：逗号分隔 CSV 的引号规则" }, url: "https://www.rfc-editor.org/rfc/rfc4180.html#section-2" },
  { title: { tr: "NDJSON 1.0: serileştirme ve satır sonları", en: "NDJSON 1.0: serialization and line endings", de: "NDJSON 1.0: Serialisierung und Zeilenenden", zh: "NDJSON 1.0：序列化与换行" }, url: "https://github.com/ndjson/ndjson-spec" },
];

// Keep the machine-readable fixture identical across the four translations.
const csv = ['id;label;qty', '007;"A;B";12', '008;"Tea & Mint";3'];
const ndjson = ['{"id":"007","label":"A;B","count":12}', '{"id":"008","label":"Tea & Mint","count":3}'];

export const csvDeliverySections: Record<Locale, ArticleSection[]> = {
  tr: [
    {
      heading: "İki ürünle başlayın",
      paragraphs: [
        "Bir stok listesini paylaşmadan önce hayalî iki üründen bir deneme dosyası hazırlayın. Aşağıdaki ilk satır başlık, diğer ikisi kayıttır. Ürün kodları üç karakterlik metin, miktar ise tam sayıdır.",
        "Başlangıç değerlerini bir kenara not edin: 007 için 12, 008 için 3 adet. Dosya başka bir biçime geçtiğinde yalnızca toplamı değil, hangi ürüne kaç adet düştüğünü de karşılaştıracaksınız.",
      ],
      bullets: csv,
    },
    {
      heading: "A;B neden tek alan?",
      paragraphs: [
        "Bu dosyada ayıraç noktalı virgüldür. İlk üründeki iki tırnak, A;B etiketinin tamamını çevreler. Doğru okunduğunda ilk kayıt üç hücre içerir: 007, A;B ve 12.",
        "Tırnakları silip 007;A;B;12 ile deneyin. Başlık üç alan beklerken bu kayıt dört alan verir. Fazla alanı atmayın; kaynak satırdaki etiketi düzeltmeden aktarıma devam etmeyin.",
        "Ayıraç tespit aracı tırnak içindeki noktalı virgülü de sayarsa doğru ayıracı tutarsız gösterebilir. Tırnakları değiştirmeden örneği sütun yeniden adlandırıcıda açıp üç sütunu ve iki ürün kaydını doğrulayın.",
      ],
    },
    {
      heading: "Sütunun adı değişsin, değeri değil",
      paragraphs: [
        "Hedef sistem qty yerine count bekliyor. Yalnızca bu başlığı değiştirin. 007 kodunu sayıya çevirip 7 olarak yazarsanız dosya geçerli görünse bile ürün artık aynı anahtarla bulunamaz.",
        "Hedefte zaten count adında başka bir sütun varsa ikisini aynı başlığa taşımayın. İkinci sütunun “kutu sayısı” mı “adet” mi olduğunu kaynaktan öğrenmeden değerleri birleştirmeyin.",
      ],
    },
    {
      heading: "Her satırda tek kayıt",
      paragraphs: [
        "Aşağıdaki iki satır beklenen NDJSON çıktısıdır. id tırnak içinde kalır; count bir sayıdır. Satırları köşeli parantezle çevirmeyin ve aralarına virgül koymayın.",
        "Dosyayı UTF-8 olarak kaydedin ve son kaydı da satır sonuyla bitirin. CSV’de tırnak içindeki bir hücre iki satıra yayılabilir; böyle bir metindeki satır sonunu JSON dizesine aktarırken gerçek satır sonu değil, kaçış gösterimi kullanılır.",
      ],
      bullets: ndjson,
    },
    {
      heading: "Geçerli JSON yanlış miktarı saklayabilir",
      paragraphs: [
        "İkinci kaydın kapanış ayracını silerseniz o satır JSON olarak okunamaz. Ayracı geri koyup bu kez yalnızca 3 değerini 30 yapın. Her iki satır da okunur ama miktar toplamı 15 yerine 42 olur.",
        "Toplamı kontrol etmek de tek başına yetmez. 12 ile 3 yer değiştirirse toplam yine 15’tir. Karşılaştırmayı kod üzerinden yapın: 007 → 12, 008 → 3.",
      ],
    },
    {
      heading: "HTML önizlemesinde son kontrol",
      paragraphs: [
        "Tabloyu açın: 007’nin ürün adı A;B olarak tek hücrede görünmeli. İkinci ürünün adı Tea & Mint olmalı; HTML kaynağındaki &amp; yazımı, ekrandaki & karakterinin metin olarak temsilidir.",
        "İki satır, iki farklı kod, doğru ürün adları ve toplam 15 adet görüyorsanız bu örnek aktarılmıştır. Bu küçük deneme gerçek dosyanın tarihlerini, ondalık ayracını veya tüm satırlarını doğrulamaz.",
      ],
    },
  ],
  en: [
    {
      heading: "Start with two stock records",
      paragraphs: [
        "Make a tiny stock file before converting a real one. The first line below names the fields; the next two are invented products. Treat each three-character ID as text and each quantity as a whole number.",
        "Write down the expected counts before opening any converter: 12 for 007 and 3 for 008. You will need the individual counts as well as their total when checking the delivery.",
      ],
      bullets: csv,
    },
    {
      heading: "Why A;B belongs in one cell",
      paragraphs: [
        "This file uses a semicolon delimiter. The quotes around A;B keep its semicolon inside the label, so the first record has three fields: 007, A;B and 12.",
        "Remove the quotes and try 007;A;B;12. That record now has four fields under a three-field header. Stop and fix the source label rather than silently discarding the extra field.",
        "If the delimiter detector counts the quoted semicolon too, it can flag the correct delimiter as inconsistent. Leave the quotes alone and use the column renamer to check the three columns and two product records.",
      ],
    },
    {
      heading: "Rename the field without changing the ID",
      paragraphs: [
        "The receiving system calls the quantity count, not qty. Rename only that header. If the importer turns 007 into the number 7, you can lose the product lookup even though the file still opens.",
        "If another source field is already named count, do not map both into the same destination. A carton count and an item count can look alike while measuring different things.",
      ],
    },
    {
      heading: "Write one record per line",
      paragraphs: [
        "The two lines below are the expected NDJSON. The IDs stay in quotes, the counts are numbers, and there is no comma between records or surrounding array.",
        "Write UTF-8 and terminate the final record with a newline too. A quoted CSV field may span physical lines; encode a newline inside a JSON string as an escape rather than splitting the NDJSON record.",
      ],
      bullets: ndjson,
    },
    {
      heading: "Valid JSON can carry the wrong quantity",
      paragraphs: [
        "Delete the closing brace from the second line: that line no longer parses. Restore the brace and change only 3 to 30. A syntax check now passes, but the two counts add up to 42 instead of 15.",
        "Even a correct total can hide a problem. Swapping 12 and 3 leaves the sum at 15. Match the two counts back to their original IDs: 007 → 12 and 008 → 3.",
      ],
    },
    {
      heading: "Read the HTML table as a customer would",
      paragraphs: [
        "The label A;B should occupy one cell beside 007. In the second row the reader should see Tea & Mint; an encoded ampersand (&amp;) in HTML source represents the literal & in the name.",
        "Two records, two distinct IDs, matching labels and 15 items make this sample a pass. They tell you nothing yet about dates, decimal conventions or untested rows in a real file.",
      ],
    },
  ],
  de: [
    {
      heading: "Mit zwei Artikeln anfangen",
      paragraphs: [
        "Legen Sie für den Probelauf eine kleine Bestandsdatei an. Die erste Zeile enthält die Spaltennamen, danach folgen zwei erfundene Artikel. Die dreistelligen Artikelnummern sind Text, die Mengen ganze Zahlen.",
        "Notieren Sie vor dem Import die Sollwerte: 12 Stück für 007 und 3 für 008. Beim Vergleich brauchen Sie sowohl die Summe als auch die Zuordnung zum Artikel.",
      ],
      bullets: csv,
    },
    {
      heading: "Warum A;B in ein Feld gehört",
      paragraphs: [
        "Das Semikolon trennt hier die Felder. Innerhalb der Anführungszeichen von \"A;B\" gehört es dagegen zum Namen. Die erste Datenzeile hat deshalb drei Werte: 007, A;B und 12.",
        "Entfernen Sie die Anführungszeichen: 007;A;B;12 hat vier Felder, die Kopfzeile aber nur drei. Verwerfen Sie nicht einfach den letzten Wert. Korrigieren Sie die Schreibweise des Namens in der Quelle.",
        "Zählt die Trennzeichenerkennung auch das Semikolon in Anführungszeichen mit, kann sie das richtige Trennzeichen als uneinheitlich einstufen. Lassen Sie die Anführungszeichen stehen und prüfen Sie die drei Spalten und zwei Datensätze im Spaltenumbenenner.",
      ],
    },
    {
      heading: "Den Spaltennamen ändern, die Nummer behalten",
      paragraphs: [
        "Das Zielsystem erwartet count statt qty. Benennen Sie nur diese Spalte um. Wird aus 007 die Zahl 7, lässt sich der Artikel trotz lesbarer Datei unter der ursprünglichen Nummer nicht mehr finden.",
        "Gibt es in der Quelldatei bereits eine Spalte count, dürfen nicht beide Felder denselben Zielnamen erhalten. Prüfen Sie zunächst, ob beispielsweise eines die Kartons und das andere die Einzelstücke zählt.",
      ],
    },
    {
      heading: "Ein Datensatz pro Zeile",
      paragraphs: [
        "Die beiden folgenden Zeilen zeigen die erwartete NDJSON-Ausgabe. Die Artikelnummern stehen in Anführungszeichen, die Mengen nicht. Zwischen den Datensätzen steht kein Komma; eine umschließende Liste gibt es nicht.",
        "Speichern Sie die Datei in UTF-8 und schließen Sie auch die letzte Zeile mit einem Zeilenumbruch ab. Ein mehrzeiliges CSV-Feld kann ein einziger Wert sein. Im JSON-Text wird der Umbruch innerhalb der Zeichenkette als Escape-Sequenz dargestellt.",
      ],
      bullets: ndjson,
    },
    {
      heading: "Gültiges JSON ist noch kein richtiger Bestand",
      paragraphs: [
        "Entfernen Sie die schließende geschweifte Klammer in Zeile zwei. Diese Zeile lässt sich nicht mehr als JSON lesen. Setzen Sie die Klammer zurück und ändern Sie nur 3 in 30: Nun stimmt die Syntax, aber die Menge beträgt 42 statt 15.",
        "Werden dagegen 12 und 3 vertauscht, bleibt die Summe bei 15. Vergleichen Sie daher jede Menge mit ihrer Artikelnummer: 007 → 12, 008 → 3.",
      ],
    },
    {
      heading: "Die fertige Tabelle nachlesen",
      paragraphs: [
        "Neben 007 muss A;B in genau einer Zelle stehen. In der zweiten Zeile soll Tea & Mint erscheinen. Im HTML-Quelltext kann das kaufmännische Und als &amp; stehen; angezeigt wird das Zeichen &.",
        "Zwei Datensätze, zwei verschiedene Nummern, unveränderte Namen und zusammen 15 Stück: Damit ist dieser Probelauf bestanden. Ob Datumsangaben, Dezimaltrennzeichen und weitere Zeilen einer echten Lieferung stimmen, bleibt separat zu prüfen.",
      ],
    },
  ],
  zh: [
    {
      heading: "先记下两件商品的库存",
      paragraphs: [
        "先用两件虚构商品做测试。下面第一行是表头，后面两行才是数据。商品编号是三位文本，不是数字；库存数量是整数。",
        "转换前先记下结果：007 有 12 件，008 有 3 件。交付时既要核对总数，也要确认每件商品对应的数量。",
      ],
      bullets: csv,
    },
    {
      heading: "为什么 A;B 不能拆成两列",
      paragraphs: [
        "这份文件用半角分号分隔字段。A;B 两侧的英文双引号表示中间的分号是名称的一部分。因此，第一条记录有三个字段：007、A;B 和 12。",
        "去掉引号再看：007;A;B;12 会得到四个字段，但表头只定义了三个。遇到这种情况，不要直接丢掉多出的一列，应先修正原文件中的名称。",
        "如果分隔符检测器把引号内的分号也算进去，正确的分隔符就可能被标为不一致。不要删除引号；可以用列重命名器核对是否仍有三列和两条商品记录。",
      ],
    },
    {
      heading: "改列名时别改商品编号",
      paragraphs: [
        "接收方要求数量列叫 count，而不是 qty。只改列名即可。如果导入时把 007 变成数字 7，即使文件还能打开，也可能无法用原编号找到商品。",
        "如果原文件已经有一列叫 count，不要把两列映射到同一个名称。先弄清楚其中一列统计的是否是箱数，而另一列统计的是件数。",
      ],
    },
    {
      heading: "每行写一条 NDJSON 记录",
      paragraphs: [
        "下面两行是预期输出。商品编号要加英文双引号，数量不加。两条记录之间不用逗号，外面也不加数组的方括号。",
        "以 UTF-8 编码保存，最后一条记录后也要换行。CSV 中带引号的单元格可以跨行；写入 JSON 字符串时，要用转义形式表示内容中的换行，不能把一条 NDJSON 记录拆成两行。",
      ],
      bullets: ndjson,
    },
    {
      heading: "语法正确，数量仍可能出错",
      paragraphs: [
        "去掉第二行末尾的右花括号，此行就不能解析为 JSON。补回括号，再把 3 改成 30。两行都能解析，但库存合计变成了 42 件，而不是 15 件。",
        "总数正确也不一定代表没有错误。如果把 12 和 3 对调，合计仍然是 15。请按商品编号核对：007 → 12，008 → 3。",
      ],
    },
    {
      heading: "最后看一眼读者看到的表格",
      paragraphs: [
        "007 对应的名称 A;B 应完整出现在一个单元格里。第二行应显示 Tea & Mint；HTML 源码中的 &amp; 是字符 & 的一种写法，不是商品名中多出的字母。",
        "两条记录、两个不同的编号、相同的商品名、合计 15 件，说明这组样本通过了检查。真实文件中未测试的日期、小数格式和其他记录，还要另外核对。",
      ],
    },
  ],
};

// The tools keep their own catalog copy. Only this guide gets fixture-specific checks.
const practice: Record<string, Record<Locale, [string, string, string, string]>> = {
  "csv-ayirac-tespit-araci": {
    tr: ["Üç CSV satırını, A;B etiketinin tırnaklarını koruyarak yapıştırın.","Noktalı virgül satırını okuyun; sonucu kesin karar değil ipucu sayın.","Güçlü aday çıkmazsa tırnakları silmeyin. Yeniden adlandırıcıda üç sütun ve iki kayıt arayın.","A;B tek hücredir. Ayıraç puanı bunu tek başına doğrulamaz."],
    en: ["Paste all three CSV lines, leaving the quotes around A;B in place.","Read the semicolon row as a clue, not a final decision.","If no strong candidate appears, keep the quotes. Use the renamer to check for three columns and two records.","A;B belongs in one cell. A delimiter score alone cannot prove it."],
    de: ["Fügen Sie alle drei CSV-Zeilen ein. Lassen Sie die Anführungszeichen um A;B stehen.","Lesen Sie die Bewertung des Semikolons als Hinweis, nicht als Nachweis.","Kein starker Kandidat? Behalten Sie die Anführungszeichen. Prüfen Sie mit dem Spaltenumbenenner, ob drei Spalten und zwei Datensätze erhalten bleiben.","A;B gehört in eine Zelle. Die Bewertung des Trennzeichens allein belegt das nicht."],
    zh: ["粘贴全部三行 CSV，保留 A;B 两侧的英文双引号。","查看分号的检测结果，但不要仅凭评分来选分隔符。","如果没有强候选，不要去掉引号。用列重命名器交叉核对：应有三列、两条数据记录。","A;B 应留在一个单元格。仅凭分隔符评分不能证明这一点。"],
  },
  "csv-sutun-yeniden-adlandirici": {
    tr: ["CSV örneğini birinci, qty=count eşlemesini ikinci alana girin.","Başlığı yeniden adlandırıp çıktıdaki ilk veri satırını inceleyin.","id hâlâ 007, etiket hâlâ A;B, miktar hâlâ 12 olmalı.","İki kayıt, üç sütun; yalnızca qty başlığı count olur."],
    en: ["Paste the CSV in the first field and qty=count in the mapping field.","Rename the column and inspect the first data record in the result.","Its ID should still be 007, its label A;B and its quantity 12.","Two records, three columns; only the qty header becomes count."],
    de: ["Geben Sie die CSV ins erste Feld ein, die Zuordnung qty=count ins zweite.","Benennen Sie die Spalte um und lesen Sie die erste Datenzeile im Ergebnis.","Die Nummer muss 007 bleiben, der Name A;B und die Menge 12.","Zwei Datensätze und drei Spalten; nur die Überschrift qty wird zu count."],
    zh: ["在第一个输入框粘贴 CSV，在映射框填写 qty=count。","执行重命名，再查看输出中的第一条数据记录。","编号仍应为 007，名称应为 A;B，数量应为 12。","仍有两条记录、三列，只有列名 qty 变为 count。"],
  },
  "ndjson-toplu-dogrulayici": {
    tr: ["NDJSON örneğindeki iki nesneyi ayrı satırlara yapıştırın.","Önce olduğu gibi, sonra ikinci kaydın kapanış ayracını silerek çalıştırın.","Hata ikinci satırda görünmeli. Ayracı geri koyup miktarlar 12 ve 3 mü bakın.","İlk denemede iki geçerli nesne; bozuk denemede ilk kayıt geçerli kalır."],
    en: ["Paste the two NDJSON objects on separate lines.","Run once as written, then again without the closing brace on line two.","The error should point to line two. Restore the brace and check the counts, 12 and 3.","Two valid objects in the first run; the first object still parses in the broken run."],
    de: ["Fügen Sie die zwei NDJSON-Objekte in getrennten Zeilen ein.","Prüfen Sie zuerst das Original, dann eine Kopie ohne die schließende Klammer in Zeile zwei.","Der Fehler muss auf Zeile zwei verweisen. Setzen Sie die Klammer zurück und prüfen Sie die Mengen 12 und 3.","Zuerst zwei gültige Objekte; im zweiten Lauf bleibt das erste Objekt gültig."],
    zh: ["把两条 NDJSON 对象分别贴在两行。","先验证原文，再删除第二行末尾的右花括号并重新验证。","错误应指向第二行。补回括号，再核对两个数量是否为 12 和 3。","第一次两个对象均有效；第二次第一条记录仍可解析。"],
  },
  "csv-html-tablo-donusturucu": {
    tr: ["Tablo aracına CSV örneğini yapıştırın; NDJSON çıktısını kullanmayın.","Üretilen HTML’de başlıkları ve iki gövde satırını okuyun.","A;B tek hücre olmalı. Kaynakta Tea &amp; Mint, gösterilen metinde Tea & Mint arayın.","Üç başlık, iki ürün; kimlik hücresinde 7 değil 007 bulunur."],
    en: ["Give the table converter the original CSV, not the NDJSON output.","Inspect the generated HTML headings and the two table body rows.","A;B must occupy one cell. Look for Tea &amp; Mint in the source and Tea & Mint in the displayed text.","Three headings, two products; the ID cell contains 007 rather than 7."],
    de: ["Verwenden Sie für die HTML-Tabelle die ursprüngliche CSV, nicht das NDJSON.","Lesen Sie die Spaltenüberschriften und die beiden Datenzeilen im HTML-Code.","A;B gehört in eine Zelle. Im Quelltext steht Tea &amp; Mint, im angezeigten Text Tea & Mint.","Drei Überschriften, zwei Artikel; in der Nummernzelle steht 007, nicht 7."],
    zh: ["在表格转换器中粘贴原始 CSV，而不是 NDJSON 输出。","在生成的 HTML 中检查表头和两个数据行。","A;B 应在同一个单元格内。源码中应是 Tea &amp; Mint，显示文字应是 Tea & Mint。","三个表头、两件商品；编号单元格中应是 007，而不是 7。"],
  },
};

export function csvDeliveryPractice(slug: string, locale: Locale, tools: Tool[]): Tool[] {
  if (slug !== csvDeliverySlug) return tools;
  return tools.map((tool) => {
    const row = practice[tool.slug]?.[locale];
    if (!row) return tool;
    const [prepare, run, verify, result] = row;
    return { ...tool, steps: { ...tool.steps, [locale]: [prepare, run, verify] }, short: { ...tool.short, [locale]: result } };
  });
}

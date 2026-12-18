import type { LocalizedGuide } from "./localized-guides";
import type { ArticleSection, Post } from "./posts";
import type { Locale } from "./site";

type GuideSource = { url: string; title: Record<Locale, string> };
type GuideCase = {
  sections: Record<Locale, ArticleSection[]>;
  descriptions: Record<Locale, string>;
  sources: GuideSource[];
};

const section = (heading: string, ...paragraphs: string[]): ArticleSection => ({ heading, paragraphs });
const items = '[{"id":"P-07"},{"id":"P-11"},{"id":"P-20"}]';
const schema = '{"type":"object","properties":{"items":{"type":"array","examples":[' + items + ']}}}';
const sizeProbe = '{"type":"array","minItems":6,"items":{"type":"integer"}}';
const explicitSix = '{"type":"array","examples":[[0,1,2,3,4,5]]}';
const basePrefs = '{"prefs":{"lang":"tr","limit":2}}';
const overridePrefs = '{"prefs":{"limit":"4"}}';
const pageKeys = "page=2 ve size=2";

const jsonCase: GuideCase = {
  descriptions: {
    tr: "Üç ürün koduyla JSON örneği üretin, dizi yolunu sınayın, birleştirmede tür hatasını bulun ve son sayfayı kontrol edin.",
    en: "Use three product IDs to generate a JSON sample, check an array path, catch a merge type change, and test the last page.",
    de: "Mit drei Produkt-IDs ein JSON-Beispiel erzeugen, einen Array-Pfad prüfen, einen Typwechsel beim Merge erkennen und die letzte Seite testen.",
    zh: "用三个产品编号生成 JSON 样本，核对数组路径，发现合并造成的类型变化，并测试末页。",
  },
  sources: [
    { url: "https://json-schema.org/understanding-json-schema/reference/annotations",
      title: { tr: "JSON Schema: examples ve default açıklamaları", en: "JSON Schema: examples and default annotations", de: "JSON Schema: Annotationen examples und default", zh: "JSON Schema：examples 和 default 注解" } },
    { url: "https://www.rfc-editor.org/rfc/rfc8259#section-5",
      title: { tr: "RFC 8259: JSON dizileri", en: "RFC 8259: JSON arrays", de: "RFC 8259: JSON-Arrays", zh: "RFC 8259：JSON 数组" } },
  ],
  sections: {
    tr: [
      section("Üç ürün koduyla beklenen yanıtı sabitleyin",
        "Küçük bir ürün listesi düşünün: P-07, P-11, P-20. Amacımız, ikinci ürünü çekmenin ve son sayfayı göstermenin aynı veriyle tekrarlanabilmesi. JSON Örnek Veri Üretici’ye şu tek satırı yapıştırın: " + schema,
        "Çıktı bir nesne olmalı: items dizisinde üç ürün aynı sırayla görünmeli. Bu örnekte üretici examples içindeki ilk değeri kopyalar. Bir örneğin ekrana gelmesi, ürün listesinin şemaya uygun olduğunu göstermez."),
      section("Üretilen örneğin kurala uymadığı bir durum",
        "Üreticide şu küçük şemayı ayrıca deneyin: " + sizeProbe + ". Hazır examples değeri olmayan bu şemada araç minItems üzerinden otomatik üretimi beş öğeyle sınırlıyor. Bu beş öğe minItems:6 koşulunu karşılamaz; ayrı bir doğrulayıcı kullanın.",
        "Bir de açık örnekle deneyin: " + explicitSix + ". Bu kez altı öğe korunmalı. JSON Schema’daki examples bir açıklama alanıdır; bir örnek üretmek onu doğrulamakla aynı şey değildir."),
      section("İkinci ürünü alın; eksik yolu yok saymayın",
        "Örnek nesnenin tamamını JSON Yol Değeri Çıkarıcı’ya verin. Yol alanına items[1].id yazın; beklenen sonuç \"P-11\". İlk öğenin indisi 0 olduğu için 1 ikinci öğeyi verir.",
        "items[3].id bulunmamalı; üç öğenin en büyük indisi 2. Bu araç basit nokta ve sayısal köşeli parantez gösterimini kullanır; bir JSONPath motoru gibi düşünmeyin."),
      section("Ayarları birleştirirken 4 ile \"4\" arasındaki fark",
        "JSON Nesne Birleştirme aracının soluna " + basePrefs + ", sağına " + overridePrefs + " girin. Derin mod lang alanını korur, limit değerini \"4\" yapar ve .prefs.limit tür çakışmasını gösterir.",
        "Sığ modda sağdaki prefs nesnesi soldakinin yerini alır; lang kaybolur. Bu örnekte kabul ölçütü, lang korunurken limit’in sayı 4 olmasıdır. Önce sağdaki değerin tırnaklarını düzeltin; uyarısız birleştirmeyi tek başına veri sözleşmesi saymayın."),
      section("Son sayfayı ve sonrasını ayrı sınayın",
        "Sayfalama aracına nesnenin tamamını değil, şu diziyi verin: " + items + ". Ayar alanında iki ayrı satır kullanın: " + pageKeys + ". İkinci sayfa yalnız P-20 içermeli.",
        "page=3 ve size=2 ile çıktı [] olmalı. Burada boş sonuç, bu sabit dizide ileri sayfaya gidildiğini gösterir; çağrılmayan bir API’nin HTTP davranışını açıklamaz. Sayfalara bölmeden önce kayıtların sırasını belirleyin ve birleştirilen ayarların türlerini ayrı kontrol edin."),
      section("Açık null ile bulunmayan alanı ayrı teslim edin",
        "Yeni bir katalog örneği olarak {\"items\":[{\"id\":\"P-07\"},{\"id\":null},{}]} kullanın. items[1].id sonucu JSON null olmalıdır; items[2].id bir yol hatasıdır. İlkinde alan gönderen tarafından açık bırakılmıştır, ikincisinde hiç gönderilmemiştir; ikisini boş dizeye dönüştürmeyin.",
        "Alıcıya iki beklenen sonucu ayrı yazın. Sözleşme kimlik zorunlu diyorsa null ancak şema açıkça izin verdiğinde geçebilir; yol sorgusunun başarılı olması şema doğrulaması değildir."),
    ],
    en: [
      section("Start with three product IDs",
        "Imagine a catalogue with P-07, P-11, and P-20. A colleague should be able to pick the second product and open the last page using exactly the same data. Paste this single line into JSON Sample Generator: " + schema,
        "Expect an object whose items array contains the three products in that order. The generator copies the first value under examples here. Seeing your fixture on screen does not mean a schema validator has accepted it."),
      section("Try a sample that fails its own schema",
        "In the generator, replace the input with " + sizeProbe + ". Without an explicit example, this tool caps the array it generates from minItems at five. Those five items do not meet minItems:6; check the output with a validator.",
        "Now supply an explicit example: " + explicitSix + ". All six items should be retained. The examples annotation describes possible values; generating a sample does not validate it."),
      section("Find the second item and reject a missing path",
        "Paste the whole generated object into JSON Path Extractor. Set the path to items[1].id. The result must be \"P-11\": index 0 is the first element, so index 1 is the second.",
        "Try items[3].id next. With just three products, index 3 is absent and the tool reports a missing path. It accepts a small dot-and-bracket notation, not the full JSONPath language."),
      section("Keep preferences without swapping a number for text",
        "In JSON Object Merge, use " + basePrefs + " on the left and " + overridePrefs + " on the right. In deep mode the result keeps lang, changes limit to \"4\", and flags the type conflict at .prefs.limit.",
        "Shallow mode replaces prefs as a whole and loses lang. Our acceptance check is that lang is still present and limit equals the number 4. Remove the accidental quotes in the right-hand input; use your schema to enforce the contract."),
      section("Check the last product and the empty page",
        "Send the array, not its wrapper object, to the pagination planner: " + items + ". Enter page=2 and size=2 as separate lines. Page two should return only P-20.",
        "With page=3 and size=2 the slice is []. That is a result for this fixed array, not evidence about an API’s HTTP status or database order. Decide on a stable record order before slicing."),
      section("Distinguish an explicit null from a missing field",
        "Try a new catalogue input: {\"items\":[{\"id\":\"P-07\"},{\"id\":null},{}]}. The items[1].id path returns JSON null; items[2].id fails because the field is absent. Do not convert both cases to an empty string: the first record explicitly includes the field, the second does not.",
        "Give the receiving editor both expected outcomes separately. If the contract requires a product ID, null is allowed only if the schema permits it. A successful path lookup is not schema validation."),
    ],
    de: [
      section("Drei Produkt-IDs als feste Testdaten verwenden",
        "Ein kleiner Katalog enthält P-07, P-11 und P-20. Andere sollen mit denselben Daten das zweite Produkt auswählen und die letzte Seite prüfen können. Dazu diese Zeile in den JSON-Beispieldatengenerator einfügen: " + schema,
        "Erwartet wird ein Objekt, dessen Array items die drei Produkte in dieser Reihenfolge enthält. Der Generator übernimmt hier den ersten Wert aus examples. Das sichtbare Beispiel ist noch kein Nachweis einer Schema-Validierung."),
      section("Ein Beispiel erzeugen, das sein Schema nicht erfüllt",
        "Im Generator die Eingabe durch " + sizeProbe + " ersetzen. Ohne ein vorgegebenes Beispiel begrenzt das Werkzeug das aus minItems erzeugte Array auf fünf Einträge. Damit ist minItems:6 nicht erfüllt; das Ergebnis mit einem Validator prüfen.",
        "Nun ein konkretes Beispiel vorgeben: " + explicitSix + ". Alle sechs Einträge sollten erhalten bleiben. Die Annotation examples erläutert mögliche Werte; die Beispielderzeugung ersetzt keine Validierung."),
      section("Den zweiten Eintrag holen und einen fehlenden Pfad erkennen",
        "Das ganze erzeugte Objekt in den JSON-Pfadextraktor einsetzen. Im Pfadfeld items[1].id eintragen. Erwartet wird \"P-11\": Index 0 ist der erste, Index 1 der zweite Eintrag.",
        "Anschließend items[3].id versuchen. Bei drei Produkten fehlt Index 3; der Extraktor meldet einen fehlenden Pfad. Er unterstützt einfache Punkte und numerische Klammern, nicht die vollständige JSONPath-Sprache."),
      section("Beim Zusammenführen keine Zahl in Text verwandeln",
        "Im Werkzeug zum Zusammenführen von JSON-Objekten links " + basePrefs + " und rechts " + overridePrefs + " einfügen. Im tiefen Modus bleibt lang erhalten; limit wird zu \"4\" und .prefs.limit als Typkonflikt gemeldet.",
        "Im flachen Modus ersetzt das rechte Objekt prefs vollständig; lang fehlt. Abnahmebedingung: lang bleibt erhalten und limit ist die Zahl 4. Dazu rechts die versehentlichen Anführungszeichen entfernen und das Ergebnis zusätzlich gegen das Schema prüfen."),
      section("Das letzte Produkt und die leere Seite prüfen",
        "Für die Seitenplanung nur dieses Array einsetzen, nicht das umgebende Objekt: " + items + ". page=2 und size=2 auf getrennten Zeilen eingeben. Seite zwei enthält nur P-20.",
        "page=3 mit size=2 liefert []. Das gilt für dieses feste Array und sagt nichts über HTTP-Status oder Datenbankreihenfolge aus. Vor dem Aufteilen eine stabile Reihenfolge der Datensätze festlegen."),
      section("Explizites null und ein fehlendes Feld getrennt übergeben",
        "Eine neue Katalogprobe: {\"items\":[{\"id\":\"P-07\"},{\"id\":null},{}]}. items[1].id liefert JSON null; items[2].id scheitert, weil das Feld fehlt. Ersetzen Sie nicht beides durch leeren Text: Im ersten Datensatz ist das Feld ausdrücklich vorhanden, im zweiten nicht.",
        "Halten Sie beide Sollwerte getrennt für die übernehmende Person fest. Auch bei einem vorhandenen Feld ist null nur zulässig, wenn das Schema es erlaubt. Ein erfolgreicher Pfadzugriff ist keine Schemavalidierung."),
    ],
    zh: [
      section("先用三个固定的产品编号",
        "小目录里有 P-07、P-11 和 P-20。让同事用同一份数据复现两件事：取出第二个产品，打开最后一页。把下面一行粘到 JSON 示例数据生成器：" + schema,
        "预期输出是一个对象，items 数组按原顺序包含三个产品。这个例子里，生成器取 examples 的第一个值。看到结果，不代表它已经通过架构验证。"),
      section("让样本故意不满足架构",
        "把生成器的输入改成 " + sizeProbe + "。没有提供显式示例时，工具根据 minItems 生成的数组最多只有五项。这五项不满足 minItems:6，应交给验证器核对。",
        "再提供一个显式示例：" + explicitSix + "。这次应保留全部六项。examples 注解用于说明可能的值；生成样本不等于验证样本。"),
      section("取第二项，并确认缺失路径确实报错",
        "把生成的整个对象送进 JSON 路径提取工具。在路径栏输入 items[1].id，预期得到 \"P-11\"。数组从索引 0 开始，索引 1 对应第二项。",
        "再试 items[3].id。这里只有三个产品，索引 3 不存在，工具应报告路径找不到。它支持简单点号和数字方括号，并非完整的 JSONPath 引擎。"),
      section("合并时区分数字 4 和文本 \"4\"",
        "在 JSON 对象合并工具的左边填 " + basePrefs + "，右边填 " + overridePrefs + "。选择深度合并：lang 保留，limit 变成字符串 \"4\"，而 .prefs.limit 会出现类型冲突提示。",
        "浅层合并会整体替换 prefs，lang 随之消失。这个例子的验收条件是既保留 lang，又让 limit 等于数字 4。先去掉右侧值的引号，再用架构检查结果。"),
      section("末页只有一个产品，后面应为空",
        "在分页规划工具中粘贴数组本身，不要粘外层对象：" + items + "。把 page=2 和 size=2 分别写在两行。第二页只应包含 P-20。",
        "把页码改成 page=3，保持 size=2，输出应为 []。这只表示当前固定数组的切片为空，不说明接口会返回哪个 HTTP 状态。分页前先确定数据的稳定顺序。"),
      section("区分显式 null 与字段完全缺失",
        "试一份新目录样本：{\"items\":[{\"id\":\"P-07\"},{\"id\":null},{}]}。路径 items[1].id 返回 JSON null；items[2].id 因字段不存在而失败。不要把二者都改成空字符串：第二条显式保留了该字段，第三条没有提供它。",
        "给接收方分别写下两个预期结果。合同要求产品编号时，只有架构允许 null 才能接受；路径读取成功不能代替架构验证。"),
    ],
  },
};

const headingBefore = {
  tr: ["# Fotoğraf yükle", "### Boyut sınırı", "## Yükleme başarısızsa"],
  en: ["# Upload a photo", "### Size limit", "## If the upload fails"],
  de: ["# Foto hochladen", "### Größenlimit", "## Wenn der Upload fehlschlägt"],
  zh: ["# 上传照片", "### 文件大小限制", "## 上传失败时"],
};
const termRule = { tr: "erişim kodu=jeton", en: "access code=token", de: "Zugangscode=Token", zh: "访问码=令牌" };
const termSample = {
  tr: "Jeton ekranda. Yeni jeton alın.",
  en: "Use the token. Save the token.",
  de: "Der Token ist sichtbar. Kopieren Sie den Token.",
  zh: "令牌显示在屏幕上。请复制令牌。",
};
const writingCase: GuideCase = {
  descriptions: {
    tr: "Fotoğraf yükleme yardım metninde başlık sıçramasını ve terim tutarsızlığını bulun; otomatik dil sinyallerini gerçek bir görevle sınayın.",
    en: "Find a heading jump and inconsistent terminology in photo-upload help, then check what automated writing signals miss.",
    de: "Einen Überschriftensprung und uneinheitliche Begriffe in einer Foto-Upload-Hilfe finden und automatische Textsignale richtig einordnen.",
    zh: "用照片上传帮助页检查标题跳级和术语不一致，并用真实任务验证自动文字检查遗漏了什么。",
  },
  sources: [{ url: "https://www.w3.org/WAI/tutorials/page-structure/headings/",
    title: { tr: "W3C WAI: erişilebilir başlık yapısı", en: "W3C WAI: accessible heading structure", de: "W3C WAI: barrierefreie Überschriftenstruktur", zh: "W3C WAI：无障碍标题结构" } }],
  sections: {
    tr: [
      section("Yükleme durduğunda okuyucu neyi arar?",
        "Bir okuyucu fotoğrafını yükleyemedi. Yardım sayfasında önce boyut sınırını, sonra kendi dosyası büyükse yapacağı işlemi arar. “Yükleme başarısızsa” başlığı bu görevi, “Diğer bilgiler” başlığından daha iyi tarif eder.",
        "Örnek bir koşul yazın: “Dosya 2 MB’tan büyükse daha küçük bir kopya yükleyin.” 2 MB burada yalnızca örnek ürün sınırıdır. Metni kısaltırken koşulu ve eylemi koruyun."),
      section("Bir hata bulun, sonra aynı girdiyi düzeltin",
        "Başlık Hiyerarşisi Denetleyici’ye şu üç satırı, araya boş satır koymadan girin: " + headingBefore.tr.join(" / ") + ". Eğik çizgileri değil, satır sonlarını kullanın. Beklenen: ikinci satırda H1 → H3 sıçraması, toplam 1 sorun.",
        "Boyut sınırının başındaki ### işaretini ## yapın. Bu örnekte sorun sayısı 0 olmalı. Bir başlığın daha büyük görünmesi için seviyesini değiştirmeyin; gerçek HTML’de, doğru bölümün alt başlığı olduğunu kontrol edin."),
      section("Ekranda ve yardımda aynı adı kullanın",
        "Terim Tutarlılık Denetleyici’nin metin alanına “" + termSample.tr + "” yazın. Kural alanına " + termRule.tr + " girin. Beklenen: yasak varyant için 2 kullanım.",
        "İki “jeton” kullanımını uygun çekimle erişim kodu olarak yazdığınızda varyant sayısı 0 olur. Araç alt dize eşleştirdiği için başka bir kelimenin içinde yakaladığı ifadeyi bağlama bakmadan değiştirmeyin."),
      section("Sayıya bakın, sonra Türkçe cümleyi okuyun",
        "Cümle Uzunluğu Dağılımı’na “Fotoğrafı seç. Boyutu kontrol et.” yazın. Bir cümle 2, öteki 3 kelime: ikisi de 1–8 aralığına düşer. Cümleyi kısaltmak için boyut koşulunu çıkarırsanız puan iyileşse bile yönerge bozulur.",
        "Sade Dil Kontrolü, “Yükleme kapsamında dosyayı inceleyin.” örneğinde kapsamında ifadesini işaretler. Diğer bütün zor ifadeleri bildiğini varsaymayın."),
      section("Geçiş sözcüğü ile mantıksal bağı ayırın",
        "Paragraf Geçiş Analizörü’nde iki paragraf deneyin: “Dosya boyutunu görün.” ve boş satırdan sonra “Bu nedenle gerekirse daha küçük kopyayı yükleyin.” İkinci paragrafta tanınan bir bağlayıcı bulunur; fakat bu, ilk cümlenin gereken 2 MB koşulunu anlattığı anlamına gelmez.",
        "Son kontrolde mobilde bir okurdan sınırı ve sonraki adımı bulmasını isteyin. Başlık yapısını, terim ve koşul doğruluğunu birlikte doğrulamadan yalnız bir sayacı geçmek yeterli değil."),
      section("Yardım metnini açıklama yapmadan birine verin",
        "Bir kişiye yalnız yeni yardım metnini ve iki uydurma fotoğraf durumu verin: ilki boyut sınırında, ikincisi sınırın üstünde. Kamera erişimi veya gerçek fotoğraf gerekmez. Nerede sınırı aradığını, hangi durumda yeniden denediğini ve hata metninden sonraki hareketini sorun; ekrandaki kontrol adını metinden birebir bulabilmeli.",
        "İkinci durumda kişi yardım istemeden küçültülmüş kopyayı seçemiyorsa sorun hâlâ anlatımdadır. Yalnız o cümleyi düzenleyin, aynı iki durumu tekrar verin ve öncekiyle farkı not alın."),
    ],
    en: [
      section("What does a reader need when the upload fails?",
        "A reader couldn’t upload a photo. They need the size limit first, then a remedy if their file is too large. “If the upload fails” gives them a better destination than “More information.”",
        "Try a rule such as “If the file is over 2 MB, upload a smaller copy.” The 2 MB limit is invented for this exercise. A shorter sentence is only better if both the condition and the action survive."),
      section("Make a heading jump visible, then remove it",
        "Give Heading Hierarchy Checker these three lines, with no blank lines: " + headingBefore.en.join(" / ") + ". Use line breaks, not the slashes. Expect one issue: an H1 → H3 jump at line two.",
        "Change the size-limit heading from ### to ## and run it again. The issue count should drop to 0. Choose the heading level by its role in the real HTML, not by the font size you want."),
      section("Use the same term in the interface and the help",
        "Paste “" + termSample.en + "” in Terminology Consistency Checker. Put " + termRule.en + " in the rule field. Expect 2 uses of the flagged variant.",
        "Replace both instances of token with access code to get 0 instances. The matcher can find a piece of a longer word, so inspect each occurrence and check what the interface actually says."),
      section("Keep the condition when you shorten the copy",
        "Try “Pick a photo. Check its size.” in Sentence Length Distribution. There are two sentences of three words each, both in the 1–8 bin. This is a way to spot long sentences, not a test of whether the instruction is useful.",
        "Plain Language Check flags utilise in “Utilise a smaller copy.” The list is finite. “Use a smaller copy” is clearer, but it still needs a reason that tells the reader when to do it."),
      section("A transition is not evidence of a coherent explanation",
        "In Paragraph Transition Analyzer, enter “Check the file size.” Then add a blank line and “Therefore upload a smaller copy.” The second paragraph has a recognised connector. The conditions still need work: the reader hasn't been told when the file is too large.",
        "Finish with a task, not a score. On a phone, can someone find the limit and say what to do with an oversized photo? Verify the wording, heading structure, and numerical condition together."),
      section("Hand the help page to a reader without coaching",
        "Give someone the revised help and two fictional photo cases: one exactly at the stated size limit and one above it. No photo or camera access is needed. Ask where they found the limit and what they would do after the error. They should be able to match the written action to the exact interface label.",
        "If they cannot find the smaller-copy action in the second case without help, fix that sentence and repeat the same two cases. Record the first wrong turn, not another automated writing score."),
    ],
    de: [
      section("Was sucht jemand nach einem fehlgeschlagenen Upload?",
        "Jemand kann ein Foto nicht hochladen. Zuerst braucht die Person das Größenlimit, danach einen Schritt für den Fall, dass die Datei zu groß ist. „Wenn der Upload fehlschlägt“ verrät mehr als „Weitere Informationen“.",
        "Als Übung: „Ist die Datei größer als 2 MB, laden Sie eine kleinere Kopie hoch.“ Die 2 MB sind nur ein Beispielwert. Eine kürzere Formulierung ist nur dann besser, wenn Bedingung und Handlung erhalten bleiben."),
      section("Einen Überschriftensprung finden und beheben",
        "Diese drei Zeilen ohne Leerzeilen in die Überschriftenprüfung einfügen: " + headingBefore.de.join(" / ") + ". Zeilenumbrüche verwenden, keine Schrägstriche. Erwartet wird ein Befund: ein Sprung H1 → H3 in Zeile zwei.",
        "Vor Größenlimit ### durch ## ersetzen und erneut prüfen: 0 Befunde. Im HTML richtet sich die Ebene nach dem Zusammenhang des Abschnitts, nicht nach der gewünschten Schriftgröße."),
      section("Oberfläche und Hilfe sollen dasselbe Wort verwenden",
        "In der Terminologieprüfung den Text „" + termSample.de + "“ und die Regel " + termRule.de + " eingeben. Erwartet werden 2 Fundstellen für die abweichende Bezeichnung.",
        "Mit zweimal Zugangscode sinkt die Anzahl auf 0. Die Suche arbeitet mit Teilzeichenfolgen, also zuerst den Kontext prüfen und mit der tatsächlichen Beschriftung in der Oberfläche vergleichen."),
      section("Beim Kürzen die wichtige Bedingung behalten",
        "„Bild auswählen. Größe prüfen.“ in die Satzlängenverteilung eingeben. Die zwei Sätze haben jeweils zwei Wörter und landen beide im Bereich 1–8. Das ist kein Beleg dafür, dass Leser die erlaubte Dateigröße kennen.",
        "Die Prüfung auf einfache Sprache hat keine umfassende deutsche Wortliste. Bei „Die Übertragung ist durchzuführen.“ bleibt sie in diesem Beispiel ohne Befund. Das ist ein Grund zum Nachlesen, nicht zur Freigabe."),
      section("Fehlender Treffer heißt nicht fehlender Zusammenhang",
        "„Prüfen Sie die Dateigröße.“ eingeben, eine Leerzeile setzen und danach „Daher laden Sie bei Bedarf eine kleinere Kopie hoch.“ schreiben. Die Übergangsprüfung erkennt Daher in diesem Beispiel nicht. Der Zusammenhang kann dennoch vorhanden sein.",
        "Am Ende am Handy testen: Findet eine Person das Größenlimit und kann sie den nächsten Schritt nennen? Überschriften, Begriffe und Zahlen gemeinsam prüfen, statt nur einen automatisch berechneten Wert zu übernehmen."),
      section("Den Hilfetext ohne mündliche Erklärung weitergeben",
        "Geben Sie einer Person nur den neuen Hilfetext und zwei erfundene Fälle: ein Foto genau an der Größenobergrenze und eines darüber. Es braucht weder ein echtes Foto noch Kamerazugriff. Fragen Sie, wo sie die Grenze und den nächsten Schritt findet; die Bezeichnung der Schaltfläche muss zum Text passen.",
        "Findet sie im zweiten Fall die Aktion für eine kleinere Kopie nicht, überarbeiten Sie diesen Satz und wiederholen beide Fälle. Halten Sie die erste falsche Abzweigung fest, nicht eine weitere automatische Textkennzahl."),
    ],
    zh: [
      section("上传失败后，读者要找什么？",
        "有位读者的照片传不上去。他先需要知道文件大小限制，再决定超限时怎么办。“上传失败时”比“更多信息”更能指向他要找的答案。",
        "练习句：“文件超过 2 MB 时，请上传更小的副本。”2 MB 只是本例的设定。删字之前先标出条件和操作，两项都不能丢。"),
      section("先找出标题跳级，再改正",
        "把三行分别粘贴到标题层级检查器，中间不留空行：" + headingBefore.zh.join(" / ") + "。斜杠只是分隔示意，请用换行。预期在第二行发现一次 H1 → H3 跳级。",
        "把文件大小限制前的 ### 改成 ## 再检查，问题数应为 0。实际页面的标题级别由内容层次决定，不应用来调节字号。"),
      section("界面和帮助页使用同一个术语",
        "在术语一致性检查器里，正文输入“" + termSample.zh + "”，规则输入 " + termRule.zh + "。预期发现 2 处旧术语。",
        "将两处令牌都改成访问码再检查，预期为 0 处。工具按子串查找，可能在较长的词里也命中；逐处核对并以真实界面上的名称为准。"),
      section("句子计数不能当作中文分词",
        "比较“先选择照片。 再检查大小。”和“先选择照片。再检查大小。”。两种写法都计为 2 句。中文句号、问号和感叹号后无需空格。词数仍是估算值，工具不会准确切分中文词语。",
        "简明语言检查不覆盖常见中文表达。“请执行上传操作。”在本例中没有触发词，不代表句子够直接。可以用“请上传文件”，但别把何时需要缩小文件的条件删掉。"),
      section("没识别到连接词，也要读第二段",
        "先写“请检查文件大小。”，空一行，再写“因此，超过限制时请上传更小的副本。”。段落过渡工具没有识别“因此”，不要因这个结果就删掉句子或机械地添加英文连接词。",
        "最后请一位读者用手机找到 2 MB 限制并说出超限之后怎么处理。标题结构、界面术语和条件都要对，自动分数只是辅助。"),
      section("把帮助页交给别人，不先告诉答案",
        "只把改好的帮助页和两个虚构情况交给一位读者：照片恰好达到上限，或者超过上限。不需要真实照片，也不用开摄像头。请对方说明在哪里找到上限、看到错误后会做什么，并能把帮助里的动作与界面按钮名称对应。",
        "如果第二种情况下仍需要旁人提醒才能选较小的副本，就只改那一句，再用原样的两道题复测。记录第一次走错的地方，不是再报一个文字分数。"),
    ],
  },
};

const cases = new Map<string, GuideCase>([
  ["json-yol-schema-birlestirme-rehberi", jsonCase],
  ["okunabilir-teknik-icerik-kalite-rehberi", writingCase],
]);

export const frontierGuideCaseUpdated = "2026-12-17";
export function frontierGuideCase(slug: string) {
  return cases.get(slug);
}

export function withFrontierPostCase(post: Post): Post {
  const example = frontierGuideCase(post.slug);
  if (!example) return post;
  return {
    ...post,
    updated: frontierGuideCaseUpdated,
    readTime: { tr: "4 dk", en: "4 min" },
    description: { tr: example.descriptions.tr, en: example.descriptions.en },
    sources: example.sources.map(({ url, title }) => ({ url, title: { tr: title.tr, en: title.en } })),
    sections: { tr: example.sections.tr, en: example.sections.en },
  };
}

export function withFrontierLocalizedCase(guide: LocalizedGuide): LocalizedGuide {
  const example = frontierGuideCase(guide.slug);
  if (!example) return guide;
  return {
    ...guide,
    updated: frontierGuideCaseUpdated,
    sources: example.sources.map(({ url, title }) => ({ url, title: { de: title.de, zh: title.zh } })),
    copy: {
      de: { ...guide.copy.de, description: example.descriptions.de, readTime: "4 Min.", sections: example.sections.de },
      zh: { ...guide.copy.zh, description: example.descriptions.zh, readTime: "约 4 分钟", sections: example.sections.zh },
    },
  };
}

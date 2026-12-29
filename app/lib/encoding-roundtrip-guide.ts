import type { Locale } from "./site";
import type { ArticleSection, Post } from "./posts";
import type { LocalizedGuide } from "./localized-guides";

export const encodingSlug = "dayanikli-metin-kodlama-donusturme-rehberi";
const updated = "2026-12-17";
type Copy = { title: string; description: string; sections: ArticleSection[] };

export const encodingCopy: Record<Locale, Copy> = {
  "tr": {
    "title": "Aynı harf, farklı baytlar: metin dönüşümünü nasıl sınarsın?",
    "description": "İki é aynı görünse de UTF-8 baytları farklı olabilir. HEX ve Base32 ile farkı göster, sonra büyük tamsayı ve TOML ayarlarında neyin korunması gerektiğini sınamayı öğren.",
    "sections": [
      {
        "heading": "Bir etiket ekranda doğru, aktarılan dosyada farklı",
        "paragraphs": [
          "Bir sergi etiketinde é yazıyor. Başka sisteme taşındığında harf değişmiş gibi görünmüyor ama etiketin bayt karşılaştırması başarısız. Bunu iki örnekle ayırabilirsin: tek kod noktalı U+00E9 ile e harfine sonradan eklenmiş aksan (U+0065 U+0301). Görünüş aynı olabilir; giriş dizileri aynı değildir.",
          "HEX aracında “HEX → metin” yönünü seç. İlk denemede c3 a9, ikincide 65 cc 81 gir. Her sonucu ayrı kopyala; “Metin → HEX” yönüne geçip tek tek geri kodla. Sırasıyla c3 a9 ve 65 cc 81 almalısın. İki bayt yerine üç bayt görmek bu örnekte bozulma değil, birleşik aksanın izidir."
        ]
      },
      {
        "heading": "Base32’de doldurma işaretleri veri kaybı demek mi?",
        "paragraphs": [
          "HEX’ten çözdüğün iki metni Base32 aracında “Metin → Base32” yönünde ayrı ayrı çalıştır. Tek kod noktalı biçim YOUQ====, ayrık aksanlı biçim MXGIC=== verir. Sondaki = işaretleri bu gösterimin dolgusudur; aksanın kendisini temsil etmez.",
          "“Base32 → metin” yönünde iki sonucu çöz ve HEX aracında tekrar kontrol et. İki çıktı aynı görünse bile her biri kendi ilk baytlarına dönmeli. Base32’yi çözmek için bir anahtar kullanılmadı: Bu çıktıyı herkese açık bir alana koymak metni gizlemez."
        ]
      },
      {
        "heading": "Bayt değil sayı taşıyorsan",
        "paragraphs": [
          "Büyük Tamsayı Taban Dönüştürücü’de değeri 9007199254740993, kaynak tabanı 10, hedefi 16 yap. Beklenen 20000000000001. Bu sonucu 16’dan 10’a geri çevir: son rakam 3 kalmalı. Araya sayıyı yuvarlayan bir tablo programı girerse özgün değeri metinden yeniden al.",
          "Roma rakamında farklı bir kabul ölçütü var: 19 → XIX → 19 geçerli, IXX ise bu araçta reddedilir. Burada karşılaştırılan şey UTF-8 baytları değil, sayının değeri ve yazım kuralıdır."
        ]
      },
      {
        "heading": "TOML dosyasını açmak yetmez: türü kontrol et",
        "paragraphs": [
          "TOML → JSON yönünde varsayılan örneği sil. İlk satıra active = false, ikinci satıra label = \"false\" yazıp çalıştır. JSON’da active değeri tırnaksız false, label değeri ise \"false\" olmalı. Biri anahtarı kapatır, diğeri yalnızca yazıdır.",
          "Karşı örnek için tek başına ports = [80, 443] gir. Geçerli TOML bir dizi tarif eder; JSON’da da [80, 443] köşeli parantezleriyle ve çevresinde tırnak olmadan kalmalı. Sonuçta \"[80, 443]\" görürsen dur: bu bir dizgedir. Dosya açılmış olsa da dizi bekleyen sisteme bu sonucu verme. Gerçek dizi üreten bir TOML ayrıştırıcıyla tekrar doğrula."
        ]
      },
      {
        "heading": "Aktarımdan önce tek bir karar ver",
        "paragraphs": [
          "Sergi arşivi özgün baytların korunmasını istiyorsa iki etiketi de olduğu gibi sakla ve HEX ile karşılaştır. Arama alanı eşdeğer yazımları birlikte bulmalıysa özgün metin yanında yalnızca arama kopyasında, iki tarafa da aynı normalleştirme kuralını uygula. Sayı için değeri, yapılandırma dosyası için türü karşılaştır; her dönüşüme aynı başarı ölçütü uymaz."
        ]
      }
    ]
  },
  "en": {
    "title": "Same accent, different bytes: how to test a conversion",
    "description": "Two copies of é can look identical without containing the same UTF-8 bytes. Compare them with HEX and Base32, then check what must survive a number or configuration conversion.",
    "sections": [
      {
        "heading": "The exhibit label looks right. Why did the byte check fail?",
        "paragraphs": [
          "An exhibit label contains é. It looks unchanged in the receiving system, but the stored bytes differ. Try two ways of writing that accent: one code point, U+00E9, or an e followed by a combining accent, U+0065 U+0301. A font can display them alike without making the input sequences identical.",
          "In the HEX converter select “HEX → text”. Decode c3 a9 and 65 cc 81 in separate runs. Copy each result separately, switch to “Text → HEX”, and encode each one again. Expect c3 a9 for the first and 65 cc 81 for the second. Here the third byte is evidence of a different spelling at the code-point level, not a damaged transfer."
        ]
      },
      {
        "heading": "Do the equals signs in Base32 mean something went missing?",
        "paragraphs": [
          "Put each decoded text through “Text → Base32”. The single-code-point spelling gives YOUQ====; the decomposed spelling gives MXGIC===. The equals signs pad the representation. They are not the accent.",
          "Switch to “Base32 → text” and decode each string. Run each result through the HEX converter again: the test passes if each one recovers its own starting bytes, not merely if they look alike. Neither decode needed a secret key. A public Base32 string does not conceal the label."
        ]
      },
      {
        "heading": "When the thing you need to preserve is a number",
        "paragraphs": [
          "In the large-integer converter set the value to 9007199254740993, source base to 10, and destination base to 16. Expect 20000000000001. Convert that result from base 16 back to 10; the last digit must still be 3. If a spreadsheet rounded the number in between, return to the original text.",
          "Roman numerals use a different check: 19 → XIX → 19 is valid, but this tool rejects IXX. What matters here is the integer and an accepted spelling, not matching the UTF-8 bytes of the input."
        ]
      },
      {
        "heading": "A readable configuration can still have the wrong type",
        "paragraphs": [
          "Choose TOML → JSON and replace the demo with two lines: active = false and label = \"false\". Run it. In the JSON, active must be the unquoted boolean false; label must be the string \"false\". One controls a switch, the other is just text.",
          "For a counterexample use only ports = [80, 443]. In TOML that is an array. The JSON must retain the array [80, 443] without quotes around it. If the value is instead the string \"[80, 443]\", stop. Do not give that result to an application expecting an array merely because the file opened. Check it again with a full TOML parser."
        ]
      },
      {
        "heading": "Pick the acceptance test before handing over the file",
        "paragraphs": [
          "If the exhibit archive requires the original bytes, keep both spellings and compare the HEX. If a search field must match equivalent spellings, keep the original and apply the same normalization to the search copies on both sides. For an integer check its value; for a configuration check its types. A visual match alone answers none of these questions."
        ]
      }
    ]
  },
  "de": {
    "title": "Gleicher Akzent, andere Bytes: Konvertierungen richtig prüfen",
    "description": "Zwei Schreibweisen von é können gleich aussehen und dennoch andere UTF-8-Bytes enthalten. Mit HEX und Base32 lässt sich das zeigen; Zahlen und Konfigurationswerte brauchen andere Prüfungen.",
    "sections": [
      {
        "heading": "Das Museumsetikett sieht gleich aus. Warum weichen die Bytes ab?",
        "paragraphs": [
          "Auf einem Museumsetikett steht é. Beim Übertragen bleibt der Buchstabe lesbar, doch der Bytevergleich schlägt fehl. Hinter dem Zeichen kann ein einzelner Codepunkt stehen (U+00E9) oder ein e mit nachgestelltem Akzent (U+0065 U+0301). Eine Schrift kann beides gleich darstellen.",
          "Im HEX-Konverter „HEX → Text“ wählen und c3 a9 sowie 65 cc 81 getrennt dekodieren. Jedes Ergebnis einzeln kopieren und mit „Text → HEX“ zurückwandeln. Zuerst muss c3 a9 herauskommen, dann 65 cc 81. Das zusätzliche Byte ist hier kein Übertragungsfehler, sondern eine Spur der anderen Schreibweise."
        ]
      },
      {
        "heading": "Was bedeuten die Gleichheitszeichen in Base32?",
        "paragraphs": [
          "Beide dekodierten Texte getrennt mit „Text → Base32“ umwandeln. Der einzelne Codepunkt ergibt YOUQ====, die zerlegte Schreibweise MXGIC===. Die Gleichheitszeichen sind Füllzeichen der Darstellung; sie stehen nicht für den Akzent.",
          "Mit „Base32 → Text“ zurückwandeln und beide Ergebnisse erneut als HEX anzeigen. Der Test ist bestanden, wenn jede Schreibweise ihre eigenen Ausgangsbytes ergibt. Für das Dekodieren war kein geheimer Schlüssel nötig: Eine öffentlich geteilte Base32-Zeichenfolge schützt den Text nicht."
        ]
      },
      {
        "heading": "Beim Zahlensystemwechsel zählt der Wert",
        "paragraphs": [
          "Im Konverter für große Ganzzahlen den Wert 9007199254740993, die Ausgangsbasis 10 und die Zielbasis 16 eingeben. Erwartet wird 20000000000001. Zurück von Basis 16 nach 10 muss die letzte Ziffer wieder 3 sein. Hat eine Tabellenkalkulation unterwegs gerundet, erneut vom Originaltext ausgehen.",
          "Bei römischen Zahlen gilt zusätzlich eine Schreibregel: 19 → XIX → 19 funktioniert; IXX wird von diesem Werkzeug abgelehnt. Verglichen werden Wert und zulässige Schreibweise, nicht die UTF-8-Bytes der Eingabe."
        ]
      },
      {
        "heading": "Eine lesbare Konfiguration kann den falschen Typ haben",
        "paragraphs": [
          "Bei TOML → JSON das Beispiel durch zwei Zeilen ersetzen: active = false und label = \"false\". Im JSON muss active den booleschen Wert false ohne Anführungszeichen enthalten, label dagegen die Zeichenfolge \"false\". Nur der erste Wert schaltet etwas aus.",
          "Gegenprobe mit einer einzigen Zeile: ports = [80, 443]. In TOML ist das ein Array. Im JSON muss [80, 443] ohne umschließende Anführungszeichen bleiben. Steht dort stattdessen die Zeichenfolge \"[80, 443]\", abbrechen. Ein Programm, das eine Liste erwartet, darf dieses Ergebnis nicht erhalten. Mit einem vollständigen TOML-Parser prüfen."
        ]
      },
      {
        "heading": "Vor der Übergabe das Prüfkriterium festlegen",
        "paragraphs": [
          "Soll das Museumsarchiv die Originalbytes bewahren, beide Schreibweisen erhalten und HEX vergleichen. Soll eine Suche beide finden, das Original behalten und nur für den Suchvergleich beide Seiten gleich normalisieren. Bei Zahlen zählt der Wert, bei Konfigurationen zählen auch die Typen. Dieselbe Sichtprüfung reicht dafür nicht."
        ]
      }
    ]
  },
  "zh": {
    "title": "看起来都是 é，为什么转换后的字节不同？",
    "description": "用 HEX 和 Base32 分别检验两种 é 的 UTF-8 字节，再用大整数和 TOML 配置对比：有时要保留的是数值或类型，而不是字节。",
    "sections": [
      {
        "heading": "展签上的字没变，为什么字节核对失败？",
        "paragraphs": [
          "一张展签上写着 é。换到另一套系统之后，字看起来没变，存下的字节却不同。试试两种写法：一个码点 U+00E9，或者字母 e 后接组合重音符号，即 U+0065 U+0301。字体可以把它们显示成相同的形状，但输入序列不同。",
          "在 HEX 工具中选择“HEX → 文本”，分别解码 c3 a9 和 65 cc 81。分别复制得到的文本，再用“文本 → HEX”编码。前者应为 c3 a9，后者应为 65 cc 81。这里多出的一个字节不是传输故障，而是另一种码点写法留下的痕迹。"
        ]
      },
      {
        "heading": "Base32 末尾的等号是丢失的字符吗？",
        "paragraphs": [
          "将两份解码后的文本分别送入“文本 → Base32”。单码点写法的结果是 YOUQ====，分解写法的结果是 MXGIC===。等号是编码的填充符，并不代表重音。",
          "切换到“Base32 → 文本”，分别解码，再用 HEX 工具复查。每一份都必须还原为它自己最初的字节；肉眼看着一样不算通过。整个解码过程不需要密钥，公开 Base32 字符串不能替展签保密。"
        ]
      },
      {
        "heading": "换进制时要保住的是数值",
        "paragraphs": [
          "在大整数进制转换器中，输入值 9007199254740993，源进制填 10，目标进制填 16。结果应为 20000000000001。再从 16 进制转回 10 进制，末位仍应是 3。若电子表格已经把数值舍入，就要回到最初的文本。",
          "罗马数字还要检查写法：19 → XIX → 19 可以往返，但这个工具会拒绝 IXX。这里比较的是整数值和规范写法，不是输入文本的 UTF-8 字节。"
        ]
      },
      {
        "heading": "配置文件能打开，不等于类型没变",
        "paragraphs": [
          "在 TOML → JSON 中删掉示例，第一行输入 active = false，第二行输入 label = \"false\"，然后运行。输出里 active 应为不带引号的布尔值 false，而 label 应为字符串 \"false\"。前者是开关，后者只是一段文字。",
          "再单独输入 ports = [80, 443]。在 TOML 中这是数组；正确的 JSON 应保留 [80, 443]，外面不加引号。若结果是字符串 \"[80, 443]\"，就停止交付。即使文件能打开，也别把该结果交给要求数组的程序。请用完整的 TOML 解析器重新核对。"
        ]
      },
      {
        "heading": "交付前先选对验收标准",
        "paragraphs": [
          "如果展览档案必须保存原始字节，保留两种写法并比较 HEX。如果只要求搜索能找到等价写法，保留原文，仅在搜索比较时对两端应用相同的规范化规则。整数看数值，配置还要看类型；这些要求不能靠一次目测来确认。"
        ]
      }
    ]
  }
};

const sources = [
  { url: "https://www.unicode.org/reports/tr15/", title: { tr: "Unicode: Normalleştirme biçimleri (UAX #15)", en: "Unicode: Normalization Forms (UAX #15)", de: "Unicode: Normalisierungsformen (UAX #15)", zh: "Unicode：规范化形式（UAX #15）" } },
  { url: "https://www.rfc-editor.org/rfc/rfc4648#section-6", title: { tr: "RFC 4648 §6: Base32 gösterimi", en: "RFC 4648 §6: Base32 encoding", de: "RFC 4648 §6: Base32-Kodierung", zh: "RFC 4648 第 6 节：Base32 编码" } },
  { url: "https://toml.io/en/v1.0.0#array", title: { tr: "TOML 1.0: Dizi sözdizimi", en: "TOML 1.0: Array syntax", de: "TOML 1.0: Array-Syntax", zh: "TOML 1.0：数组语法" } },
];

export function encodingPost(post: Post): Post {
  if (post.slug !== encodingSlug) return post;
  return {
    ...post, updated, sources,
    title: { tr: encodingCopy.tr.title, en: encodingCopy.en.title },
    excerpt: { tr: encodingCopy.tr.description, en: encodingCopy.en.description },
    description: { tr: encodingCopy.tr.description, en: encodingCopy.en.description },
    readTime: { tr: "4 dk", en: "4 min" },
    sections: { tr: encodingCopy.tr.sections, en: encodingCopy.en.sections },
  };
}

export function encodingLocalizedGuide(guide: LocalizedGuide): LocalizedGuide {
  if (guide.slug !== encodingSlug) return guide;
  return {
    ...guide, updated, sources,
    copy: {
      de: { ...guide.copy.de, ...encodingCopy.de, excerpt: encodingCopy.de.description, readTime: "4 Min." },
      zh: { ...guide.copy.zh, ...encodingCopy.zh, excerpt: encodingCopy.zh.description, readTime: "约 4 分钟" },
    },
  };
}

import type { ArticleSection, Post } from "./posts";
import type { LocalizedGuide } from "./localized-guides";
import type { Locale } from "./site";

type Reading = {
  slug: string;
  date: string;
  relatedTools: string[];
  sources: { title: Record<Locale, string>; url: string }[];
  copy: Record<Locale, { title: string; excerpt: string; description: string; category: string; readTime: string; sections: ArticleSection[] }>;
};

// These are invented teaching examples, not measurements of products or news reports.
export const learningGuides: Reading[] = [
  {
    slug: "teknoloji-iddialarini-kaynak-ve-olcumle-okumak",
    date: "2026-09-20",
    relatedTools: ["yuzde-degisim-hesaplayici", "metin-farki-diff"],
    sources: [{ title: { tr: "MDN: performance.now() ve geçen süre ölçümü", en: "MDN: performance.now() and elapsed time", de: "MDN: performance.now() und Zeitmessung", zh: "MDN：performance.now() 与耗时测量" }, url: "https://developer.mozilla.org/en-US/docs/Web/API/Performance/now" }],
    copy: {
      tr: {
        title: "Bir teknoloji iddiasını nasıl okuruz? Kaynak, ölçüm ve belirsizlik",
        excerpt: "“İki kat hızlı” başlığından ölçülebilir bir soruya: kurmaca bir dosya dönüştürücü örneğiyle duyuru, kanıt ve yorumu ayırın.",
        description: "İddiayı tek cümleye indirin, asıl kaynağı açın, karşılaştırmanın paydasını bulun ve bilinmeyenleri yazın. Bir başlığı paylaşmadan önce bu dört adım, sonucun sizin koşullarınıza uygulanıp uygulanamayacağını gösterir.",
        category: "Dijital okuryazarlık", readTime: "6 dk",
        sections: [
          { heading: "Duyuru, ölçüm ve yorum farklı sorulara cevap verir", paragraphs: ["Bir geliştiricinin duyurusu neyi piyasaya sunduğunu söyler. Bir ölçüm, belirli girdiler ve cihazlarda ne olduğunu gösterir. Bir yorum ise yazarın bunlardan çıkardığı anlamdır. Üçü aynı yazıda bulunabilir; cümleleri ayırmadan hepsine birden kanıt demek okuru yanıltır.", "Bu rehberdeki HızlıDönüş adlı dosya dönüştürücü ve bütün süreler eğitim için uydurulmuştur. Gerçek bir ürünün performansını ölçmedik. Amacımız bir haber veya AI yanıtındaki iddiayı incelemek için tekrar kullanılabilir bir okuma yöntemi kurmak."] },
          { heading: "Başlığı sınanabilir bir cümleye dönüştürün", paragraphs: ["Örnek başlık “HızlıDönüş artık iki kat hızlı” olsun. Bu cümle hangi sürüme, dosyaya ve işleme göre hızlı olduğunu söylemez. Sınanabilir biçimi şöyle olur: “Aynı cihazda aynı 10 MB CSV dosyasını JSON'a dönüştürme süresi, bu örnekte 800 ms'den 400 ms'ye düştü.” Dosyayı yükleme ve sonucu indirme dahil değilse bunu da ekleyin.", "AI yanıtı bir bağlantı veriyorsa bağlantının açılması yeterli değildir. Kaynakta bu işlem, sürüm ve karşılaştırma gerçekten var mı? Kaynak başka bir yazıya atıf yapıyorsa ilk ölçüme kadar ilerleyin. İlk belgeye ulaşamıyorsanız durum “doğrulandı” değil, “asıl ölçüm bulunamadı” olmalıdır."], bullets: ["İddia: Tam olarak hangi davranış değişti?", "Kapsam: Hangi sürüm, cihaz ve girdi?", "Kanıt: Ölçüm tablosu veya yeniden üretilebilir yöntem nerede?"] },
          { heading: "“İki kat hızlı” ile “yüzde 50 daha kısa süre”", paragraphs: ["800 ms'den 400 ms'ye inen sürede azalma (800 − 400) / 800 × 100 = %50'dir. Eski sürenin yeni süreye oranı 800 / 400 = 2 olur. İş aynı kaldığında süre yarıya iner; ideal koşullarda aynı zaman aralığına iki iş sığabilir. Bu, tüm uygulamanın her yerde iki kat hızlı olduğu anlamına gelmez.", "Şimdi dosya seçimi, okuma ve çıktıyı hazırlamanın değişmeyen 1.200 ms sürdüğünü varsayalım. Toplam süre 2.000 ms'den 1.600 ms'ye iner: (2.000 − 1.600) / 2.000 × 100 = %20 iyileşme. Tek aşamanın güçlü sonucu, bütün deneyimi aynı oranda hızlandırmaz. Bir haberde yüzde gördüğünüzde önce neyin payda olduğunu sorun."] },
          { heading: "Tek iyi sonucu bütün dağılımın yerine koymayın", paragraphs: ["Kurmaca beş eski süre 780, 800, 810, 790, 820 ms; yeni süreler 390, 400, 410, 395, 900 ms olsun. Sıralanmış ortanca değerler 800 ve 400 ms'dir. Ancak yeni serideki 900 ms'lik yavaş denemeyi gizlemek, kullanıcının karşılaşabileceği beklemeyi saklar. Bu beş deneme, geniş bir kullanıcı kitlesi hakkında güvenilir olasılık tahmini kurmaya da yetmez.", "Gerçek bir tarayıcı deneyi tasarlarken aynı dosya, sürüm ve ölçüm başlangıç/bitiş noktalarını kaydedin; ısınma denemelerini ayrı tutun. MDN, performance.now() yönteminin monoton bir saatten geçen süreyi ölçtüğünü açıklar. Bu özellik sistem saatindeki değişimi azaltır; cihaz yükü, önbellek veya deney tasarımındaki yanlılığı kendiliğinden ortadan kaldırmaz."] },
          { heading: "Kısa bir kanıt kaydı oluşturun", paragraphs: ["Notunuzda dört satır yeterli bir başlangıçtır: iddia; kaynak ve erişim tarihi; kaynağın gerçekten desteklediği bulgu; açık kalan soru. Örneğimizde bulgu “aynı varsayımsal işin ortanca dönüştürme süresi yarıya indi” olabilir. Açık soru ise “büyük dosyada bellek kullanımı ve yavaş denemeler ne olacak?”tır. Kaynakta yazmayan bir cevap eklemeyin.", "Duyuru tarihi ile ölçüm tarihi farklı olabilir; bir sayfanın son güncelleme tarihi de olay tarihi değildir. Yeni görünen bir haber eski testi yeniden anlatabilir. Güncel bir sürüm için karar verecekseniz dokümanın kapsadığı sürümü ayrıca kontrol edin. Birbirini alıntılayan beş site beş bağımsız deney oluşturmaz."] },
          { heading: "Paylaşırken sonucu ve sınırı birlikte yazın", paragraphs: ["Bu örneğin ölçülü özeti şudur: “Öğretici senaryoda dönüştürme aşamasının ortanca süresi 800 ms'den 400 ms'ye indi; varsayılan sabit hazırlık süresiyle toplam kazanç %20 oldu. Gerçek ürün ölçümü değildir.” Böylece sayı, kapsam ve belirsizlik aynı paragrafta kalır.", "Toplulukta tartışma açarken asıl kaynağı, anlamadığınız cümleyi ve kendi hesap adımınızı paylaşın. Özel dosya veya kişisel veri yerine küçük sentetik örnek kullanın. Daha iyi kanıt geldiğinde önceki sonucun hangi kısmının değiştiğini açıkça düzeltin. Yüzde aracı hesabı kolaylaştırabilir; kaynağın dürüstlüğüne veya karşılaştırmanın adilliğine karar veremez."] },
        ],
      },
      en: {
        title: "Reading a technology claim: sources, measurements, and uncertainty",
        excerpt: "Turn “twice as fast” into a testable question. A fictional file converter shows how to separate announcements, evidence, and interpretation.",
        description: "Write down the claim, open the original source, identify the comparison denominator, and record what is unknown. These four steps help establish whether a headline applies to your circumstances before you share it.",
        category: "Digital literacy", readTime: "6 min",
        sections: [
          { heading: "Announcements, measurements, and interpretations answer different questions", paragraphs: ["A developer's announcement says what they released. A measurement reports what happened with particular inputs and devices. Commentary explains the meaning its author draws from those results. All three may appear in one article; labelling the entire article evidence hides these distinctions.", "The QuickConvert file converter and every timing in this guide are invented teaching examples. We did not benchmark a real product. The aim is a reusable reading method for a claim encountered in a news story or an AI answer."] },
          { heading: "Turn the headline into a testable sentence", paragraphs: ["Suppose the headline says “QuickConvert is now twice as fast.” It omits the version, file, and operation used for comparison. A testable version is: “On the same device, converting the same 10 MB CSV file to JSON took 400 ms instead of 800 ms in this example.” Say whether loading the file and downloading the result are excluded.", "When an AI answer supplies a link, opening it is only the beginning. Does the source actually contain this operation, version, and comparison? Follow secondary citations back to the original measurement. If the underlying document cannot be found, record “original measurement unavailable” rather than “verified.”"], bullets: ["Claim: What behavior changed?", "Scope: Which version, device, and input?", "Evidence: Where are the measurements or reproducible method?"] },
          { heading: "Twice as fast versus a 50% reduction in elapsed time", paragraphs: ["Reducing 800 ms to 400 ms gives (800 − 400) / 800 × 100 = 50% less time. The old-to-new time ratio is 800 / 400 = 2. For the same task, halving duration could ideally fit two tasks into the former interval. It does not establish that the whole application runs twice as fast everywhere.", "Now assume unchanged file selection, reading, and output preparation take 1,200 ms. End-to-end time drops from 2,000 ms to 1,600 ms: (2,000 − 1,600) / 2,000 × 100 = 20%. Improving one stage does not improve the entire experience by the same percentage. Whenever a story quotes a percentage, first identify its denominator."] },
          { heading: "Do not substitute the best run for the whole distribution", paragraphs: ["Our fictional old timings are 780, 800, 810, 790, 820 ms; the new timings are 390, 400, 410, 395, 900 ms. Sorting them gives medians of 800 and 400 ms. Hiding the new series' 900 ms run conceals a delay a user might encounter. Five trials also cannot establish a reliable probability estimate for a broad population of users.", "For a real browser experiment, record the same file, software version, and timing boundaries, and separate warm-up runs. MDN explains that performance.now() measures elapsed time using a monotonic clock. That addresses system-clock changes; it does not remove device load, cache effects, or biased experiment design."] },
          { heading: "Keep a short evidence record", paragraphs: ["Start with four lines: the claim; the source and access date; the finding the source actually supports; and an unresolved question. Here the finding could be “the median conversion time for the same hypothetical task halved.” An open question is “what happens to memory use and slow runs with larger files?” Do not invent an answer missing from the evidence.", "An announcement date may differ from a measurement date. A page's last-update date is not necessarily the event date either. A recent article can retell an old test. For a current decision, check the software version covered by the document. Five sites quoting one another do not amount to five independent experiments."] },
          { heading: "Share the result together with its limits", paragraphs: ["A proportionate summary is: “In this teaching scenario, median conversion time fell from 800 ms to 400 ms; including assumed fixed preparation time gives a 20% total improvement. This is not a real product benchmark.” The number, scope, and uncertainty travel together.", "For a community discussion, bring the original source, the sentence you do not understand, and your calculation. Use a small synthetic example instead of private files or personal data. If better evidence changes the conclusion, explain exactly which part changed. A percentage calculator helps with arithmetic; it cannot decide whether a source is honest or a comparison fair."] },
        ],
      },
      de: {
        title: "Technikbehauptungen verstehen: Quellen, Messungen und Unsicherheit",
        excerpt: "Was bedeutet „doppelt so schnell“? Ein erfundener Dateikonverter zeigt, wie sich Ankündigung, Nachweis und Interpretation unterscheiden.",
        description: "Formulieren Sie die Behauptung, öffnen Sie die Originalquelle, bestimmen Sie die Vergleichsbasis und notieren Sie offene Fragen. So erkennen Sie vor dem Teilen, ob eine Schlagzeile auf Ihren Fall übertragbar ist.",
        category: "Digitale Lesekompetenz", readTime: "6 Min.",
        sections: [
          { heading: "Ankündigung, Messung und Meinung trennen", paragraphs: ["Eine Ankündigung beschreibt eine Veröffentlichung. Eine Messung beschreibt ein Ergebnis für bestimmte Daten und Geräte. Ein Kommentar deutet dieses Ergebnis. Ein Artikel kann alle drei Formen enthalten; erst die Trennung zeigt, welche Aussage tatsächlich belegt ist.", "Der Konverter SchnellWandel und sämtliche Zeiten in diesem Ratgeber sind erfundene Lehrbeispiele. Wir haben kein echtes Produkt vermessen. Die Methode soll helfen, Behauptungen in Nachrichten und KI-Antworten selbst zu prüfen."] },
          { heading: "Aus einer Schlagzeile eine prüfbare Aussage machen", paragraphs: ["„SchnellWandel ist doppelt so schnell“ nennt weder Version noch Datei oder Arbeitsschritt. Präziser wäre: „Auf demselben Gerät dauerte die Umwandlung derselben 10-MB-CSV-Datei in JSON in diesem Beispiel 400 statt 800 ms.“ Gehören Einlesen und Herunterladen nicht zur Messung, muss das danebenstehen.", "Ein funktionierender Link in einer KI-Antwort genügt nicht. Enthält die Quelle wirklich diese Version, diesen Vorgang und diesen Vergleich? Folgen Sie Verweisen bis zur ursprünglichen Messung. Ist sie unzugänglich, lautet der Status „Originalmessung nicht verfügbar“, nicht „bestätigt“."], bullets: ["Behauptung: Welches Verhalten ändert sich?", "Geltungsbereich: Welche Version, welches Gerät und welche Eingabe?", "Beleg: Wo stehen Werte und reproduzierbare Methode?"] },
          { heading: "Doppelte Geschwindigkeit und halbierte Zeit", paragraphs: ["Von 800 auf 400 ms sinkt die Dauer um (800 − 400) / 800 × 100 = 50 %. Das Verhältnis alter zu neuer Dauer ist 800 / 400 = 2. Dieselbe Aufgabe braucht halb so lange; unter idealen Bedingungen passen zwei Vorgänge in das bisherige Zeitfenster. Für die gesamte Anwendung ist damit noch nichts bewiesen.", "Nehmen wir zusätzlich unveränderte 1.200 ms für Dateiauswahl, Lesen und Ausgabe an. Die Gesamtdauer sinkt dann von 2.000 auf 1.600 ms, also um 20 %. Ein schnellerer Teilschritt verbessert den Gesamtvorgang nicht im gleichen Verhältnis. Fragen Sie bei Prozentangaben immer nach der Vergleichsbasis."] },
          { heading: "Langsame Durchläufe nicht verstecken", paragraphs: ["Die erfundenen alten Zeiten sind 780, 800, 810, 790, 820 ms; die neuen 390, 400, 410, 395, 900 ms. Nach dem Sortieren ergeben sich Mediane von 800 und 400 ms. Der neue Ausreißer mit 900 ms bleibt dennoch relevant. Fünf Versuche reichen außerdem nicht aus, um verlässliche Wahrscheinlichkeiten für eine breite Nutzerschaft zu bestimmen.", "Bei einem echten Browserexperiment halten Sie Datei, Version und Messgrenzen fest und behandeln Aufwärmläufe getrennt. MDN beschreibt performance.now() als Zeitmessung mit monotoner Uhr. Änderungen der Systemuhr beeinflussen diese Uhr nicht wie Date.now(); Gerätelast, Cache-Effekte und ungeeignete Versuchsanordnung verschwinden dadurch jedoch nicht."] },
          { heading: "Ein kurzes Belegprotokoll führen", paragraphs: ["Notieren Sie Behauptung, Quelle mit Abrufdatum, belegte Aussage und offene Frage. Hier wäre die belegte Aussage: „Die mittlere Position der sortierten Zeiten für denselben hypothetischen Vorgang halbiert sich.“ Offen bleibt etwa der Speicherbedarf bei großen Dateien. Fehlende Antworten sollten im Protokoll sichtbar bleiben.", "Veröffentlichungsdatum, Messdatum und letzte Seitenänderung können auseinanderliegen. Ein neuer Artikel kann einen alten Versuch wiedergeben. Prüfen Sie deshalb die behandelte Softwareversion. Fünf Seiten, die sich gegenseitig zitieren, sind keine fünf unabhängigen Experimente."] },
          { heading: "Ergebnis und Grenzen gemeinsam teilen", paragraphs: ["Eine angemessene Zusammenfassung lautet: „Im Lehrbeispiel fällt die mediane Umwandlungsdauer von 800 auf 400 ms. Mit angenommener fester Vorbereitung beträgt die gesamte Verbesserung 20 %. Es handelt sich nicht um einen realen Produkttest.“ Zahlen und Einschränkung bleiben zusammen.", "Für eine Community-Frage helfen Originalquelle, unklare Textstelle und eigener Rechenweg. Verwenden Sie kleine synthetische Daten statt privater Dateien. Ändert neue Evidenz Ihr Urteil, benennen Sie die Korrektur. Ein Prozentrechner erleichtert Mathematik, beurteilt aber weder Ehrlichkeit der Quelle noch Fairness des Vergleichs."] },
        ],
      },
      zh: {
        title: "如何读懂技术主张：来源、测量与不确定性",
        excerpt: "把“速度翻倍”变成可核验的问题。用虚构的文件转换案例，区分产品公告、证据与解读。",
        description: "先写清主张，再打开原始来源，找到比较的分母，最后记录未知项。分享标题之前，这四步能帮助判断结论是否适用于自己的场景。",
        category: "数字信息素养", readTime: "约 6 分钟",
        sections: [
          { heading: "公告、测量和评论回答不同问题", paragraphs: ["开发者公告说明发布了什么；测量说明特定设备与输入下发生了什么；评论说明作者如何理解结果。同一篇文章可能包含三者。先把句子分类，才能知道哪些是有证据支持的观察，哪些只是承诺或解释。", "本指南中的“快转换”产品及全部耗时都是为教学虚构的案例，我们没有测试真实产品。这里提供的是阅读方法，可用于分析科技新闻或 AI 回答中的具体主张，而不是产品购买建议。"] },
          { heading: "把标题改写为可以验证的句子", paragraphs: ["“快转换现在速度翻倍”没有说明版本、文件和操作。可以验证的表述是：“在同一设备上，把同一份 10 MB CSV 文件转为 JSON，本例耗时从 800 ms 降到 400 ms。”如果不包括文件读取或结果下载，也要明确说明。否则读者容易把某一步的时间理解为整个流程的时间。", "AI 回答中的链接能打开，并不代表引用正确。原文是否确实包含该版本、操作与比较？如果文章又引用另一篇文章，应继续找到最初的测量。找不到原始记录时，状态应写成“原始测量不可得”，而不是“已验证”。"], bullets: ["主张：具体哪个行为发生变化？", "范围：什么版本、设备与输入？", "证据：测量数据和可重复方法在哪里？"] },
          { heading: "“速度翻倍”与“耗时减少 50%”", paragraphs: ["800 ms 降到 400 ms，减少比例是 (800 − 400) / 800 × 100 = 50%。旧耗时与新耗时之比是 800 / 400 = 2。对于相同任务，耗时减半意味着理想情况下原来的时间可以完成两次操作，但不能据此断言所有场景的整个应用都快了一倍。", "再假设文件选择、读取与输出准备始终需要 1,200 ms。总耗时便从 2,000 ms 降到 1,600 ms，改善幅度是 20%。一个环节的显著提升不会自动等比例传递到完整体验。看到百分比时，应先找它的分母，并确认省略了哪些步骤。"] },
          { heading: "不要用最好的一次代替完整结果", paragraphs: ["虚构的旧耗时为 780、800、810、790、820 ms；新耗时为 390、400、410、395、900 ms。排序后，中位数分别为 800 和 400 ms。但新数据中的 900 ms 慢速运行仍值得记录，不能为了标题好看而删去。五次测试也不足以可靠估计广大用户遇到延迟的概率。", "设计真实浏览器实验时，应记录相同文件、软件版本与计时起止点，并单列预热过程。MDN 说明 performance.now() 使用单调时钟测量经过的时间。这有助于避免系统时间调整的影响，却不会消除设备负载、缓存差异或实验设计中的偏差。"] },
          { heading: "保留简短的证据记录", paragraphs: ["可以先写四行：主张；来源及访问日期；来源真正支持的发现；仍未解决的问题。本例支持的说法是“相同假设任务的转换耗时中位数减半”，而“大文件内存占用和慢速运行如何变化”仍是未知项。没有数据的地方不要补上看似合理的答案。", "公告日期不一定等于测量日期，网页更新日期也不一定是事件发生时间。新文章可能在复述旧测试，因此应核对测试对应的软件版本。五个网站互相转载同一结果，也不等于五次独立实验。"] },
          { heading: "分享时同时保留结论和边界", paragraphs: ["适当的摘要是：“在教学情景中，转换耗时中位数从 800 ms 降为 400 ms；加上假设固定准备时间后，总体改善为 20%。这不是真实产品基准测试。”数字、适用范围与不确定性出现在同一段落，减少断章取义。", "向社区提问时附上原始来源、不理解的句子和自己的计算步骤。使用小型合成数据，不要公开私人文件或个人信息。新证据改变结论后，说明具体修改了什么。百分比工具可以辅助算术，但无法判断来源是否诚实、比较是否公平。"] },
        ],
      },
    },
  },
  {
    slug: "veri-donusumunde-anlami-korumak",
    date: "2026-09-20",
    relatedTools: ["json-csv-donusturucu", "json-bicimlendirici", "unicode-normalizasyon-inceleyici"],
    sources: [
      { title: { tr: "RFC 8259: JSON değer türleri ve sayılar", en: "RFC 8259: JSON value types and numbers", de: "RFC 8259: JSON-Werttypen und Zahlen", zh: "RFC 8259：JSON 值类型与数字" }, url: "https://www.rfc-editor.org/rfc/rfc8259" },
      { title: { tr: "W3C: Karakter kodlamasının temelleri", en: "W3C: Character encodings for beginners", de: "W3C: Grundlagen der Zeichenkodierung", zh: "W3C：字符编码入门" }, url: "https://www.w3.org/International/questions/qa-what-is-encoding" },
    ],
    copy: {
      tr: {
        title: "Dosya açılıyor ama veri doğru mu? Dönüşümde anlamı korumak",
        excerpt: "00127 kimliği, boş hücre ve 03/04/2026 tarihi üzerinden biçim doğruluğunun neden anlam doğruluğu olmadığını öğrenin.",
        description: "Başarılı dönüşüm yalnızca yeni dosyanın okunabildiğini gösterir. Kimlikleri metin olarak koruyun, boş değerlerin anlamını tanımlayın, tarih sırasını belgeleyin ve kayıtları alan alan karşılaştırın.",
        category: "Veri okuryazarlığı", readTime: "6 dk",
        sections: [
          { heading: "Üç ayrı kontrol: okunabilirlik, yapı, anlam", paragraphs: ["Bir dosyanın açılması, içindeki bilginin doğru olduğu anlamına gelmez. Okunabilirlik, baytların metne çevrilebilmesidir. Yapı, satırların ve alanların beklenen kurala uymasıdır. Anlam ise bir değerin işinizde neyi temsil ettiğidir. JSON ayrıştırıcısı ilk iki katmanın bir bölümünü kontrol edebilir; “bu sayı müşteri kimliği mi?” sorusunu dosyanın sahibi yanıtlar.", "Bu rehberde kişisel veri içermeyen iki kurmaca envanter kaydı kullanıyoruz: kod 00127, ad Çay, miktar 0; kod 00128, ad Kahve, miktar boş. Dönüşümden önce bu küçük örnekte neyin korunacağını belirlemek, yüzlerce satırlık bir çıktıda hatayı gözle aramaktan daha anlaşılırdır."] },
          { heading: "00127 bir sayı değil, tanımlayıcı olabilir", paragraphs: ["Envanter kodu 00127'yi sayıya çevirdiğinizde 127 elde edersiniz. Matematik değişmemiş görünür, fakat baştaki sıfırlar başka bir sistemin aradığı kimliğin parçası olabilir. JSON'da bu değeri \"00127\" biçiminde metin olarak taşıyın. RFC 8259, sayıların başına fazladan sıfır koymaya izin vermez; 00127 sayısal bir JSON değeri değildir.", "Doğru küçük çıktı şu alanları korur: {\"kod\":\"00127\",\"ad\":\"Çay\",\"miktar\":0}. Burada kod metin, miktar sayıdır. Her alanı otomatik olarak sayıya çevirmek veya hepsini metin yapmak yerine alan sözlüğü hazırlayın: kod eşleşme için kullanılır, miktar üzerinde toplama yapılabilir. Araç önerdiği türü bilebilir; iş anlamını sizin yerinize belirleyemez."] },
          { heading: "Sıfır, boş metin, null ve eksik alan aynı değildir", paragraphs: ["Örneğimizde miktar 0 “stok sayıldı, hiç yok” anlamına gelsin. Boş CSV hücresi ise “henüz sayılmadı” olsun. Boş hücreyi 0'a çevirmek, yapılmamış bir sayımı yapılmış gibi gösterir. Her iki satırın toplamı yine 0 görünebilir; sayısal toplamın eşleşmesi bu anlamsal kaybı bulamaz.", "JSON'da \"\", null ve alanın hiç bulunmaması farklı temsillerdir. Hedef sistemle anlaşarak “sayılmadı” için null seçerseniz ikinci kayıt {\"kod\":\"00128\",\"ad\":\"Kahve\",\"miktar\":null} olur. CSV kendi başına bu kararı vermez. Kaynak sahibi açıklamıyorsa boş değeri koruyun ve anlamı kesinleşmeden stok hesabı üretmeyin."] },
          { heading: "Aynı örneği dönüştürücüde çalıştırın", paragraphs: ["İlgili JSON ↔ CSV Dönüştürücü’yü açın, CSV → JSON yönünü seçin ve aşağıdaki üç satırı, her biri yeni satırda olacak şekilde yapıştırın.", "Sonuç iki kayıt ve dört sütun olmalı. İlk kayıtta code = \"00127\", quantity = \"0\"; ikinci kayıtta code = \"00128\", quantity = \"\". Bu araç CSV hücrelerini metin olarak taşır: baştaki sıfırlar korunur, boş hücre kendiliğinden null olmaz ve 03/04/2026 olduğu gibi kalır. Sayı, null veya ISO tarih gerekiyorsa önce alan kuralını doğrulayın, sonra yalnızca o alanları dönüştürün."], bullets: ["code,name,quantity,count_date", "00127,Çay,0,03/04/2026", "00128,Kahve,,03/04/2026"] },
          { heading: "Metnin görünüşü ve tarih biçimi yorum içerir", paragraphs: ["Çay adının bozulması başka bir problemdir. W3C'nin kodlama açıklamasına göre bir karakter kodlaması baytlarla karakterler arasındaki eşlemeyi belirler. UTF-8 dosyasını yanlış kodlamayla okumak, doğru baytların yanlış karakterler olarak görünmesine yol açabilir. Bozuk görünen metni yeniden kaydetmeden önce kaynak kopyayı ve kullanılan kodlama ayarını koruyun.", "03/04/2026 tarihi gün/ay sırasıyla 3 Nisan, ay/gün sırasıyla 4 Mart diye okunabilir. Biçimlendirme aracı bu belirsizliği kaynaktan bağımsız çözemez. Alan tanımı gün/ay/yıl diyorsa takvim tarihini 2026-04-03 olarak yazabilirsiniz. Saat dilimi içermeyen bir takvim tarihine kendiliğinden gece yarısı UTC eklemek farklı bir varsayım yaratır."] },
          { heading: "Küçük bir kabul tablosu kurun", paragraphs: ["Dönüşümden önce beklenen sonuçları yazın: iki kayıt kalmalı; kodlar 00127 ve 00128 olmalı; Çay karakterleri korunmalı; sıfır ile bilinmeyen miktar ayrılmalı. Sonra çıktıyı bu alanlar üzerinden inceleyin. Yalnızca “JSON geçerli” mesajına veya dosya boyutuna bakmak yeterli değildir.", "Geri dönüş testi de yardımcıdır: JSON'u tekrar CSV'ye çevirip seçilen alanların aynı anlamı koruduğunu karşılaştırın. Ancak aynı yanlış varsayımı iki yönde de kullanan bir işlem başarıyla geri dönebilir. Bu yüzden asıl dayanak özgün kaynak ve alan sözlüğüdür; baytların birebir eşit olması her dönüşüm için gerekli değildir."], bullets: ["Kayıt sayısı: 2; kayıp veya ek satır yok.", "Kodlar: Metin; baştaki sıfırlar korunuyor.", "Miktar: 0 ile null farklı; bilinmeyen toplam dışında işaretleniyor.", "Ad: Çay; karakterler kaynakla aynı."] },
          { heading: "Belirsizlikte dönüşümü durdurun ve soruyu küçültün", paragraphs: ["Kaynak dosyanın üstüne yazmadan önce kopya üzerinde çalışın. Alan tanımı eksikse şu şekilde sorun: “Boş miktar sayılmadı mı, sıfır mı? 00127 kimliğinde baştaki sıfırlar gerekli mi?” Bu sorular, “dosyam bozuk” demekten daha hızlı ve ölçülebilir bir yanıt sağlar.", "Topluluğa gerçek envanteri göndermek yerine bu iki satırlık örneği, beklediğiniz JSON'u ve oluşan farklılığı paylaşın. Dönüştürücü ve fark aracı yardımcı olabilir; öğrenmeniz gereken asıl şey hangi alanın anlamını koruduğunuzdur. Şema kararı net değilse düzgün görünen bir çıktı üretmek yerine sonucu belirsiz olarak bırakın."] },
        ],
      },
      en: {
        title: "The file opens, but is the data right? Preserving meaning in conversion",
        excerpt: "An ID of 00127, an empty cell, and the date 03/04/2026 show why valid formatting does not guarantee correct meaning.",
        description: "Successful conversion only shows that the new file can be read. Preserve identifiers as text, define missing values, document date order, and compare records field by field.",
        category: "Data literacy", readTime: "6 min",
        sections: [
          { heading: "Three separate checks: decoding, structure, and meaning", paragraphs: ["Opening a file does not prove the information inside is right. Decoding maps bytes to text. Structure determines whether rows and fields follow the expected rules. Meaning determines what a value represents in your task. A JSON parser can check parts of the first two layers; the data owner must answer whether a number is actually an identifier.", "We use two fictional inventory records without personal data: code 00127, name Çay, quantity 0; code 00128, name Kahve, quantity empty. Defining what this small example must preserve is easier to reason about than visually searching hundreds of converted rows for a mistake."] },
          { heading: "00127 may be an identifier rather than a number", paragraphs: ["Converting inventory code 00127 to a number produces 127. Its mathematical value seems unchanged, but the leading zeroes may be part of an identifier another system expects. Carry it as the JSON string \"00127\". RFC 8259 does not allow extra leading zeroes in numbers: 00127 is not a valid numeric JSON value.", "A suitable small output is {\"code\":\"00127\",\"name\":\"Çay\",\"quantity\":0}. The code is text and quantity is numeric. Instead of converting everything to numbers or everything to strings, write a field dictionary: codes support matching; quantities support arithmetic. A converter can suggest a type, but cannot determine business meaning for you."] },
          { heading: "Zero, empty text, null, and an absent field differ", paragraphs: ["In our example, quantity 0 means “counted, with none present.” The empty CSV cell means “not counted yet.” Changing the empty cell to 0 invents a completed count. Adding both rows could still produce 0, so a matching numerical total would fail to reveal the lost meaning.", "In JSON, \"\", null, and an omitted field are different representations. If the receiving system agrees that null means “not counted,” the second record becomes {\"code\":\"00128\",\"name\":\"Kahve\",\"quantity\":null}. CSV itself cannot make that policy decision. If the owner has not defined it, preserve the empty value and withhold a stock calculation until its meaning is clear."] },
          { heading: "Run the same example in the converter", paragraphs: ["Open the linked JSON ↔ CSV Converter, choose CSV → JSON, and paste the following three lines, one per line.", "The result should contain two records and four columns. The first has code = \"00127\" and quantity = \"0\"; the second has code = \"00128\" and quantity = \"\". The converter transfers CSV cells as text: leading zeroes survive, the empty cell does not become null, and 03/04/2026 stays unchanged. If your destination needs numbers, null, or an ISO date, confirm the rules first and convert only the relevant fields."], bullets: ["code,name,quantity,count_date", "00127,Çay,0,03/04/2026", "00128,Kahve,,03/04/2026"] },
          { heading: "Text appearance and date formats require interpretation", paragraphs: ["A corrupted Çay label is a different problem. W3C explains character encoding as the mapping between bytes and characters. Reading UTF-8 with the wrong encoding can display the correct bytes as the wrong text. Before saving over garbled text, preserve the original file and record the decoding setting.", "The date 03/04/2026 could mean 3 April in day/month order or March 4 in month/day order. A formatting tool cannot resolve that ambiguity independently of the source. If the field definition says day/month/year, write the calendar date as 2026-04-03. Automatically attaching midnight UTC to a date without a timezone introduces a different assumption."] },
          { heading: "Build a small acceptance table", paragraphs: ["Write expectations before converting: keep two records; preserve codes 00127 and 00128; retain the characters in Çay; distinguish zero from unknown quantity. Inspect the output against these fields. A “valid JSON” message or a file-size comparison cannot establish all of that.", "A round-trip check also helps: convert JSON back to CSV and compare the meaning of selected fields. But two directions sharing the same wrong assumption can round-trip successfully. The original source and field dictionary remain the reference; identical bytes are not required for every useful conversion."], bullets: ["Record count: 2, with no missing or extra rows.", "Codes: strings preserving leading zeroes.", "Quantity: 0 and null remain distinct; unknowns are flagged outside the total.", "Name: Çay, with characters matching the source."] },
          { heading: "Stop at ambiguity and make the question smaller", paragraphs: ["Work on a copy before overwriting an original. If a field definition is missing, ask: “Does an empty quantity mean uncounted or zero? Are leading zeroes required in code 00127?” These questions invite a faster, testable answer than “my file is broken.”", "For a community question, share this two-row synthetic example, the expected JSON, and the actual difference instead of your real inventory. Conversion and diff tools can help; the central lesson is understanding which field meanings must survive. If the schema decision is unresolved, label the result uncertain rather than treating attractive formatting as correctness."] },
        ],
      },
      de: {
        title: "Die Datei lässt sich öffnen – stimmen auch die Daten?",
        excerpt: "An 00127, einer leeren Zelle und 03/04/2026 erkennen Sie, warum ein gültiges Format noch keine richtige Bedeutung garantiert.",
        description: "Eine erfolgreiche Konvertierung bestätigt nur die Lesbarkeit. Behalten Sie Kennungen als Text, definieren Sie fehlende Werte und Datumsreihenfolge und vergleichen Sie Datensätze Feld für Feld.",
        category: "Datenkompetenz", readTime: "6 Min.",
        sections: [
          { heading: "Dekodierung, Struktur und Bedeutung getrennt prüfen", paragraphs: ["Eine geöffnete Datei kann inhaltlich falsch sein. Dekodierung ordnet Bytes Zeichen zu. Struktur beschreibt die Regeln für Felder und Zeilen. Bedeutung erklärt, wofür ein Wert im Arbeitsablauf steht. Ein JSON-Parser prüft Teile der ersten beiden Ebenen; ob eine Zahl eigentlich eine Kennung ist, muss der Datenverantwortliche festlegen.", "Unser synthetischer Bestand hat zwei Datensätze: Code 00127, Name Çay, Menge 0; Code 00128, Name Kahve, Menge leer. Das Beispiel enthält keine personenbezogenen Daten. Vorab festzulegen, was diese zwei Zeilen erhalten müssen, ist übersichtlicher als die Suche nach Fehlern in Hunderten Ausgabezeilen."] },
          { heading: "00127 kann eine Kennung statt einer Zahl sein", paragraphs: ["Als Zahl wird 00127 zu 127. Für eine Berechnung mag das gleichwertig sein, für einen Abgleich mit einem anderen System können die führenden Nullen jedoch entscheidend sein. In JSON bleibt die Kennung als Zeichenfolge \"00127\" erhalten. RFC 8259 erlaubt keine zusätzlichen führenden Nullen in Zahlen.", "Eine passende Ausgabe lautet {\"code\":\"00127\",\"name\":\"Çay\",\"menge\":0}. Code ist Text, Menge eine Zahl. Legen Sie in einem Feldverzeichnis fest, dass Codes zum Zuordnen und Mengen zum Rechnen dienen. Pauschale Typumwandlung kann diese fachliche Entscheidung nicht ersetzen."] },
          { heading: "Nullmenge, leerer Text, null und fehlendes Feld", paragraphs: ["Menge 0 bedeutet hier „gezählt, nichts vorhanden“. Eine leere CSV-Zelle bedeutet dagegen „noch nicht gezählt“. Wer die leere Zelle durch 0 ersetzt, erfindet eine abgeschlossene Zählung. Selbst ein unveränderter Gesamtwert von 0 würde diesen Bedeutungsverlust nicht sichtbar machen.", "JSON unterscheidet \"\", null und ein fehlendes Feld. Wenn das Zielsystem null als „nicht gezählt“ versteht, lautet der zweite Datensatz {\"code\":\"00128\",\"name\":\"Kahve\",\"menge\":null}. CSV trifft diese Vereinbarung nicht selbst. Ohne Erklärung des Datenbesitzers bleibt das Feld leer und die Bestandsberechnung offen."] },
          { heading: "Das Beispiel im Konverter ausführen", paragraphs: ["Öffnen Sie den verlinkten JSON-CSV-Konverter, wählen Sie CSV → JSON und fügen Sie diese drei Zeilen jeweils in einer eigenen Zeile ein.", "Das Ergebnis enthält zwei Datensätze und vier Spalten. Im ersten Datensatz stehen code = \"00127\" und quantity = \"0\", im zweiten code = \"00128\" und quantity = \"\". Der Konverter übernimmt CSV-Zellen als Text: Führende Nullen bleiben erhalten, die leere Zelle wird nicht zu null, und 03/04/2026 bleibt unverändert. Benötigt das Ziel Zahlen, null oder ein ISO-Datum, prüfen Sie zuerst die Feldregeln und wandeln nur die betroffenen Felder um."], bullets: ["code,name,quantity,count_date", "00127,Çay,0,03/04/2026", "00128,Kahve,,03/04/2026"] },
          { heading: "Zeichen und Datumsangaben richtig interpretieren", paragraphs: ["Ein beschädigter Name Çay betrifft eine andere Ebene. W3C erklärt Zeichenkodierung als Zuordnung zwischen Bytes und Zeichen. Eine UTF-8-Datei mit falscher Kodierung zu lesen kann falsche Zeichen anzeigen, obwohl die ursprünglichen Bytes stimmen. Bewahren Sie deshalb Original und verwendete Kodierung auf, bevor Sie beschädigten Text erneut speichern.", "03/04/2026 kann in Tag/Monat-Reihenfolge den 3. April oder in Monat/Tag-Reihenfolge den 4. März bedeuten. Erst die Felddefinition löst diesen Konflikt. Bei Tag/Monat/Jahr ist 2026-04-03 eine eindeutige Darstellung. Einem reinen Kalenderdatum automatisch Mitternacht UTC zuzuweisen fügt eine zusätzliche Annahme hinzu."] },
          { heading: "Eine kleine Abnahmeliste erstellen", paragraphs: ["Schreiben Sie vor der Umwandlung auf: zwei Datensätze, Kennungen 00127 und 00128, unverändertes Çay und getrennte Behandlung von null und 0. Prüfen Sie anschließend jedes Feld. Eine Meldung „gültiges JSON“ oder dieselbe Dateigröße reicht dafür nicht aus.", "Die Rückkonvertierung nach CSV ist ein zusätzlicher Test. Vergleichen Sie ausgewählte Feldbedeutungen mit dem Original. Verwenden beide Richtungen dieselbe falsche Annahme, kann der Rückweg trotzdem gelingen. Maßgeblich bleiben Quelldaten und Feldverzeichnis; identische Bytes sind nicht bei jeder Konvertierung erforderlich."], bullets: ["Genau zwei Datensätze ohne zusätzliche oder fehlende Zeile.", "Kennungen bleiben Text mit führenden Nullen.", "0 und null bleiben verschieden; Unbekanntes wird gesondert ausgewiesen.", "Çay behält die Zeichen der Quelle."] },
          { heading: "Bei Mehrdeutigkeit anhalten und gezielt fragen", paragraphs: ["Arbeiten Sie zunächst auf einer Kopie. Fragen Sie bei fehlender Definition: „Bedeutet eine leere Menge ungezählt oder null Stück? Gehören die Nullen zur Kennung 00127?“ Das ist konkreter und leichter zu beantworten als „Meine Datei ist kaputt“.", "In der Community genügen die zwei synthetischen Zeilen, das erwartete JSON und die tatsächliche Abweichung. Teilen Sie keinen echten privaten Bestand. Konverter und Vergleichswerkzeuge helfen beim Prüfen; welche Bedeutung erhalten bleiben muss, entscheiden die Datenregeln. Bleibt diese Entscheidung offen, kennzeichnen Sie das Ergebnis als ungewiss."] },
        ],
      },
      zh: {
        title: "文件能打开，数据就正确吗？转换时如何保留含义",
        excerpt: "用编号 00127、空单元格和日期 03/04/2026，理解格式合法为什么不等于含义正确。",
        description: "转换成功只说明新文件可以读取。编号应保留为文本，缺失值要有明确约定，日期顺序需要说明，并逐字段对照转换前后的记录。",
        category: "数据素养", readTime: "约 6 分钟",
        sections: [
          { heading: "分别检查解码、结构与含义", paragraphs: ["文件可以打开，不代表其中的信息正确。解码负责把字节映射成字符；结构决定字段和行是否符合规则；含义说明一个值在业务中代表什么。JSON 解析器可以检查前两层的部分问题，却无法替数据所有者决定某个数字是不是标识符。", "这里使用不含个人信息的两条虚构库存记录：编号 00127，名称 Çay，数量 0；编号 00128，名称 Kahve，数量为空。先明确这两行必须保留什么，比在几百行输出中凭感觉寻找错误更容易检查与复现。"] },
          { heading: "00127 可能是编号，而不是数值", paragraphs: ["把 00127 转成数字会得到 127。数学值看似没有改变，但前导零可能属于另一系统匹配记录时需要的编号。在 JSON 中应把它保留为字符串 \"00127\"。RFC 8259 不允许数字带多余的前导零，因此 00127 不能直接作为合法的 JSON 数值。", "合适的示例输出是 {\"code\":\"00127\",\"name\":\"Çay\",\"quantity\":0}。编号为文本，数量为数字。应先写字段字典：编号用于匹配，数量用于算术。全部自动转为数字或全部变成字符串，都不能替代这一含义判断。"] },
          { heading: "零、空字符串、null 与缺少字段不同", paragraphs: ["本例约定数量 0 表示“已经盘点，库存为零”，空 CSV 单元格表示“尚未盘点”。把空单元格转成 0，就捏造了一次完成的盘点。即使两行合计仍为 0，数值总和相同也无法发现这一含义损失。", "JSON 中的 \"\"、null 与完全省略字段是不同表示。若接收系统约定 null 表示未盘点，第二条记录可以写成 {\"code\":\"00128\",\"name\":\"Kahve\",\"quantity\":null}。CSV 本身无法决定这个规则。来源没有说明时，应保留空值并暂停库存结论。"] },
          { heading: "在转换器中复现这个例子", paragraphs: ["打开关联的 JSON ↔ CSV 转换器，选择 CSV → JSON。将下面三行逐行粘贴到输入框。", "结果应有两条记录和四列。第一条为 code = \"00127\"、quantity = \"0\"，第二条为 code = \"00128\"、quantity = \"\"。工具把 CSV 单元格作为文本处理，因此保留前导零，空单元格不会自动变成 null，03/04/2026 也保持原样。如果目标系统要求数字、null 或 ISO 日期，先确认字段规则，再转换对应字段。"], bullets: ["code,name,quantity,count_date", "00127,Çay,0,03/04/2026", "00128,Kahve,,03/04/2026"] },
          { heading: "文本显示和日期格式也包含解释", paragraphs: ["Çay 显示乱码属于另一类问题。W3C 说明字符编码决定字节与字符之间的映射。用错误编码读取 UTF-8，可能让原本正确的字节显示为错误文字。重新保存乱码前，应保留原始文件并记录使用的解码设置，以免覆盖还可恢复的来源。", "03/04/2026 按日/月顺序是 4 月 3 日，按月/日顺序则是 3 月 4 日。格式化工具无法脱离来源定义解决歧义。如果字段规则明确为日/月/年，可写为 2026-04-03。给一个不带时区的日历日期自动添加 UTC 零点，又会引入额外假设。"] },
          { heading: "先建立一个小型验收表", paragraphs: ["转换前写下预期：保留两条记录；编号仍为 00127 和 00128；Çay 字符不变；零与未知数量保持区别。转换后逐项检查。只看“JSON 有效”的消息或文件大小，无法确认这些语义条件。", "往返转换也是辅助检查：将 JSON 转回 CSV，比较选定字段是否保留相同含义。但如果两个方向采用同一种错误假设，往返也可能成功。原始来源和字段字典才是依据；有用的转换并不总要求字节完全一致。"], bullets: ["记录数为 2，没有丢行或新增行。", "编号为字符串，保留前导零。", "0 与 null 不混同；未知数量在合计之外明确标记。", "名称 Çay 与原始字符一致。"] },
          { heading: "遇到歧义先停止，把问题问具体", paragraphs: ["覆盖源文件前，先在副本上操作。缺少字段定义时可以问：“数量为空表示未盘点还是零？00127 的前导零是否必须保留？”这比“文件坏了”更容易得到可以验证的回答。", "在社区讨论时，分享这两条合成数据、预期 JSON 和实际差异即可，不必上传真实库存。转换器和差异工具可以辅助操作，关键仍是了解哪些字段含义必须保留。如果规则尚未明确，应把结果标为不确定，而不是把整齐的格式当作正确的证据。"] },
        ],
      },
    },
  },
  {
    slug: "yuzde-puan-ve-tamamlanma-orani",
    date: "2026-12-12",
    relatedTools: ["yuzde-degisim-hesaplayici", "yanit-suresi-yuzdelik-hesaplayici"],
    sources: [
      { title: { tr: "Eurostat • Yüzde puan", en: "Eurostat • Percentage point", de: "Eurostat • Prozentpunkt", zh: "欧盟统计局 • 百分点" }, url: "https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Glossary:Percentage_point" },
      { title: { tr: "NIST • Ortalama ve medyan", en: "NIST • Measures of location", de: "NIST • Mittelwert und Median", zh: "NIST • 均值和中位数" }, url: "https://www.itl.nist.gov/div898/handbook/eda/section3/eda351.htm" },
    ],
    copy: {
      tr: {
        title: "Tamamlanma oranı arttı. Neden daha az kişi bitirdi?",
        category: "Veri okuryazarlığı", readTime: "4 dk",
        excerpt: "Bir dersin sonuç tablosunu iki kez okuyalım. İlkinde oranı, ikincisinde eksilen 30 kişiyi göreceğiz.",
        description: "%40’tan %50’ye çıkış 10 yüzde puan, göreli olarak %25 artıştır. Başlayan kişi sayısı da değişirse bitirenlerin sayısı aynı yönde hareket etmeyebilir.",
        sections: [
          { heading: "Yüzdeyi kişi sayısına geri çevirin", paragraphs: [
            "Kurmaca bir çevrim içi dersin iki haftalık denemesinde, her katılımcıyı ilk başladığı haftaya yazalım. Bitirme koşulu her iki grupta da aynı olsun. Başladıktan sonraki yedi gün içinde son soruyu yanıtlayanları sayalım.",
            "İlk hafta başlayan 200 kişiden 80’i bitirdi. İkinci hafta başlayan 100 kişiden 50’si bitirdi. Ekranda %40 ve %50 görünüyor. Eğitmen ikinci haftanın sertifikalarını hazırlarken neden 30 tane daha az yazdırdığını şimdi açıklayabilir."
          ] },
          { heading: "Hangi soruya hangi fark cevap verir?", paragraphs: [
            "Başlayan her 100 kişiden kaçı bitirdi? İlk grubu 100 kişiye ölçeklediğimizde 40, ikinci grupta 50 kişi. Oranları çıkarınca 50 − 40 = 10 yüzde puan buluruz. Bu hesap, gruplar eşit büyüklükte olsaydı göreceğimiz farkı anlatır.",
            "İlk orana göre büyüme ne kadar? Farkı ilk orana böleriz. 10 ÷ 40 = 0,25. Dolayısıyla oran %25 arttı. Gerçek bitiren sayısının değişimi ise (50 − 80) ÷ 80 = −0,375, yani %37,5 düşüş. İki cümle de doğru."
          ] },
          { heading: "İki haftayı tek satırda özetleyin", paragraphs: [
            "Oranların basit ortalaması %45 eder ama bu hesap iki haftaya eşit ağırlık verir. Rastgele seçilen bir katılımcının dersi bitirmiş olma oranını bulmak için 130 bitireni 300 başlayana bölün. Sonuç yaklaşık %43,33.",
            "Kontrol için %45’i 300 ile çarpın. Bulduğunuz 135 kişi, kayıtlarda gördüğünüz 130 kişiden fazladır. Katılımcı sayılarını bilmiyorsanız sadece iki yüzdeye bakarak birleşik oranı kesin olarak hesaplayamazsınız."
          ] },
          { heading: "Grafikte görünmeyen bekleyişi kontrol edin", paragraphs: [
            "İkinci hafta son sorunun daha hızlı açıldığını varsayalım. Beş örnek süre 100, 110, 120, 130 ve 900 ms olsun. Ortadaki değer 120 ms, ortalama 272 ms. Yalnızca son ölçümü 140 ms ile değiştirin. Medyan yine 120 ms kalır, ortalama 120 ms’ye iner.",
            "Bu süreler oran artışının nedenini göstermez. Yeni grupta daha önce ders almış kişiler bulunabilir. Ayrıca ikinci grubun yedi günü dolmadıysa iki grubun bitirmek için eşit zamanı bile yoktur. Önce gözlem penceresini eşitleyin."
          ] },
          { heading: "Yayınlamadan önce tersini deneyin", paragraphs: [
            "Deneyde başlangıcı %50, bitişi %40 yapın. Bu defa 10 puanlık düşüşü 50’ye bölersiniz. Düşüş %20’dir. Başladığınız değere geri dönmek için gereken göreli değişim, gidiş yönündekiyle aynı büyüklükte olmak zorunda değildir.",
            "Rapor başlığına şöyle yazabilirsiniz. “Yedi gün içinde bitirenlerin oranı 80/200’den 50/100’e çıktı. Daha az kişi başladı ve bitiren sayısı 30 azaldı. Bu karşılaştırma, ders tasarımının etkisini tek başına ölçmüyor.”"
          ] },
        ],
      },
      en: {
        title: "Completion went up. Why did fewer people finish?",
        category: "Data literacy", readTime: "4 min",
        excerpt: "Read a course dashboard twice. The first pass reveals a rising rate. The second accounts for 30 missing certificates.",
        description: "Going from 40% to 50% adds 10 percentage points and raises the rate by 25% relative to its starting value. The count of finishers can still fall.",
        sections: [
          { heading: "Put people back into the percentages", paragraphs: [
            "Imagine a two-week trial of an online course. Assign each participant to the week of their first start. Give both groups the same rule. Count someone as a finisher if they answer the last question within seven days of starting.",
            "In week one, 80 of 200 starters finished. In week two, 50 of 100 finished. The dashboard reads 40% and 50%. The instructor printing the certificates needs 30 fewer sheets the second time."
          ] },
          { heading: "Name the question before you subtract", paragraphs: [
            "How many finished per hundred starters? Scale the first group down to 100 people and 40 would finish at its observed rate. The second group has 50. Subtracting the two rates gives a gap of 10 percentage points.",
            "How large was that gain relative to the old rate? Divide 10 by 40 to get 0.25, a 25% increase. Now compare actual finishers. The calculation (50 − 80) ÷ 80 gives −0.375, a decline of 37.5%. Both statements hold."
          ] },
          { heading: "Combine the weeks into one row", paragraphs: [
            "A simple average of the two rates gives 45%, weighting each week equally. To find the share of participants who finished, divide 130 finishers by 300 starters. That gives approximately 43.33%.",
            "Check by multiplying 45% by 300. The implied 135 finishers exceed the 130 on record. Without group sizes you cannot recover the exact pooled rate from these two percentages alone."
          ] },
          { heading: "Look for waits the dashboard misses", paragraphs: [
            "Suppose the final question loaded faster in week two. Consider five illustrative load times of 100, 110, 120, 130 and 900 ms. The median is 120 ms and the mean is 272 ms. Replace only 900 with 140. The median stays at 120 ms while the mean falls to 120 ms.",
            "These timings cannot explain the change in completion on their own. More returning learners may have enrolled. If week two has yet to get seven full days, the groups even have unequal time to finish. Align those windows first."
          ] },
          { heading: "Reverse the comparison before publishing", paragraphs: [
            "Set the starting rate to 50% and the ending rate to 40% in the experiment. Now the ten-point drop is divided by 50. That is a 20% decline. The relative change needed to reverse a gain can differ in magnitude from the original gain.",
            "A useful report might read, “Seven-day completion rose from 80/200 to 50/100. Fewer people started and 30 fewer finished. This comparison alone cannot isolate the effect of the course design.”"
          ] },
        ],
      },
      de: {
        title: "Die Abschlussquote steigt. Warum schaffen es weniger Personen?",
        category: "Datenkompetenz", readTime: "4 Min.",
        excerpt: "Ein Kursbericht, zweimal gelesen. Zuerst fällt die steigende Quote auf, dann erklären sich 30 fehlende Zertifikate.",
        description: "Von 40 % auf 50 % sind es 10 Prozentpunkte und ein relativer Anstieg um 25 %. Wenn weniger Menschen anfangen, kann die Zahl der Abschlüsse trotzdem sinken.",
        sections: [
          { heading: "Die Personen hinter den Prozenten", paragraphs: [
            "Ein fiktiver Onlinekurs wird zwei Wochen lang getestet. Jede Person zählt zur Woche ihres ersten Starts. Für beide Gruppen gilt dieselbe Regel. Wer innerhalb von sieben Tagen nach Beginn die letzte Frage beantwortet, hat den Kurs abgeschlossen.",
            "In der ersten Woche schaffen das 80 von 200 Personen, in der zweiten 50 von 100. Auf dem Bildschirm stehen 40 % und 50 %. Beim Drucken der Zertifikate braucht die Kursleitung beim zweiten Mal 30 Blatt weniger."
          ] },
          { heading: "Die Frage bestimmt die Rechnung", paragraphs: [
            "Wie viele Abschlüsse gibt es je 100 Teilnehmende? Rechnen wir die erste Gruppe auf 100 Personen um, sind es 40, in der zweiten 50. Die Differenz der Quoten beträgt 50 − 40 = 10 Prozentpunkte.",
            "Wie groß ist der Zuwachs bezogen auf die erste Quote? 10 geteilt durch 40 ergibt 0,25, also einen Anstieg um 25 %. Die tatsächliche Zahl der Abschlüsse hat sich um (50 − 80) ÷ 80 = −0,375 verändert. Sie fiel um 37,5 %."
          ] },
          { heading: "Beide Wochen in einer Zeile", paragraphs: [
            "Der einfache Mittelwert von 45 % gewichtet beide Wochen gleich. Für den Anteil aller Teilnehmenden mit Abschluss teilen wir 130 Abschlüsse durch 300 Starts. Das ergibt rund 43,33 %.",
            "Die Gegenprobe mit 45 % von 300 liefert 135 Abschlüsse. Das sind fünf mehr als erfasst. Ohne Gruppengrößen lässt sich die gemeinsame Quote aus diesen beiden Prozentwerten allein nicht exakt bestimmen."
          ] },
          { heading: "Welche Wartezeit bleibt unsichtbar?", paragraphs: [
            "Angenommen, die letzte Frage lädt in Woche zwei schneller. Fünf beispielhafte Ladezeiten betragen 100, 110, 120, 130 und 900 ms. Der Median liegt bei 120 ms, der Mittelwert bei 272 ms. Ersetzen wir nur 900 durch 140, bleibt der Median bei 120 ms. Der Mittelwert sinkt auf 120 ms.",
            "Diese Messwerte erklären den Anstieg der Quote allein nicht. Vielleicht hat die zweite Gruppe mehr Vorerfahrung. Sind für sie noch keine sieben Tage vergangen, hatte sie sogar weniger Zeit für den Abschluss. Gleichen Sie zuerst die Beobachtungszeiträume an."
          ] },
          { heading: "Den Vergleich vor der Veröffentlichung umdrehen", paragraphs: [
            "Setzen Sie im Experiment den Startwert auf 50 % und den Endwert auf 40 %. Die Differenz von zehn Punkten wird jetzt durch 50 geteilt. Der Rückgang beträgt 20 %. Auf dem Rückweg gilt ein anderer Bezugswert.",
            "Ein möglicher Bericht lautet „Die Sieben-Tage-Quote stieg von 80/200 auf 50/100. Weniger Menschen begannen den Kurs und 30 weniger schlossen ihn ab. Der Einfluss der Kursgestaltung lässt sich daraus allein nicht ablesen.“"
          ] },
        ],
      },
      zh: {
        title: "完成率上升了，为什么结课人数反而减少？",
        category: "数据素养", readTime: "4 分钟",
        excerpt: "把一份课程报表读两遍。第一遍看见完成率上升，第二遍就能解释为什么少发了 30 张证书。",
        description: "从 40% 升至 50% 是增加了 10 个百分点，相对增幅为 25%。如果开始上课的人数也发生变化，结课人数仍可能下降。",
        sections: [
          { heading: "把百分比还原成人数", paragraphs: [
            "假设一门在线课程试运行两周。每位学员都按首次开始学习的周次分组。两组采用相同的结课标准，即从开始学习算起七天内答完最后一道题。",
            "第一周有 200 人开始学习，其中 80 人结课。第二周有 100 人开始学习，其中 50 人结课。报表显示 40% 和 50%。老师第二次打印证书时却少用了 30 张纸。"
          ] },
          { heading: "先明确要回答的问题", paragraphs: [
            "每 100 名开始学习的人里有多少人结课？按第一组观察到的比例折算，100 人中有 40 人结课，第二组则有 50 人。两者相减，50 − 40 = 10，差距为 10 个百分点。",
            "与原完成率相比，增幅有多大？用差值 10 除以 40 得到 0.25，即增长 25%。再看实际结课人数，变化为 (50 − 80) ÷ 80 = −0.375，即减少 37.5%。这两种描述都成立。"
          ] },
          { heading: "把两周合并为一行", paragraphs: [
            "两个完成率的简单平均值为 45%，这样计算给了两周相同的权重。要知道全部学员中结课的人占多少，应将 130 名结课者除以 300 名开始学习的人，得到约 43.33%。",
            "试着反算一下。300 人的 45% 是 135 人，比记录中的 130 人多出 5 人。缺少两组的人数时，仅凭这两个百分比无法准确还原合并后的完成率。"
          ] },
          { heading: "检查报表里看不见的等待", paragraphs: [
            "假设第二周最后一道题加载得更快。取五个示例耗时 100、110、120、130、900 毫秒，中位数是 120 毫秒，平均值是 272 毫秒。只把 900 换成 140，中位数仍是 120 毫秒，平均值降至 120 毫秒。",
            "这些耗时无法单独解释完成率的变化。第二组可能有更多学过类似课程的人。如果第二组还没获得完整的七天时间，两组连答题机会都不同。应当先对齐观察窗口。"
          ] },
          { heading: "发布前反过来算一次", paragraphs: [
            "把实验中的原比率设为 50%，新比率设为 40%。这次下降的 10 个百分点要除以 50，降幅为 20%。回到起点所需的相对变化幅度可能与去程不同。",
            "可以这样写报告。“七日完成率从 80/200 升至 50/100。开始学习的人变少了，结课人数减少 30 人。仅凭这次比较，无法单独确定课程设计的影响。”"
          ] },
        ],
      },
    },
  },
];

export const learningPosts: Post[] = learningGuides.map((guide) => ({
  slug: guide.slug, date: guide.date, relatedTools: guide.relatedTools, sources: guide.sources,
  title: { tr: guide.copy.tr.title, en: guide.copy.en.title },
  excerpt: { tr: guide.copy.tr.excerpt, en: guide.copy.en.excerpt },
  description: { tr: guide.copy.tr.description, en: guide.copy.en.description },
  category: { tr: guide.copy.tr.category, en: guide.copy.en.category },
  readTime: { tr: guide.copy.tr.readTime, en: guide.copy.en.readTime },
  visualSuggestion: { tr: "İddia ve beklenen sonucu adım adım karşılaştıran okuma akışı.", en: "A reading sequence comparing each claim with an expected result." },
  sections: { tr: guide.copy.tr.sections, en: guide.copy.en.sections },
}));

export const learningLocalizedGuides: LocalizedGuide[] = learningGuides.map((guide) => ({
  slug: guide.slug, date: guide.date, relatedTools: guide.relatedTools, sources: guide.sources,
  copy: { de: guide.copy.de, zh: guide.copy.zh },
}));

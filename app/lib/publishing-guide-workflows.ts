import type { ArticleSection, Post } from "./posts";
import type { LocalizedGuide } from "./localized-guides";
import type { Locale } from "./site";

const accessibilitySlug = "erisebilir-html-dil-baslik-form-rehberi";
const discoverabilitySlug = "sitemap-robots-meta-indexleme-yayin-rehberi";
const reviewedAt = "2026-12-17";

const form = {
  tr: {
    title: "Tamir Atölyesi: Cumartesi sandalye ayırın",
    description: "Mahalle tamir atölyesinde cumartesi günü çalışmak için bir sandalye ayırın. Atölye saati, başvuru koşulları ve erişim bilgileri burada.",
    h1: "Tamir atölyesinde yer ayırın", heading: "Sandalye sayısı",
    label: "Sandalye sayısı", submit: "Yer ayır", hint: "1 ile 4 arasında bir sayı girin.",
  },
  en: {
    title: "Repair Café: Reserve a chair for Saturday",
    description: "Reserve a chair at the Saturday repair café. Find workshop times, booking requirements and arrival information before you visit.",
    h1: "Reserve a chair at the repair café", heading: "Number of chairs",
    label: "Number of chairs", submit: "Reserve a chair", hint: "Enter a number from 1 to 4.",
  },
  de: {
    title: "Reparaturcafé: Einen Platz für Samstag reservieren",
    description: "Reservieren Sie einen Sitzplatz für das Reparaturcafé am Samstag. Hier finden Sie Öffnungszeiten, Anmeldebedingungen und Hinweise zur Anreise.",
    h1: "Einen Platz im Reparaturcafé reservieren", heading: "Anzahl der Sitzplätze",
    label: "Anzahl der Sitzplätze", submit: "Platz reservieren", hint: "Geben Sie eine Zahl zwischen 1 und 4 ein.",
  },
  zh: {
    title: "社区维修咖啡馆的周六到访指南与座位预约说明",
    description: "来社区维修咖啡馆修理小物件，周六可以提前预约座位。出发前请查看开门时间、如何填写人数以及到场后的安排。如果需要多人参加，请先确认人数，再预留足够的座位。",
    h1: "预约社区维修咖啡馆的座位", heading: "需要几个座位",
    label: "座位数量", submit: "预约座位", hint: "请输入 1 到 4 之间的数字。",
  },
} satisfies Record<Locale, Record<string, string>>;

export function repairFormExamples(locale: Locale) {
  const f = form[locale];
  const start = `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><title>${f.title}</title><meta name="description" content="${f.description}"></head><body><h1>${f.h1}</h1>`;
  const end = "</form></body></html>";
  const beforeFragment = `<h3>${f.heading}</h3><form><input id="chairs" placeholder="1–4"><button><svg aria-hidden="true"></svg></button>`;
  const afterFragment = `<h2>${f.heading}</h2><form><label for="chairs">${f.label}</label><input id="chairs" type="number" min="1" max="4" required aria-describedby="chairs-hint"><p id="chairs-hint">${f.hint}</p><button>${f.submit}</button>`;
  return { start, end, beforeFragment, afterFragment, f, before: start + beforeFragment + end, after: start + afterFragment + end };
}

const base = "https://repair-cafe.example/";
export const handoffUrls = {
  tr: base + "blog/saturday/",
  en: base + "en/blog/saturday/",
  de: base + "de/blog/saturday/",
  zh: base + "zh/blog/saturday/",
  variant: base + "blog/saturday/?ref=poster#hours",
};
const robotsMinimal = '<meta name="robots" content="noindex, follow">';
const s = (heading: string, ...paragraphs: string[]): ArticleSection => ({ heading, paragraphs });

function accessible(locale: Locale): ArticleSection[] {
  const { start, end, beforeFragment, afterFragment } = repairFormExamples(locale);
  return {
    tr: [
      s("Önce görevi tanımlayın: Cumartesiye bir yer ayırmak", "Mahalle tamir atölyesinin kurgusal formunda ziyaretçi, cumartesi kaç sandalyeye ihtiyaç duyduğunu söyler. İlk sürümü fare kullanmadan deneyin: Giriş alanına ulaştığınızda ne yazacağınızı, son düğmeye ulaştığınızda da ne olacağını anlayabiliyor musunuz? Sayfayı hazırlayan kişi alanın yerini zaten bildiği için bu denemeyi bir meslektaşın yapması daha iyi bir başlangıçtır."),
      s("Kusurlu HTML'yi iki farklı araçla okuyun", "Aşağıdaki üç parçayı verilen sırayla birleştirin. Bu küçük HTML yalnızca denetim içindir; gerçek bir kayıt oluşturmaz. Önce sayfanın dilini ve başlıklarını, sonra form kontrollerinin adlarını denetleyin. Aynı kaynak kodu kullanmanız önemlidir: farklı iki kopya, hangi düzeltmenin fark yarattığını gizler.", start, beforeFragment, end),
      s("Başlıkta bir, erişilebilir adlarda iki bulgu", "HTML dil ve başlık aracı tr dilini ve iki başlığı sayar; H1 → H3 geçişi bir düzeltme oluşturur. Erişilebilir ad envanterinde ise iki kontrolden ikisi adsızdır. Alanın içindeki 1–4 yer tutucusu neyi saydığınızı söylemez; simge de düğmenin yapacağı işe ad vermez. Bunlar aynı arıza değil: tek bir düzeltmenin ikisini birden gidermesini beklemeyin."),
      s("Başlığı, alanı ve eylemi ayrı ayrı düzeltin", "Ortadaki HTML parçasını bununla değiştirin; ilk ve son parçaya dokunmayın. H2, rezervasyon bölümünü ana başlığın altında doğrudan tanımlar. Etiketteki for ile alandaki id aynı; sayı aralığı ise alanın adı değil, adı tamamlayan bir açıklamadır. Düğmedeki görünür fiil, simgenin anlamını tahmin etme zorunluluğunu kaldırır.", afterFragment),
      s("Sonucu klavyede ve yanlış bir sayıyla sınayın", "İki aracı yeniden çalıştırınca başlık düzeltmeleri 1 → 0, adsız kontroller 2 → 0 olmalı. Gerçek bir formda Tab ile girişe ve düğmeye, Shift+Tab ile geriye gidin. 5 yazarak gönderin; tarayıcı aralık dışındaki değeri kabul etmemeli. Sonra 2 ile tekrar deneyin. Özel hata metniniz varsa yalnız renkle göstermeyin: alana bağlayın ve odağın kaybolmadığını doğrulayın."),
      s("Mobil görünüm, dil ve odak kanıtını kaydedin", "320 pikselde etiketle hata metninin satıra sığması, yüzde 200 yakınlaştırmada anlamını koruması ve dokunmadan aynı formun tamamlanması üç ayrı gözlemdir. Gerçek yerelleştirmede Almanca etiketi kısaltmadan sarmayı, Çince satır kırılmasını ve varsa başka dildeki tek alıntının lang özniteliğini kontrol edin. Tarih, tarayıcı, yardımcı teknoloji ve tamamlayabildiğiniz görevi not edin."),
      s("Yeşil rapor neyi kanıtlamaz?", "Örnekteki araç belge dilinde yalnızca boş olmayan bir değer arar; uydurma bir değer geçerli bir dil kodu sayılmamalıdır. Başlık ve açıklama uzunlukları da aracın ipucudur, WCAG eşiği değildir. Gerçek ekran okuyucu adını, odak sırasını, dinamik hata duyurusunu veya başarılı bir başvuru kaydını bu iki raporla kanıtlamış olmazsınız. Sentetik örneğe gerçek başvuru bilgisi eklemeyin."),
    ],
    en: [
      s("Start with the task: reserve a chair for Saturday", "In this fictional repair café, a visitor tells the organiser how many chairs their group needs. Try the first version without a mouse. On reaching the input, can you tell what it asks for? When you reach the last button, do you know what it will do? A colleague who has never seen the form is a better first tester than the person who already knows where everything is."),
      s("Give both checkers the same broken document", "Join the following three fragments in order. This small document is a fixture, not a working registration service. Use it first in the HTML language and heading checker and then in the accessible-name inventory. Give both tools the same source so you can tell precisely which edit removed which finding.", start, beforeFragment, end),
      s("Expect one outline finding and two unnamed controls", "The page checker reads en and finds two headings. The change from H1 directly to H3 is its one fix. The name inventory finds two controls and neither has a name in its report. The placeholder 1–4 does not explain what to count, while an icon alone does not say what the button does. These are two separate problems; changing the heading will not fix the input."),
      s("Fix the outline, the field name and the action separately", "Replace the middle fragment with this one and keep the first and last fragments. H2 now starts the booking section immediately below the main heading. The label points to the exact field ID. The range is attached as a description, not used as the name of the field; the button has a visible action instead of an unexplained icon.", afterFragment),
      s("Test the repaired form by keyboard and with a wrong value", "Run both tools again: heading fixes should fall from 1 to 0 and unnamed controls from 2 to 0. In the actual form, use Tab to reach the input and button, then Shift+Tab to return. Try submitting 5, which is above the maximum, and retry with 2. If the real product adds a custom error, associate it with the field rather than relying on colour and check that keyboard focus is not lost."),
      s("Record mobile reading, language and focus separately", "A label that wraps at 320 pixels, an error that remains understandable at 200% zoom, and a task that you can finish without touch are distinct observations. In translated pages also check long German labels, Chinese line breaks and any quotation whose language differs from the document. Write down the browser, assistive technology and task, not just that the layout looked good."),
      s("What a clean report does not prove", "The checker merely looks for a nonempty document language; it cannot establish that your language code is valid or that the text uses it. Title and description lengths are tool heuristics, not WCAG limits. The reports cannot prove the real screen-reader name, focus order, announcement of a dynamic error or a completed reservation. Use fictional numbers, not somebody's actual booking details."),
    ],
    de: [
      s("Zuerst die Aufgabe: einen Platz für Samstag reservieren", "Im fiktiven Reparaturcafé gibt der Gast an, wie viele Sitzplätze seine Gruppe braucht. Probieren Sie die erste Fassung ohne Maus aus: Ist am Eingabefeld klar, was gefragt wird? Sagt die letzte Schaltfläche, was beim Auslösen passiert? Für diesen ersten Durchlauf ist eine Person, die das Formular noch nicht kennt, hilfreicher als sein Autor."),
      s("Beide Prüfungen mit demselben fehlerhaften Dokument starten", "Fügen Sie die drei folgenden Ausschnitte in dieser Reihenfolge zusammen. Das kleine Dokument ist ein Prüfmuster und öffnet keine echte Reservierung. Geben Sie die identische Quelle zuerst in die Prüfung für HTML-Sprache und Überschriften und danach in das Inventar zugänglicher Namen ein. Nur so lässt sich ein veränderter Befund einer bestimmten Korrektur zuordnen.", start, beforeFragment, end),
      s("Ein Strukturhinweis und zwei namenlose Bedienelemente", "Die Sprach- und Überschriftenprüfung meldet de und zählt zwei Überschriften. Der Sprung von H1 zu H3 ist ihre einzige Korrektur. Im Namensinventar haben beide Elemente keinen Namen. Der Platzhalter 1–4 erklärt nicht, was gezählt wird; ein Symbol allein erklärt nicht, was die Schaltfläche auslöst. Eine bessere Überschrift behebt den fehlenden Feldnamen nicht."),
      s("Überschrift, Feldname und Aktion getrennt reparieren", "Tauschen Sie nur den mittleren Ausschnitt aus. H2 gliedert die Reservierung direkt unter dem Seitentitel. Das for-Attribut des sichtbaren Labels verweist auf genau die ID des Zahlenfelds. Die erlaubte Spanne ist eine zusätzliche Beschreibung, kein Ersatz für die Bezeichnung. Die Schaltfläche erhält eine beschriftete Handlung statt eines stummen Symbols.", afterFragment),
      s("Mit der Tastatur und einem falschen Wert nachprüfen", "Die erneute Prüfung soll 1 → 0 Strukturkorrekturen und 2 → 0 namenlose Elemente zeigen. Testen Sie am echten Formular mit Tab bis zum Feld und zur Schaltfläche und mit Umschalt+Tab rückwärts. Senden Sie 5 ab: Die Zahl liegt über dem Maximum. Versuchen Sie es anschließend mit 2. Wenn die Anwendung eigene Fehlermeldungen anzeigt, müssen diese dem Feld zugeordnet sein und auch ohne Farbe verständlich bleiben."),
      s("Mobile Darstellung, Sprache und Fokus einzeln dokumentieren", "Bei 320 Pixeln auf sinnvolle Umbrüche achten, bei 200 Prozent Zoom die Fehlermeldung erneut lesen und die Aufgabe ohne Berührung abschließen. Das sind getrennte Beobachtungen. In Übersetzungen lohnen sich Prüfungen langer deutscher Feldnamen, chinesischer Umbrüche und eines fremdsprachigen Zitats mit eigenem lang-Attribut. Halten Sie Browser, Hilfsmittel und die erfolgreich ausgeführte Aufgabe fest."),
      s("Was ein grüner Bericht nicht nachweist", "Die statische Kontrolle prüft beim Sprachattribut lediglich, ob ein Wert vorhanden ist. Sie kann weder die Gültigkeit eines beliebigen Codes noch die tatsächliche Sprache bestimmen. Hinweise zur Länge von Titel und Beschreibung sind keine WCAG-Grenzen. Ein grüner Bericht beweist weder die Ansage einer dynamischen Fehlermeldung noch eine abgeschlossene Buchung. Arbeiten Sie im Beispiel nicht mit echten Reservierungsdaten."),
    ],
    zh: [
      s("先明确访客的任务：预约周六座位", "在这个虚构的社区维修咖啡馆里，访客需要告诉主办方一行人要几个座位。请先放下鼠标试一遍旧版：焦点到达输入框时，能否明白它问的是什么？到达最后一个按钮时，能否知道按下后会发生什么？请没见过这个页面的人做这轮检查，比由熟悉页面的作者自测更容易发现障碍。"),
      s("让两个检查器读同一份有缺陷的 HTML", "按顺序拼接下面三个片段。它们只用于本地检查，不会发出真正的预约。先把同一份代码交给 HTML 语言与标题结构检查器，再交给可访问名称清单工具。不要拿修改前后的两份代码分别交给工具，否则容易把变化归因给错误的修复。", start, beforeFragment, end),
      s("一次标题跳级、两个没有名称的控件", "标题工具读出 zh，找到两个标题；H1 直接跳到 H3，因此给出一项修正。名称清单则列出两个控件，两个都没有名称。占位提示 1–4 没说清楚该数什么，纯图标也没说明按钮会做什么。标题结构和控件名称是两个不同的问题，改好一个不会自动解决另一个。"),
      s("分别修好标题层级、字段名称和按钮动作", "保留第一段和最后一段，只替换中间片段。现在用 H2 在主标题下开启座位预约小节。可见标签的 for 与数字输入框的 id 完全相同；数值范围通过说明补充信息，而不是代替名称。按钮写出“预约座位”，不再要求用户猜图标。重新检查后，标题修正应从 1 降到 0，未命名控件从 2 降到 0。", afterFragment),
      s("用键盘走完流程，并故意填一次错值", "在真正的预约页面里，按 Tab 走到输入框和按钮，再按 Shift+Tab 返回。先尝试提交 5，确认浏览器不会接受超出范围的数字；改成 2 后再试。如果业务页面另外显示自定义错误，应把提示和字段关联起来，不要只用红色标错。报错后确认焦点仍在能继续完成任务的位置，并检查读屏软件能否读出新出现的错误。"),
      s("分别记录移动端、语言标记和焦点证据", "在 320 像素宽度下看标签和错误能否自然换行，把缩放提高到 200% 后再读一次，不使用触控独立完成一次填写。三项观察不能相互替代。多语言页面还要检查较长德语标签、中文断行和不同语言引文的 lang 属性。记录浏览器版本、使用的辅助技术、完成了哪一步，还要注明哪些步骤没有测。"),
      s("绿色报告不能代替真实用户测试", "这个静态工具只看文档语言有没有填值；任意字符串不等于有效语言标签，也不会判断正文是否真的用了这个语言。标题与描述长度是工具的经验提示，不是 WCAG 门槛。出具报告前，还需独立确认读屏软件读出的名称、焦点顺序和动态报错；检查结果也不会替访客完成真实预约。示例中不要放入实际预约记录。"),
    ],
  }[locale];
}

function discoverable(locale: Locale): ArticleSection[] {
  const { tr, en, de, zh, variant } = handoffUrls;
  return {
    tr: [
      s("Arama sonucundan önce hangi kararı verdiğinizi bulun", "Tamir atölyesinin kurgusal cumartesi duyurusu dört dile çevriliyor. Ekip poster bağlantısını da site haritasına ekleyip eklememeyi tartışıyor. Önce üç ayrı soru sorun: Tarayıcı adresi bulabilir mi, hangi kopya asıl sayfa, gerçekten hangi dilde bir alternatif hazır? Tek bir etiketle üçünü birden çözdüğünüzü düşünmeyin."),
      s("Liste aracına XML yerine üç mutlak adres verin", "Aşağıdaki ilk üç adresi birer satır halinde girin. Bunlar kurgusal .example adresleridir; açmaya çalışmayın. Araç site haritasından çıkardığınız adreslerin listesini alır, XML belgesinin kendisini kabul eden bir doğrulayıcı değildir. Poster satırındaki sorgu ve parça, aynı duyurunun ikinci bir bağımsız içerik sayfası değildir.", tr, en, variant),
      s("Üç satırdan neden üç inceleme işareti çıkıyor?", "Beklenen sonuç: 3 URL, 1 ana makine, 3 inceleme işareti. Poster adresi temiz Türkçe adresin normalize edilmiş tekrarıdır; TR ve EN kümesi eksik sayılır; sorgu ile parça aynı satırda olduğu için satır düzeyinde birlikte bir işaret daha ekler. Bu sayı üç ayrı bozuk sayfa demek değildir. Araç bağlantılara istek gönderip bir HTTP sonucu ölçmez."),
      s("Posteri ayırın; yalnızca gerçek çevirileri kümeleyin", "Poster satırını çıkarın. Örnekte Almanca ve Çince çeviriler gerçekten hazır varsayılıyor; iki adresi bu nedenle ekleyin. Beklenen: 4 URL, 1 ana makine, 0 işaret. Canlı projede çeviri yoksa onu uydurup listelemeyin. Sadece yayımladığınız karşılıkları kendilerine ve birbirlerine bağlayın; örneğin Çince sayfadan Almanca sürüme, Almancadan da Çince sürüme dönüş yolu bulunmalıdır.", de, zh),
      s("Halka açık ama aramada görünmemesi gereken başka bir sayfa", "Ayrı bir prova duyurusu herkese açık kalacak fakat Google aramasına girmeyecekse robots meta aracında indekslemeyi kapatın, bağlantıların izlenmesini açık bırakın ve azami snippet alanına 80 girin. Sonuçta aradığınız işaretler noindex ve follow. Araç bir arşiv seçeneği de yazar; Google'ın eski önbellek bağlantısını artık yönetmediğinden Google için temel örnek aşağıdaki gibi sadeleştirilebilir.", robotsMinimal),
      s("Gerçek yayında hangi kanıtlar alınmalı?", "Bir liste aracı 0 işaret verdiğinde temiz URL'nin gerçekten 200 döndüğünü, yönlendirme ve noindex bulunmadığını ya da canonical etiketinin doğru olduğunu bilmiyoruz. Yayımlanan belgenin HTTP sonucu, son HTML'deki canonical ve dil etiketleri, sitemap üyeliği ve ziyaretçinin gördüğü asıl metni ayrı kaydedin. Robots.txt ile engellenen bir sayfanın noindex etiketi Google tarafından okunamayabilir; özel içerik için kimlik doğrulama kullanın."),
      s("Sıfır işaret, sıfır problem veya indeks garantisi değildir", "Araç dil grubunu /en, /de ve /zh öneklerinden ve aynı kalan yoldan çıkarır; tek dilli bir grup için eksik dil uyarısı vermeyebilir. Gerçek yayınlarda çeviri yolları farklı olabilir. Bu durumda araç sıfır gösterse bile karşılıklı hreflang etiketlerini ayrıca okuyun. Boş ya da /blog/saturday/ gibi göreli giriş reddedilir; tam adres verin. Doğru yayın işaretleri aramada görünmeyi veya sıralamayı garanti etmez."),
    ],
    en: [
      s("Separate discovery, duplication and language before launch", "A fictional repair café has translated its Saturday notice into four languages. The team wonders whether the campaign address printed on posters also belongs in the sitemap. Ask three different questions first: can a crawler discover a URL, which copy should represent the notice, and which real language alternatives are ready? No single tag answers all three."),
      s("Give the list checker three absolute addresses, not an XML file", "Paste these first three addresses on separate lines. They are fictional .example addresses, not pages to visit. The checker takes a list extracted from a sitemap; it does not validate an XML sitemap document. The poster's tracking query and jump link do not make a second notice with different main content.", tr, en, variant),
      s("Why do three input lines give three review flags?", "Expect 3 URLs, 1 host and 3 review flags. The poster address is a normalised duplicate of the clean Turkish address; the TR/EN group lacks two of the example's languages; and the poster row adds one more flag for the query and fragment together. That does not mean three different pages are broken. The checker never requests the URLs or measures HTTP status."),
      s("Separate the poster and group only real translations", "Remove the poster row. This example assumes the German and Chinese notices are independently translated and ready, so add these two addresses. Expect 4 URLs, 1 host and 0 flags. Do not invent a translation in a real release. Make the versions that actually exist point to themselves and to one another: a link from Chinese to German should, for example, have a corresponding link back.", de, zh),
      s("A separate public rehearsal page should stay out of search", "For a different rehearsal notice that should remain public but absent from Google Search, turn indexing off in the robots meta tool, keep link following on and enter 80 as the maximum snippet value. Look for noindex and follow. The generator also emits an archive setting; since Google's old cached-link feature is gone, the essential directives for this example can be reduced to this tag.", robotsMinimal),
      s("Collect evidence from the published page, not just the list", "A zero-flag list does not tell you whether a document returns 200, redirects, is excluded by noindex or declares the wrong canonical. Record the real HTTP status, final HTML tags, sitemap entry and distinct main content separately. Google can only read noindex when it can fetch the page; blocking its crawlers in robots.txt is not the same instruction. Protect genuinely private notices with authentication instead."),
      s("A clean list is not a guarantee of indexing or correctness", "The checker infers languages from /en, /de and /zh prefixes and groups by the remaining path. It can show no missing-language flag for a single-language group, even when an editor expected more. Translated slugs may also differ in a real project: verify the reciprocal hreflang tags regardless of the displayed count. An empty list or relative /blog/saturday/ is rejected. Correct settings cannot promise indexing or ranking."),
    ],
    de: [
      s("Auffinden, Kopien und Sprachfassungen vor dem Start trennen", "Ein fiktives Reparaturcafé hat seine Samstagsankündigung in vier Sprachen übersetzt. Das Team fragt sich, ob auch die Adresse vom Werbeplakat in die Sitemap gehört. Klären Sie zunächst drei Fragen unabhängig voneinander: Kann ein Crawler die URL finden? Welche Fassung soll die Seite vertreten? Welche anderen Sprachfassungen gibt es wirklich? Kein einzelnes Tag beantwortet alles."),
      s("Drei absolute Adressen eingeben, keine XML-Datei", "Kopieren Sie diese drei Adressen in einzelne Zeilen. Die Domain .example gehört nur zum fiktiven Fall; öffnen Sie sie nicht. Der Listenprüfer erwartet eine aus der Sitemap extrahierte Adressliste, nicht die vollständige XML-Datei. Ein Verweis mit Kampagnenparametern und einem Sprung zur Öffnungszeit ist deshalb noch keine zweite inhaltlich eigenständige Ankündigung.", tr, en, variant),
      s("Drei Prüfhinweise bedeuten nicht drei kaputte Seiten", "Erwartet werden 3 URLs, 1 Host und 3 Prüfhinweise. Die Plakatadresse ist nach der Normalisierung ein Duplikat der sauberen türkischen Adresse. In der Gruppe TR/EN fehlen zwei Sprachen des Beispiels. Für Query und Fragment zusammen kommt auf derselben Eingabezeile ein weiterer Hinweis hinzu. Die Prüfung führt keine HTTP-Anfragen durch und kann weder Statuscodes noch Weiterleitungen messen."),
      s("Plakatadresse trennen und echte Sprachfassungen aufnehmen", "Entfernen Sie die Plakatadresse. Im Beispiel liegen die deutsche und chinesische Seite tatsächlich als eigenständige Übersetzungen vor. Ergänzen Sie deshalb die beiden Adressen unten. Erwartet werden 4 URLs, 1 Host, 0 Hinweise. Erfinden Sie im echten Projekt keine Übersetzung. Vorhandene Fassungen verweisen auf sich selbst und gegenseitig: Ein Eintrag von Chinesisch nach Deutsch braucht auch den Rückverweis.", de, zh),
      s("Eine öffentliche Probeseite soll nicht in der Suche erscheinen", "Deaktivieren Sie die Indexierung in der Robots-Meta-Oberfläche für eine separate Probemitteilung, die jedermann lesen kann, die aber nicht in Google erscheinen soll. Lassen Sie Linkverfolgung eingeschaltet und tragen Sie 80 als maximale Snippet-Länge ein. Entscheidend sind hier noindex und follow. Google bietet keinen alten Cache-Link mehr an; die im Werkzeug zusätzlich ausgegebene Archivregel ist dafür kein Steuerungsmittel. Für dieses Beispiel reicht die kurze Fassung.", robotsMinimal),
      s("Die veröffentlichte Seite liefert die entscheidenden Belege", "Auch bei 0 Hinweisen muss der echte Server die kanonische Seite mit 200 ausliefern. Prüfen Sie Weiterleitungen, noindex, Canonical und gegenseitige Sprachverweise im endgültigen Dokument, ihre Sitemap-Mitgliedschaft und den tatsächlich sichtbaren Inhalt getrennt. Google muss die Seite abrufen können, um noindex zu lesen. robots.txt ist davon zu unterscheiden; wirklich vertrauliche Inhalte brauchen einen Zugriffsschutz."),
      s("Eine saubere Liste verspricht weder Indexierung noch Auffindbarkeit", "Das Werkzeug leitet Sprachen aus /en, /de und /zh ab und gruppiert nach dem restlichen Pfad. Einsprachige Gruppen können unbeanstandet bleiben. Echte Übersetzungen haben manchmal unterschiedliche Pfade: Prüfen Sie dann die gegenseitigen hreflang-Angaben direkt, selbst wenn die Liste 0 meldet. Leere Eingaben und relative Adressen wie /blog/saturday/ werden abgelehnt. Auch korrekte Einstellungen garantieren weder Indexierung noch Ranking."),
    ],
    zh: [
      s("把发现、重复地址和语言对应分开", "虚构的社区维修咖啡馆准备发布四语周六公告。海报上印了带追踪参数的地址，编辑想知道它是否也该放进站点地图。先分别回答三个问题：抓取程序能不能找到网址？哪个网址代表这份公告？哪些语言版本真的已经翻译完成？一个标签不能代替这三项判断，也不能证明已发布。"),
      s("把三个绝对网址逐行交给列表检查器", "复制这三条地址，每行一条。它们使用示例域名 .example，不需要访问。工具接收从站点地图抽出的网址，不是用来校验 XML 文档本身。海报上的追踪参数和跳到开放时间的片段，并没有创造一份正文不同的新公告。先保留这条问题记录，方便把工具的三个信号逐一核对。", tr, en, variant),
      s("三条输入为什么产生三项检查提示", "预期得到 3 个网址、1 个主机和 3 项提示。工具规范化后认出海报条目与土耳其语原网址重复；只有土耳其语和英语的分组没有凑齐示例中的四种语言；海报那一行同时带查询参数和片段，但只会再加一项。数字不是三张坏页面，也不是服务器响应。这一工具不会向所填网址发出 HTTP 请求。"),
      s("移出海报链接，只补真实翻译", "从列表删掉海报地址。本例假设德语和中文确实已经译完，因此加下面两个地址。此时预期是 4 个网址、1 个主机、0 项提示。实际运营没有翻译时，不要造地址凑数。已有各语种页面应包含自己的引用，也应相互引用；例如中文页面指向德语，德语页面也应有返回中文的记录。", de, zh),
      s("公开的排练通知要不要进入搜索结果", "假设另一页排练通知仍向所有人公开，但不应出现在 Google 搜索中。在 robots meta 工具里关闭允许索引，保留允许跟踪链接，并在摘要最大字符数字段填 80。结果应包含 noindex 和 follow。工具还会加一个归档设置；Google 已取消旧版缓存入口，这个设置不能作为是否显示缓存的依据。该例核心指令可以写成下面的短标签。", robotsMinimal),
      s("发布后把真实页面证据另外记录", "列表零提示不能说明网址返回 200，也不能说明没有跳转、noindex 或错指的 canonical。应分别记录真实响应状态、最终 HTML 标签、站点地图条目和访客看到的独特正文。Google 需要能抓取页面才读得出 noindex；不要把 robots.txt 的抓取限制当成取消收录。若公告真正私密，请要求登录，而不是靠一项搜索指令隐藏。"),
      s("零提示不是收录保证，也不是全站完好", "工具按 /en、/de 和 /zh 等前缀识别语言，并按后续路径聚类。只有一种语言的组可能没有缺失提示；实际翻译的路径也可能完全不同。因此要另查 hreflang 是否双向对应，不应只看数字。空列表或 /blog/saturday/ 这样的相对地址会报错，应改填完整网址。设置正确也不会保证页面收录或获得某个排名。"),
    ],
  }[locale];
}

const sources = {
  accessibility: [
    { url: "https://www.w3.org/WAI/tutorials/forms/labels/", title: { tr: "W3C WAI · Form etiketi eşleştirme", en: "W3C WAI · Labelling form controls", de: "W3C WAI · Formularfelder beschriften", zh: "W3C WAI · 表单控件标签" } },
    { url: "https://www.w3.org/WAI/tutorials/forms/instructions/", title: { tr: "W3C WAI · Yardım ve hata açıklamaları", en: "W3C WAI · Form instructions", de: "W3C WAI · Hinweise zu Formularen", zh: "W3C WAI · 表单说明" } },
  ],
  discovery: [
    { url: "https://developers.google.com/search/docs/specialty/international/localized-versions", title: { tr: "Google · Gerçek dil sürümlerini eşleştirmek", en: "Google · Localised page versions", de: "Google · Lokalisierte Seitenversionen", zh: "Google · 网页的本地化版本" } },
    { url: "https://developers.google.com/search/docs/crawling-indexing/block-indexing", title: { tr: "Google · noindex ve tarama izni", en: "Google · noindex and crawl access", de: "Google · noindex und Crawl-Zugriff", zh: "Google · noindex 与抓取权限" } },
    { url: "https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag", title: { tr: "Google · Robots meta kuralları ve eski önbellek seçenekleri", en: "Google · Robots meta and legacy archive rules", de: "Google · Robots-Meta und frühere Archivregeln", zh: "Google · Robots meta 与旧版缓存规则" } },
    { url: "https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls", title: { tr: "Google · Yinelenen adreslerde canonical", en: "Google · Canonical URLs and duplication", de: "Google · Canonical und doppelte URLs", zh: "Google · 重复网址与 canonical" } },
  ],
};

function details(slug: string) {
  if (slug === accessibilitySlug) return { build: accessible, sources: sources.accessibility };
  if (slug === discoverabilitySlug) return { build: discoverable, sources: sources.discovery };
  return undefined;
}

function addCases(slug: string, locale: Locale, oldSections: ArticleSection[]): ArticleSection[] {
  const specific = details(slug);
  if (!specific) return oldSections;
  const retained = new Set([0, 1, 3, 5, 6]);
  return specific.build(locale).map((section, idx) => retained.has(idx)
    ? { ...section, paragraphs: [...section.paragraphs, oldSections[idx].paragraphs[0]] }
    : section);
}

export function withReviewedPublishingPost(post: Post): Post {
  const specific = details(post.slug);
  if (!specific) return post;
  return {
    ...post, updated: reviewedAt, readTime: { tr: "7 dk", en: "7 min" }, sources: specific.sources,
    sections: { tr: addCases(post.slug, "tr", post.sections.tr), en: addCases(post.slug, "en", post.sections.en) },
  };
}

export function withReviewedPublishingLocalized(guide: LocalizedGuide): LocalizedGuide {
  const specific = details(guide.slug);
  if (!specific) return guide;
  return {
    ...guide, updated: reviewedAt, sources: specific.sources,
    copy: {
      de: { ...guide.copy.de, readTime: "7 Min.", sections: addCases(guide.slug, "de", guide.copy.de.sections) },
      zh: { ...guide.copy.zh, readTime: "约 7 分钟", sections: addCases(guide.slug, "zh", guide.copy.zh.sections) },
    },
  };
}

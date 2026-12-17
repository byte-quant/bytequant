import type { LocalizedGuide } from "./localized-guides";
import type { ArticleSection, Post } from "./posts";
import type { Locale } from "./site";

const emailSlug = "eposta-konu-preheader-icerik-kalite-rehberi";
const tableSlug = "accessible-markdown-html-table-publishing";
const updated = "2026-12-17";
const section = (heading: string, ...paragraphs: string[]): ArticleSection => ({ heading, paragraphs });

export const emailSubjectSamples = {
  tr: {
    subject: "Atölye B salonuna taşındı",
    preheader: "Başlangıç 14.30; saat değişmedi.",
    long: "Katılımcılarımız için bugün düzenlenecek atölye hakkında önemli bilgi: buluşma yeri artık B salonu.",
  },
  en: {
    subject: "Workshop moved to Room B",
    preheader: "The start is still at 14:30.",
    long: "An important update for everyone joining our workshop today: the meeting place is now Room B.",
  },
  de: {
    subject: "Workshop jetzt in Raum B",
    preheader: "Beginn weiterhin um 14:30 Uhr.",
    long: "Eine wichtige Mitteilung für alle, die heute am Workshop teilnehmen: Wir treffen uns nun in Raum B.",
  },
  zh: {
    subject: "工作坊改在 B 室",
    preheader: "开始时间仍为 14:30。",
    long: "请报名参加今天工作坊活动的读者查看这条最新通知：原先公布的地点已经调整，请不要再去之前的教室；本次活动现在改在 B 室，开始时间没有变化。",
  },
};

const emailDescription = {
  tr: "Bir salon değişikliğini mobil konu ve önizleme çiftine dönüştürün; 42 birimlik kesmeyi ve boş veya tekrarlı önizleme uyarılarını deneyin.",
  en: "Turn a room change into a mobile subject and preheader. Test the 42-unit cut and warnings for blank or repeated preview text.",
  de: "Einen Raumwechsel in Betreff und Vorschau übersetzen und die 42-Einheiten-Kürzung sowie Hinweise auf leere oder doppelte Vorschauen prüfen.",
  zh: "用教室变更示例编写移动端邮件主题和预览文字，验证 42 个 UTF-16 单元截断以及空白、重复预览的提示。",
};
const emailSource = { url: "https://datatracker.ietf.org/doc/html/rfc5322#section-3.6.5",
  title: { tr: "RFC 5322 §3.6.5: Subject alanı", en: "RFC 5322 §3.6.5: the Subject field", de: "RFC 5322 §3.6.5: das Subject-Feld", zh: "RFC 5322 §3.6.5：Subject 字段" } };
const unitSource = { url: "https://tc39.es/ecma262/multipage/text-processing.html#sec-string.prototype.slice",
  title: { tr: "ECMAScript: String.prototype.slice", en: "ECMAScript: String.prototype.slice", de: "ECMAScript: String.prototype.slice", zh: "ECMAScript：String.prototype.slice" } };

const expansion = {
  tr: [
    section("Teknik veriyle editoryal kararı ayırın",
      "Bu olayda değişen tek bilgi salon. Tarihi ve 14.30 başlangıcını olay kaydından doğrulayıp değişmeyen saati önizlemeye koyun; bundan önceki çağrı metnini kopyalamayın. Konu, önizleme kapalıyken de işe yaramalı. Çalışmanın ilk kontrolü şudur: Sadece konu satırını okuyan biri cumartesi sabahı hangi salonun doğru olduğunu söyleyebiliyor mu?",
      "İki kişi metni ayrı ayrı okuduğunda biri yalnızca duyuru var diyorsa yeni salon hâlâ çok geride kalmıştır. B salonu yerine tüm ayrıntıları başlığa sıkıştırmayın. Bu örnekte işaret edilen yeri öğreten şey fiil ve salonun birlikte görünmesi; kişiye özel kayıt doğrulaması başka bir işlem."),
    section("42 ve 65 kesimlerini somut bir ayrımla sınayın",
      "Yeni bir deneme konusu için 41 adet küçük a yazın ve sonuna 📷 koyun, önizlemeye kısa saat metnini bırakın. Mobil yaklaşık satır 42. UTF-16 biriminde simgenin ilk parçasından sonra kesilir; masaüstü yaklaşık satırda tüm simge kalır. Bu rastgele metin yalnız sınamadır. Noktalama, yazı tipi ve uygulama sığmayı etkileyebildiğinden emojiyi gerçek duyuruda gerekli bilginin taşıyıcısı yapmayın.",
      "0 uyarı, kişinin değişikliği doğru anladığı anlamına gelmez. Önizlemeye B salonuna geçtik yazdığınızda araç farklı sözcüklerle başlayan aynı salon bilgisini tekrar olarak işaretlemeyebilir. Bu yüzden kısa çifti biri konuya, diğeri önizlemeye bakacak şekilde okuyup hangi yeni bilginin eklendiğini söyleyin."),
    section("Gönderim değil, son okuma kanıtını kaydedin",
      "Duyuruyu prova ederken küçük ekranda iki satırı okuyun, önizlemenin kapalı olduğu durumda konuyu tek başına sınayın ve gövdenin ilk cümlesinden yer ve saat değerlerini tekrar çıkarın. Yanlış bir salon kaldıysa önce asıl duyuruyu düzeltin, sonra konu ve önizlemeyi yeniden oluşturun. İlk cümleye yer ve saat bilgisi koymak, önizleme gövdeden seçildiğinde de okura bağlam sağlayabilir.",
      "Kontrol kaydına denenmiş kısa çifti, uzun olumsuz örneği ve boşa alınan önizleme denemesini ayrı yazın. Gerçek alıcı listesi, açılma ölçümü, teslim onayı veya kişisel veri gerekmez. İstemcide doğru görünen tek prova bile diğer tüm uygulamaların aynı gösterimi yaptığı anlamına gelmez."),
  ],
  en: [
    section("Check the event details before editing the subject",
      "The room is the one changed fact. Check the date and the unchanged 14:30 start against the event record before deciding what goes into the preview. Do not copy the old reminder. The subject has to work when the preview is hidden: ask someone who sees only that line which room they should go to, without explaining the notice first.",
      "If both people can say there is an announcement but cannot name the new room, the information is still buried. A useful subject gives the action and the room, not the entire logistics note. A participant's personal booking confirmation is a separate transaction, and does not belong in this fictional title."),
    section("Test the difference between the 42- and 65-unit cuts",
      "As a deliberately artificial second subject, type 41 lowercase a characters followed by 📷; leave the short time message in the preview. The 42-unit mobile approximation stops after the first half of the emoji, while the 65-unit desktop approximation keeps it intact. This is a character-boundary test, not copy to send. Fonts, surrounding punctuation and inbox layout differ, so do not make an emoji carry essential information.",
      "Zero flags also cannot say whether a person understood what changed. Try the preheader “We are meeting in Room B”. It repeats the subject's meaning despite a different opening, and may escape this mechanical comparison. Ask a reviewer what new fact the preview adds instead of treating a count as a verdict on the message."),
    section("Keep evidence of the last read-through, not a delivery claim",
      "Read both lines on a small screen, then repeat with previews hidden. In the body, identify the address and time again without referring to the editor. If the old room survives in the message, correct the event notice first and derive a new subject and preheader from it. An opening sentence containing room and time can help when a client takes fallback preview text from the body.",
      "Record the short pair, the deliberately long alternative and the blank-preview outcome separately. A list of real recipients or an open-tracking pixel is unnecessary for this exercise. One good preview in one mail client remains evidence for that client, not a delivery confirmation or a promise about how every other inbox displays the message."),
  ],
  de: [
    section("Vor dem Schreiben die Veranstaltungsdaten klären",
      "In diesem Fall ändert sich nur der Raum. Vergleichen Sie das Datum und den unveränderten Beginn um 14:30 Uhr mit der Veranstaltungsmeldung, bevor Sie die Vorschau schreiben. Übernehmen Sie nicht einfach die alte Erinnerung. Der Betreff muss auch ohne sichtbare Vorschau funktionieren: Wer nur diese Zeile liest, sollte den neuen Raum nennen können.",
      "Verstehen zwei Personen lediglich, dass es eine Mitteilung gibt, ist der entscheidende Ort noch zu weit hinten. Der Betreff braucht eine klare Handlung und den Raum, nicht alle organisatorischen Hinweise. Eine persönliche Buchungsbestätigung gehört nicht in diese fiktive gemeinsame Mitteilung."),
    section("Die Grenze von 42 und 65 Einheiten sichtbar testen",
      "Für einen künstlichen zweiten Betreff geben Sie 41 kleine a-Zeichen und direkt danach 📷 ein. Die kurze Zeitangabe bleibt im Vorschaufeld. Die Mobilvorschau endet nach der ersten Hälfte des Emojis, die Desktopvorschau mit 65 Einheiten behält es vollständig. Das ist ein technischer Grenztest, kein Versandtext. Schrift und Ansicht variieren; ein Symbol sollte in der echten Nachricht keine wesentliche Information tragen.",
      "Auch 0 Hinweise erklären nicht, ob jemand die Änderung verstanden hat. Mit der Vorschau „Das Treffen findet in Raum B statt“ wiederholt man die Nachricht des Betreffs, aber der Anfang lautet anders. Fragen Sie eine Testperson, welche neue Information die Vorschau liefert, statt den Hinweiszähler als Qualitätsurteil zu lesen."),
    section("Die letzte Leseprobe dokumentieren, nicht den Versand behaupten",
      "Lesen Sie beide Zeilen auf einem kleinen Bildschirm und prüfen Sie anschließend den Betreff allein. Suchen Sie im ersten Satz der Nachricht erneut Raum und Beginn. Steht dort noch der frühere Ort, ändern Sie zuerst die Veranstaltungsmitteilung und leiten den Betreff erneut davon ab. Eine klare erste Zeile hilft auch, wenn das Mailprogramm den Ersatz für die Vorschau aus dem Inhalt entnimmt.",
      "Notieren Sie das kurze Paar, die absichtlich lange Fassung und die Probe mit leerer Vorschau getrennt. Eine echte Empfängerliste oder Öffnungsmessung ist unnötig. Ein korrekt dargestellter Test in einem Mailprogramm belegt nur dessen Darstellung, nicht Zustellung oder einheitliches Verhalten anderer Programme."),
  ],
  zh: [
    section("先核对活动事实，再决定把什么放在主题里",
      "本例唯一变化是教室。写预览之前，对照活动通知确认原来的日期和 14:30 开始时间仍然有效，不要直接复制上一封提醒。主题在没有预览时也要说清楚。请没看过正文的人只读主题，告诉你现在要去哪间教室；不要先把答案解释给对方。",
      "如果对方只知道有一条新通知，却说不出教室，说明关键信息仍埋得太深。把动作和新教室放在一起，不等于把所有安排塞到一行。个人报名确认是另一件事，不要把虚构练习变成真实名单。"),
    section("用一个字符边界实验区分 42 和 65",
      "另写一条仅用于测试的主题：先输入 41 个小写 a，紧接着输入 📷，预览框保留原来的简短时间。42 单元的近似移动端结果会在这个表情的前半部分之后截断，65 单元的近似桌面端结果则能保留完整表情。这不是发送文案。实际字号和客户端布局有差异，不能让表情独自承载关键信息。",
      "提示为 0 也不能说明有人读懂了信息。把预览换成“我们会在 B 室见面”，意思依然重复，但开头已不同，机械比较可能不会提醒。让试读者回答预览增加了哪项新信息，比单看提示数更可靠。"),
    section("留最后一轮阅读记录，不把试读写成送达证明",
      "用小屏读主题和预览，再切换成不显示预览的样子单独读主题；在正文首句重新找出地点和时间。如果用了旧教室，先改活动原文，再从正确的正文写主题和预览。某些客户端会在预览缺失时取正文，清晰的首句有助于在这种情况下保留必要上下文。",
      "分别记下短版、故意写长的反例和空白预览的结果。不需要真实收件人列表，也不需要追踪像素。在某个客户端试读成功，只能说明那一次的展示，不证明邮件已经送达，也不代表其他客户端的呈现相同。"),
  ],
} satisfies Record<Locale, ArticleSection[]>;


function emailSections(locale: Locale): ArticleSection[] {
  const f = emailSubjectSamples[locale];
  const core = ({
    tr: [
      section("Okurun bilmesi gereken değişikliği başa yazın",
        "Kurgusal atölyenin salonu değişiyor, saati değil. Konu: “" + f.subject + "”. Önizleme metni: “" + f.preheader + "”. Telefonun yalnızca konuyu gösterdiği durumda bile okuyucu yeni salonu öğrenir.",
        "Önizleme, konuyu yeniden söylemek yerine değişmeyen saati anlatır. Odanın değişmesi örneğinde okurun adı, telefon numarası veya kayıt kodu başlığa gerekmez; örneği böyle sade tutun."),
      section("İki alanı aynı ölçekte karşılaştırın",
        "E-posta Konu ve Önizleme Denetleyici’ye bu iki metni kendi alanlarına ayrı ayrı girin. Beklenen: yaklaşık mobil satırda konu bütünüyle görünür ve bu çift için yerleşik sinyal sayısı 0 olur. Bu, gerçek istemci görüntüsü değildir.",
        "Şimdi konuyu şununla değiştirin: “" + f.long + "”. Uzunluk uyarısını ve mobil satırın nereye kadar göründüğünü inceleyin. Yeni salon, yaklaşık 42 UTF-16 birimlik kesitten sonra kalır. 42 burada aracın kesiti; her telefona uyan karakter sınırı değil."),
      section("İki gerçek uyarıyı ayrı üretin",
        "Kısa konuya dönün. Önizlemeyi boş bırakıp çalıştırın: boş önizleme uyarısı beklenir. İstemci bazen gövdeden metin çekebilir; hangi metnin görüneceğini bu araç belirleyemez.",
        "Sonra önizleme alanına kısa konuyu aynen yapıştırın: aynı açılış uyarısı beklenir. Araç ilk dört boşluk-ayrımlı parçayı karşılaştırır; farklı sözcüklerle yapılan anlamsal tekrarı insan gözüyle bulun. Konu alanı boşsa işlem zaten reddedilir."),
      section("Göndermeden önce konuyla gövdeyi uzlaştırın",
        "Kurgusal prova için gövdenin başında “B salonu, 14.30” bilgisi yer alsın. Bağlantı kullanılacaksa okuyucuya aynı salon ve saat bilgisini veren duyuru sayfasını seçin. Mobil çıktının hoş görünmesi yanlış bilgiye mazeret değil.",
        "Aracın kırpması görünür harf kümelerini her zaman korumaz; emoji veya birleşik işareti kesim sınırına koymayın ve gerçek istemcide kontrol edin. Yerel çıktı teslim edilebilirlik veya açılma oranı tahmini değildir."),
    ],
    en: [
      section("Put the change first, and use the preview for context",
        "In this invented workshop notice, the room changes but the start time does not. Subject: “" + f.subject + "”. Preheader: “" + f.preheader + "”. A reader who sees only the subject still learns the new room.",
        "Let the preheader answer the next question instead of repeating the new room. There is no reason to put a participant’s name, email address, or registration number in this subject."),
      section("Compare both drafts using the same preview",
        "Paste the two lines into the corresponding fields in Email Subject and Preheader Checker. The short subject should fit its approximate mobile row, with 0 built-in flags. This is not a preview from a particular mail application.",
        "Replace the subject with: “" + f.long + "”. Find the length warning and read the approximate mobile row. Room B falls after the tool’s 42 UTF-16 unit cut. That cut is a property of this tool, not a universal inbox limit."),
      section("Reproduce a blank preview and a repeated opening",
        "Return to the short subject, leave the preheader blank, and run the check. Expect the empty-preheader warning. A mail client may display a piece of the message body; this tool does not decide which piece.",
        "Now copy the short subject into the preheader field. Expect a repeated-opening warning. The checker compares the first four whitespace-separated fragments, so a paraphrase can still repeat information without raising a flag. A blank subject is rejected."),
      section("Verify that the body backs up the promise",
        "In the rehearsal message, put “Room B, 14:30” near the start of the body. If you link to a notice, check that its heading and details describe the same room and time. A good-looking preview cannot make an inaccurate message useful.",
        "The cut works on UTF-16 units, so it can split an emoji or a combined character. Keep essential words away from the boundary and check your real mail client. These local signals do not predict delivery or open rates."),
    ],
    de: [
      section("Die Raumänderung gehört in den Betreff",
        "Im fiktiven Workshop ändert sich der Raum, nicht der Beginn. Betreff: „" + f.subject + "“. Vorschautext: „" + f.preheader + "“. Wer nur den Betreff sieht, kennt den neuen Raum trotzdem.",
        "Die Vorschau beantwortet die Frage nach der Uhrzeit, statt den Raum zu wiederholen. Namen oder Anmeldenummern der Teilnehmenden gehören nicht in diesen Betreff."),
      section("Beide Fassungen mit derselben Vorschau vergleichen",
        "Die Texte in die entsprechenden Felder der Betreff- und Vorschauprüfung einfügen. Die kurze Fassung sollte in der ungefähren Mobilzeile vollständig stehen und 0 integrierte Hinweise auslösen. Das ist keine Ansicht eines konkreten Mailprogramms.",
        "Jetzt diesen Betreff einsetzen: „" + f.long + "“. Längenhinweis und ungefähre Mobilzeile prüfen. Raum B steht hinter dem Ausschnitt von 42 UTF-16-Einheiten. Das ist eine Grenze dieses Werkzeugs, nicht jedes Posteingangs."),
      section("Eine leere Vorschau und einen doppelten Einstieg erzeugen",
        "Zum kurzen Betreff zurückkehren, den Vorschautext leeren und prüfen. Erwartet wird ein Hinweis zur leeren Vorschau. Das Mailprogramm kann einen Teil des Nachrichtentextes zeigen; das Werkzeug bestimmt nicht, welcher Teil erscheint.",
        "Danach den Betreff unverändert auch in das Vorschaufeld schreiben. Erwartet wird ein Hinweis auf denselben Anfang. Das Werkzeug vergleicht die ersten vier durch Leerraum getrennten Teile; sinngleiche Wiederholung muss man selbst prüfen. Ein leerer Betreff wird abgelehnt."),
      section("Abgleichen, was die Nachricht tatsächlich sagt",
        "In der Probenachricht sollte „Raum B, 14:30 Uhr“ gleich zu Beginn stehen. Führt ein Link zur Mitteilung, müssen auch dort Raum und Zeit übereinstimmen. Eine schöne Vorschau ersetzt keine richtige Information.",
        "Beim Kürzen nach UTF-16-Einheiten können Emojis oder zusammengesetzte Zeichen getrennt werden. Wichtige Wörter nicht an diese Grenze setzen und im echten Mailprogramm prüfen. Die Signale sagen nichts über Zustellung oder Öffnungsrate aus."),
    ],
    zh: [
      section("在主题里先说改了什么",
        "虚构的工作坊只换教室，不改时间。主题：“" + f.subject + "”。预览文字：“" + f.preheader + "”。即使手机只显示主题，读者也能知道去哪里。",
        "预览回答“几点开始”，不要把新教室说第二遍。报名者的姓名、邮箱和报名号都不是这个主题需要的内容。"),
      section("用同一预览比较两种写法",
        "把两行分别放进邮件主题与预览检查器对应的输入框。短主题在近似移动端一栏应完整显示，内置提示数应为 0；这不等于某个邮件客户端的实际画面。",
        "把主题换成：“" + f.long + "”。查看长度提醒和移动端近似一栏。B 室落在工具的 42 个 UTF-16 单元截断之后；42 是这项预览的参数，不是所有收件箱的限制。"),
      section("复现两种提示：预览留空和开头重复",
        "换回短主题，把预览留空后运行。应提示预览为空。邮件客户端有时会取一段正文展示，这个工具无法决定客户端会选哪一段。",
        "再把短主题原样粘进预览框，应提示开头重复。工具只比较按空白切分的前四段，不能识别换了一种说法的重复，尤其要人工读中文。若主题也留空，工具会拒绝。"),
      section("正文要兑现主题里的信息",
        "在演练邮件正文开头明确写“B 室、14:30”。若附有公告链接，核对目标同样写明教室和时间。预览完整也不能弥补正文写错地点。",
        "按 UTF-16 单元截断可能切开表情或组合字符。重要词不要卡在边界，到实际邮件客户端再看一遍。这个本地检查不能预测送达情况或打开率。"),
    ],
  })[locale];
  const [task, preview, warning, verify] = core;
  const [intent, boundaries, evidence] = expansion[locale];
  return [task, intent, preview, warning, boundaries, verify, evidence];
}

const tableSource = { url: "https://www.w3.org/WAI/tutorials/tables/two-headers/",
  title: { tr: "W3C WAI: satır ve sütun başlıklı tablolar", en: "W3C WAI: tables with row and column headers", de: "W3C WAI: Tabellen mit Zeilen- und Spaltenüberschriften", zh: "W3C WAI：有行标题和列标题的表格" } };
const labels = {
  tr: { link: "Okuma odası saatleri", title: "Okuma odasının açık saatleri", room: "Oda", time: "Saat" },
  en: { link: "Reading room hours", title: "Reading room opening hours", room: "Room", time: "Time" },
  de: { link: "Öffnungszeiten des Lesesaals", title: "Öffnungszeiten des Lesesaals", room: "Raum", time: "Zeit" },
  zh: { link: "阅览室开放时间", title: "阅览室开放时间", room: "房间", time: "时间" },
};
export function tablePublishingSamples(locale: Locale) {
  const f = labels[locale];
  const brokenTable = "<table><tr><th>" + f.room + "</th><th>" + f.time + "</th></tr><tr><td>A</td><td>14:30</td></tr></table>";
  const goodTable = "<table><caption>" + f.title + '</caption><tr><th scope="col">' + f.room + '</th><th scope="col">' + f.time + "</th></tr><tr><td>A</td><td>14:30</td></tr></table>";
  return { bareLink: "[" + f.link + "][hours]", linkDefinition: "[hours]: ./hours/", brokenTable, goodTable };
}
function tableSection(locale: Locale): ArticleSection {
  const f = tablePublishingSamples(locale);
  const examples = ({
    tr: [
      section("Tanımsız bağlantıyı aynı duyuruda onarın",
        "Markdown Bağlantı Bütünlüğü aracına şunu girin: " + f.bareLink + ". Bir bağlantı ve tanımsız hours referansı bekleyin. Altına yeni satırda " + f.linkDefinition + " ekleyince yerel sözdizimi bulgusu 0 olmalı.",
        "Daha sonra kendi yayının önizlemesinde bağlantının anlaşılır ve doğru hedefli olduğunu klavyeyle kontrol edin. Araç ./hours/ için ağ isteği yapmadığından 0 yerel bulgu, sayfanın açıldığının kanıtı değil."),
      section("Caption ve sütun ilişkisini ayrı ayrı ekleyin",
        "HTML Tablo Erişilebilirlik aracına kurgusal açık saat tablosunu yapıştırın: " + f.brokenTable + ". Beklenen: tek tablo ve iki bulgu, eksik caption ile scope veya id belirtmeyen sütun başlıkları.",
        "Ardından şu sürümü deneyin: " + f.goodTable + ". Bu basit tabloda statik bulgu 0 olmalı. Daha sonra 14:30 hücresinin Saat başlığıyla okunduğunu gerçek yardımcı teknolojiyle kontrol edin; yalnız kalın yazı veya yeşil sonuç yeterli değil."),
    ],
    en: [
      section("Repair the missing reference in the same notice",
        "In Markdown Link Integrity Checker, enter " + f.bareLink + ". Expect one link and an undefined hours reference. Add " + f.linkDefinition + " on a new line and expect 0 local syntax findings.",
        "Then use the keyboard in your publishing preview to check that the link makes sense and goes to the intended page. The checker never requests ./hours/, so 0 local findings do not establish that the page loads."),
      section("Add the caption and column relationships separately",
        "Paste the invented opening-hours table into HTML Table Accessibility Checker: " + f.brokenTable + ". Expect one table and two findings: a missing caption, and column headers without scope or id.",
        "Now try " + f.goodTable + ". Expect 0 static findings on this simple table. Use assistive technology to check that 14:30 is announced with the Time heading. Neither a green result nor visual boldness proves that relationship in your published page."),
    ],
    de: [
      section("Den fehlenden Verweis in derselben Mitteilung reparieren",
        "In der Markdown-Linkprüfung " + f.bareLink + " eingeben. Erwartet werden ein Link und ein nicht definierter Verweis hours. In einer neuen Zeile " + f.linkDefinition + " ergänzen. Die lokale Syntaxprüfung sollte 0 Befunde melden.",
        "Danach in der Veröffentlichungsvorschau per Tastatur prüfen, ob der Link verständlich ist und zum richtigen Ziel führt. Das Werkzeug ruft ./hours/ nicht auf. 0 lokale Befunde bedeuten nicht, dass die Zielseite erreichbar ist."),
      section("Beschriftung und Spaltenzuordnung ergänzen",
        "Diese fiktive Öffnungszeiten-Tabelle in die HTML-Tabellenprüfung einfügen: " + f.brokenTable + ". Erwartet werden eine Tabelle und zwei Befunde: keine caption und Spaltenüberschriften ohne scope oder id.",
        "Anschließend " + f.goodTable + " prüfen. Die einfache Tabelle sollte 0 statische Befunde haben. Mit Hilfstechnologie prüfen, ob 14:30 mit der Überschrift Zeit vorgelesen wird. Ein grünes Ergebnis oder Fettdruck allein beweist das nicht."),
    ],
    zh: [
      section("在同一则公告里修复未定义的链接引用",
        "把 " + f.bareLink + " 输入 Markdown 链接完整性检查器，预期为 1 个链接，另有 hours 引用未定义的提示。另起一行补上 " + f.linkDefinition + " 后，本地语法问题应为 0。",
        "接着在发布预览里用键盘确认链接名称是否清楚，并到达预期页面。工具不会请求 ./hours/；本地问题为 0 不能证明目标可以打开。"),
      section("分别补上表格标题与列标题关系",
        "把这个虚构的开放时间表粘到 HTML 表格无障碍检查器：" + f.brokenTable + "。预期显示 1 张表和 2 项问题：缺少 caption，以及列标题未声明 scope 或 id。",
        "再试 " + f.goodTable + "。这个简单表的静态问题应为 0。用实际辅助技术检查读到 14:30 时是否也读出列标题“时间”；不能只凭加粗效果或绿色结果下结论。"),
    ],
  })[locale];
  const [references, headers] = examples;
  const combinedHeading = {
    tr: "Uygulama: bağlantıyı, tablo adını ve sütun ilişkilerini doğrulayın",
    en: "Worked review: check the link, table name and column relationships",
    de: "Praxisprüfung: Link, Tabellenname und Spaltenzuordnung",
    zh: "练习：检查链接、表格标题与列关系",
  };
  return section(combinedHeading[locale], ...references.paragraphs, ...headers.paragraphs);
}

export function withBodyCasePost(post: Post): Post {
  if (post.slug === emailSlug) return {
    ...post, updated, readTime: { tr: "7 dk", en: "7 min" },
    description: { tr: emailDescription.tr, en: emailDescription.en },
    sources: [emailSource, unitSource].map((s) => ({ url: s.url, title: { tr: s.title.tr, en: s.title.en } })),
    sections: { tr: emailSections("tr"), en: emailSections("en") },
  };
  if (post.slug !== tableSlug) return post;
  return {
    ...post, updated,
    sources: [...(post.sources ?? []), { url: tableSource.url, title: { tr: tableSource.title.tr, en: tableSource.title.en } }],
    sections: { tr: [...post.sections.tr.slice(0, -1), tableSection("tr")], en: [...post.sections.en.slice(0, -1), tableSection("en")] },
  };
}

export function withBodyCaseLocalized(guide: LocalizedGuide): LocalizedGuide {
  if (guide.slug === emailSlug) return {
    ...guide, updated,
    sources: [emailSource, unitSource].map((s) => ({ url: s.url, title: { de: s.title.de, zh: s.title.zh } })),
    copy: {
      de: { ...guide.copy.de, description: emailDescription.de, readTime: "7 Min.", sections: emailSections("de") },
      zh: { ...guide.copy.zh, description: emailDescription.zh, readTime: "约 7 分钟", sections: emailSections("zh") },
    },
  };
  if (guide.slug !== tableSlug) return guide;
  return {
    ...guide, updated,
    sources: [...(guide.sources ?? []), { url: tableSource.url, title: { de: tableSource.title.de, zh: tableSource.title.zh } }],
    copy: {
      de: { ...guide.copy.de, sections: [...guide.copy.de.sections.slice(0, -1), tableSection("de")] },
      zh: { ...guide.copy.zh, sections: [...guide.copy.zh.sections.slice(0, -1), tableSection("zh")] },
    },
  };
}

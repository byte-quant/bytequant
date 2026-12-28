import diagnosticNotes from "./tool-diagnostics.json" with {type:"json"};
import { practiceQuestions } from "./practice-questions";
import type { Locale } from "./site";
import { problems } from "./reasoning-problems";

type Pair = [string,string];
const diagnoses:Record<string,Partial<Record<Locale,string[]>>> = diagnosticNotes;
const questions:Record<string,Record<Locale,Pair>>={
  "prompt-kalite-denetimi": {
    "tr": [
      "İki iyi talimat neden birlikte çalışmayabilir?",
      "Bir cümlede en çok on kelime isterken beş ürünün adını ve fiyatını da zorunlu tut. Ürün adları ikişer kelimeyse fiyatlara yer kalmaz. Koşulları tek tek puanlamak yerine önce en kısa geçerli yanıtı yazmayı dene."
    ],
    "en": [
      "Can two clear instructions still conflict?",
      "Ask for five two-word product names and their prices in at most ten words. The names alone exhaust the allowance. Draft the shortest acceptable answer before treating either instruction as feasible."
    ],
    "de": [
      "Können zwei klare Anweisungen einander widersprechen?",
      "Fünf Produktnamen aus je zwei Wörtern und ihre Preise passen kaum in eine Antwort mit höchstens zehn Wörtern. Schreibe zuerst die kürzeste erlaubte Antwort auf und prüfe dann die Grenze."
    ],
    "zh": [
      "两条清楚的要求也会矛盾吗？",
      "假设要求用十个字列出五个两字商品名和价格。商品名已经用完全部字数，没有空间写价格。先写出最短的合格答案，再判断限制是否可行。"
    ]
  },
  "token-sayaci": {
    "tr": [
      "Metni ikiye bölünce tahmin neden değişiyor?",
      "Bir parçanın sonundaki boşluk sonraki kelimeyle birlikte kodlanabilir. Aynı paragrafı bir kez bütün olarak, sonra kelimenin ortasından bölerek dene. Model için sınır belirlerken son gönderilecek birleşik metnin sayımını kullan."
    ],
    "en": [
      "Why do two fragments add up differently?",
      "A space at the end of one fragment can belong to the next word during tokenization. Try splitting the same paragraph inside a word. For a final estimate, count the assembled message as it will be sent."
    ],
    "de": [
      "Warum ergibt die Summe zweier Teile einen anderen Wert?",
      "Ein Leerzeichen am Ende kann mit dem nächsten Wort codiert werden. Teile den Absatz probeweise mitten im Wort. Schätze den endgültigen Bedarf anschließend anhand der zusammengefügten Nachricht."
    ],
    "zh": [
      "为什么分段估算后相加的结果不同？",
      "段尾空格可能和下一个词一起编码。试着在一个词的中间拆分段落，再与整段的估算结果比较。预算时请使用最终要发送的完整消息。"
    ]
  },
  "okunabilirlik-analizi": {
    "tr": [
      "Daha kısa bir cümle her zaman daha mı anlaşılır?",
      "“O bunu ona iletti” kısa ama kimseye görev vermiyor. “Deniz raporu Ece’ye gönderdi” cümlesinde üç belirsizlik çözülüyor. Metni kısalttıktan sonra işlemi kimin yapacağını ve kimin teslim alacağını yeniden sor."
    ],
    "en": [
      "Can a shorter sentence be harder to follow?",
      "“They sent it” hides the sender and the item. “Alex sent the invoice to Sam” supplies the missing roles. After shortening a passage, ask a reader who did what and who received it."
    ],
    "de": [
      "Wird jeder Satz durch Kürzen verständlicher?",
      "„Sie schickt es ihm“ ist kurz, lässt aber alle Rollen offen. „Mia schickt Tom den Bericht“ benennt sie. Frage nach der Kürzung, wer was an wen geschickt hat."
    ],
    "zh": [
      "句子短就一定好懂吗？",
      "“他交给了她”很短，却没有说明交了什么。“小明把报告交给小林”明确了双方和物品。删减之后，让读者复述谁把什么交给了谁。"
    ]
  },
  "metin-benzerlik-analizi": {
    "tr": [
      "Aynı kelimeler nasıl ters anlam verir?",
      "“Ali Ayşe’yi aradı” ile “Ayşe Ali’yi aradı” örneklerinde haber verilen kişi değişir. Özellikle görev devri metinlerinde benzerlik yüzdesinin yanına arayanı ve arananı ayrı ayrı yaz."
    ],
    "en": [
      "How can two nearly identical messages reverse a task?",
      "Compare “Alex calls Sam” with “Sam calls Alex”. Both contain exactly the same words. In a handover note, identify the caller and recipient separately before accepting the new wording."
    ],
    "de": [
      "Wie können dieselben Wörter einen Auftrag umkehren?",
      "„Mia ruft Tom an“ und „Tom ruft Mia an“ bestehen aus denselben Wörtern. Schreibe bei einer Übergabe getrennt auf, wer anrufen und wer den Anruf erhalten soll."
    ],
    "zh": [
      "相同的词为什么会改变任务？",
      "“小林通知小王”和“小王通知小林”使用相同的词，却调换了责任人。交接任务时请分别注明谁负责通知、谁接收消息。"
    ]
  },
  "kvkk-veri-maskeleyici": {
    "tr": [
      "Bir kişiyi adı olmadan da tanıyabilir miyim?",
      "Küçük bir şubedeki tek gece vardiyası sorumlusunun görev adı, tarih ve konum bir arada yeterli olabilir. Metni paylaşmadan önce bu üç ayrıntıdan hangilerinin soruyu yanıtlamak için gerçekten gerektiğini belirle."
    ],
    "en": [
      "Can readers recognise someone without a name?",
      "A small branch may have only one night supervisor. A date, job title and location together could identify that person. Keep only those details needed to explain the issue."
    ],
    "de": [
      "Kann man jemanden auch ohne Namen erkennen?",
      "Eine kleine Filiale hat womöglich nur eine Person, die nachts die Schicht leitet. Prüfe vor der Weitergabe, welche Angaben zu Datum, Standort und Aufgabe wirklich nötig sind."
    ],
    "zh": [
      "删掉名字后还能认出一个人吗？",
      "一家小分店可能只有一名夜班主管。日期、职位和地点放在一起仍可能指向具体的人。分享前逐项判断哪些信息确实有助于解释问题。"
    ]
  },
  "renk-donusturucu": {
    "tr": [
      "Şeffaf kırmızı neden beyaz zeminde pembe görünüyor?",
      "Yarı saydam kırmızının arkasındaki beyaz da son renge katkı verir. Aynı örneği siyah zemine taşıdığında daha koyu kırmızı görürsün. Ekrandan renk alırken arka planı da kaydet."
    ],
    "en": [
      "Why does translucent red look pink on white?",
      "White contributes to the displayed colour through a partially transparent red layer. Move that layer onto black and it looks dark red. Record the background when sampling a rendered pixel."
    ],
    "de": [
      "Warum wirkt transparentes Rot auf Weiß rosa?",
      "Bei einem halbtransparenten Rot trägt der weiße Hintergrund zur sichtbaren Farbe bei. Auf Schwarz erscheint dieselbe Fläche dunkelrot. Notiere beim Ablesen eines Bildpunkts auch den Hintergrund."
    ],
    "zh": [
      "半透明红色放在白底上为什么像粉色？",
      "白色背景也会参与最终显示。把同一块半透明红色移到黑底上，看到的就会是暗红色。取样时请同时记录背景色。"
    ]
  },
  "html-dil-baslik-yapisi-denetleyici": {
    "tr": [
      "İki dil içeren bir sayfada hangi dil öne çıkmalı?",
      "Türkçe bir müze tanıtımına Almanca bir mektup eklediğinde belgenin ana dili Türkçe kalır. Almanca alıntıyı kendi dil etiketiyle işaretle. Ekran okuyucuyla mektuba girişte ve çıkışta telaffuzu dinle."
    ],
    "en": [
      "Which language should a bilingual page declare?",
      "An English museum article can contain a German letter. Keep English on the document and mark the quotation as German. Listen for the pronunciation switch both when entering and leaving the letter."
    ],
    "de": [
      "Welche Sprache gilt bei einem fremdsprachigen Brief im Artikel?",
      "Bei einem deutschen Museumsartikel bleibt Deutsch die Seitensprache. Kennzeichne den englischen Brief gesondert und höre mit dem Screenreader, ob die Aussprache danach wieder ins Deutsche wechselt."
    ],
    "zh": [
      "文章中引用外语信件时怎样标注语言？",
      "中文博物馆介绍中引用英文信件时，页面主语言仍是中文。给引文单独标注英文，再用读屏软件检查进入和离开引文时的发音变化。"
    ]
  },
  "guclu-parola-uretici": {
    "tr": [
      "Benzer karakterleri ne zaman dışarıda bırakmalıyım?",
      "Geçici bir kodu basılı kâğıttan okuyacaksan büyük O ile sıfırı ayırt etmek zor olabilir. Karakter kümesini küçültmek seçenek sayısını azaltır. İzin verilen uzunluk uygunsa daha uzun bir kod seç."
    ],
    "en": [
      "When is it useful to exclude lookalike characters?",
      "A capital O and a zero are easy to confuse when transcribing a printed code. Excluding them reduces the available alphabet. Choose a longer code where the destination permits it."
    ],
    "de": [
      "Wann sollte ich ähnliche Zeichen ausschließen?",
      "Beim Abtippen eines Ausdrucks lassen sich ein großes O und eine Null leicht verwechseln. Der Ausschluss verkleinert den Zeichenvorrat. Wähle bei ausreichender zulässiger Länge mehr Stellen."
    ],
    "zh": [
      "什么时候适合排除相似字符？",
      "照着纸面抄写时，大写字母 O 和数字 0 容易混淆。排除这些字符会减少可选字符数。如果目标系统允许，可以增加长度。"
    ]
  },
  "retry-after-geri-cekilme-planlayici": {
    "tr": [
      "Bekleme bittiğinde tüm işler aynı anda mı başlamalı?",
      "Yüz cihaz aynı saniyede 60 saniye bekleme talimatı alırsa, bir dakika sonra aynı yoğunluk yeniden oluşabilir. Önce belirtilen sürenin tamamını bekle. Sonrasında cihaz başına küçük, rastgele bir gecikme ekleyerek istekleri farklı anlara yay. Bu sırada toplam işlem süresi aşılıyorsa otomatik tekrarı durdurup bekleyen işi kullanıcıya göster."
    ],
    "en": [
      "Should every client resume as soon as the wait expires?",
      "If a hundred devices receive the same 60-second delay, a simultaneous retry can recreate the original spike. Respect the entire delay first, then spread requests with a small random extra wait. If that would exceed the overall deadline, return a pending state instead of retrying early."
    ],
    "de": [
      "Müssen alle Geräte nach der Wartezeit gleichzeitig starten?",
      "Bekommen hundert Geräte in derselben Sekunde die Anweisung, eine Minute zu warten, entsteht beim gemeinsamen Neustart womöglich dieselbe Lastspitze. Warte zuerst die vollständige Frist ab. Verteile die nächsten Versuche anschließend mit einem kleinen zufälligen Zuschlag. Passt das nicht mehr in die verfügbare Zeit, zeige den Auftrag als ausstehend an."
    ],
    "zh": [
      "等待结束后所有设备都应该同时重试吗？",
      "如果一百台设备同时收到等待六十秒的指示，一分钟后可能再次形成高峰。先等满指定时间，再分别增加一小段随机延迟。若这样会超过任务的最终期限，请显示待处理状态，避免提前重试。"
    ]
  },
  "webhook-teslim-gunlugu-analizoru": {
    "tr": [
      "İki teslim kaydı iki sipariş anlamına gelir mi?",
      "Ödeme bildirimi ilk gelişinde işlenmiş ama yanıt gönderilmeden bağlantı kopmuş olabilir. İki satırda olay kimliğini ve sipariş numarasını karşılaştır. Aynı olay iki kez gelmişse stok hareketlerini ayrı say. Teslim günlüğünde iki satır varken stokta tek eksilme olması beklenen davranış olabilir."
    ],
    "en": [
      "Do two delivery attempts mean two orders?",
      "A payment notification may have been processed before the connection dropped on the way back. Compare event IDs and order references across both rows. Then count inventory changes separately. Two attempts with one stock reduction may be exactly the intended outcome."
    ],
    "de": [
      "Bedeuten zwei Zustellungen auch zwei Bestellungen?",
      "Die Zahlung kann bereits verbucht sein, wenn die Verbindung beim Senden der Bestätigung abbricht. Vergleiche die Ereigniskennung und die Bestellnummer beider Zeilen. Zähle danach die Lagerbewegungen getrennt. Bei zwei Zustellversuchen für dasselbe Ereignis ist eine einzige Abbuchung vom Bestand oft das gewünschte Ergebnis."
    ],
    "zh": [
      "两条投递记录代表两个订单吗？",
      "付款通知可能已经处理成功，只是返回确认时连接中断。请对照两行中的事件编号和订单编号，再单独核对库存记录。同一事件投递两次，库存只扣一次，可能正是预期结果。"
    ]
  },
  "sitemap-url-kume-analizoru": {
    "tr": [
      "İki farklı filtre bağlantısını tek adrese indirebilir miyim?",
      "Renk seçimi ve kampanya etiketi adres çubuğunda aynı biçimde görünür. Renk parametresini kaldırdığında ürün listesi değişirken kampanya etiketini kaldırmak yalnızca ölçümü etkileyebilir. Bir bağlantıyı silmeden önce her iki sürümde görünen ilk ürünleri, sonuç sayısını ve tercih edilen sayfa adresini karşılaştır."
    ],
    "en": [
      "Can I merge URLs that differ only by a filter?",
      "Colour and campaign parameters can look alike in a URL. Removing colour may change the products shown while dropping a campaign tag may only affect reporting. Compare the first few items, result count and declared canonical address before removing an entry."
    ],
    "de": [
      "Darf ich Adressen mit unterschiedlichen Filtern zusammenfassen?",
      "Ein Farbfilter und eine Kampagnenkennung können in der Adresse sehr ähnlich aussehen. Ohne den Farbfilter erscheinen womöglich andere Produkte, ohne den Kampagnenzusatz ändert sich nur die Auswertung. Vergleiche die ersten Treffer, die Anzahl der Ergebnisse und die angegebene kanonische Adresse, bevor du einen Eintrag entfernst."
    ],
    "zh": [
      "只有筛选参数不同的两个网址能合并吗？",
      "颜色和活动来源都可能写在问号之后。去掉颜色可能改变商品列表，去掉活动标签可能只影响统计。删除条目前，先比较前几件商品、结果总数和页面声明的规范网址。"
    ]
  },
  "robots-meta-politikasi-olusturucu": {
    "tr": [
      "Önizlemeyi arama sonuçlarından çıkarmak onu gizli yapar mı?",
      "Bağlantıyı bilen biri sayfayı açabiliyorsa arama sonuçlarında görünmemesi taslağın gizli kaldığını göstermez. Oturum açmadan ayrı bir pencerede önizlemeyi kontrol et. Yalnızca ekip üyelerinin görebileceği belgeler için erişim iznini yayın sisteminde sınırla."
    ],
    "en": [
      "Does excluding a preview from search make it private?",
      "Anyone with a working link may still open the draft. Try the preview in a signed-out browser. If only teammates should see it, restrict access in the publishing system before distributing the URL."
    ],
    "de": [
      "Ist eine Vorschau ohne Suchtreffer vertraulich?",
      "Wer den direkten Link kennt, kann den Entwurf möglicherweise weiterhin öffnen. Prüfe die Vorschau in einem Fenster ohne Anmeldung. Sollen nur Teammitglieder mitlesen, beschränke den Zugriff im Redaktionssystem, bevor du die Adresse verteilst."
    ],
    "zh": [
      "预览页不出现在搜索结果里就算私密吗？",
      "知道链接的人可能仍能打开草稿。请在未登录的窗口里检查预览。若内容仅供团队阅读，应在发布系统中限制访问权限，再分享链接。"
    ]
  },
  "eposta-konu-onizleme-denetleyici": {
    "tr": [
      "Telefon ekranında iki farklı davet aynı görünüyorsa neyi değiştiririm?",
      "“Yıllık toplantı için bilgilendirme” ile başlayan iki iletide salon değişikliği veya iptal bilgisi sağda kalabilir. Konuyu “Salon değişti” ya da “Toplantı iptal” ile başlat. Önizlemeye tarihi ve yeni salonu taşı. Bildirimde yalnızca ilk kelimeler göründüğünde bile alıcının iki iletiyi ayırabildiğini kontrol et."
    ],
    "en": [
      "How can two invitations look identical on a phone?",
      "A shared opening like “Information about the annual meeting” can push the cancellation or room change off screen. Lead with “Room changed” or “Meeting cancelled”. Put the date and new room in the preview and compare the two messages with only the opening words visible."
    ],
    "de": [
      "Wie lassen sich zwei Einladungen auf dem Handy unterscheiden?",
      "Beginnen beide Betreffzeilen mit „Information zur Jahresversammlung“, verschwindet der Raumwechsel oder die Absage am rechten Rand. Stelle „Neuer Raum“ oder „Termin entfällt“ an den Anfang. Datum und Ort passen in den Vorschautext. Decke die zweite Hälfte der Zeilen ab und prüfe, ob der Unterschied noch erkennbar ist."
    ],
    "zh": [
      "两封邀请在手机上看起来一样怎么办？",
      "如果开头都是“关于年度会议的通知”，换会议室或取消的信息可能被截掉。把“地点变更”或“会议取消”放在前面，预览中补上日期和房间。只看最前面的几个字，应该也能区分两封邮件。"
    ]
  },
  "web-performans-butce-planlayici": {
    "tr": [
      "Önbellekteki sayfayı ölçersem bütçem neden tutmuyor?",
      "İkinci ziyarette yazı tipi ve kapak görseli tarayıcıdan gelebilir. İlk ziyaret için ayırdığın bütçeyi böyle bir ölçümle karşılaştırmak yanıltır. Aynı sayfayı boş önbellekle ve hemen ardından normal biçimde yükle. Ağdan aktarılan baytları iki ayrı satırda tut."
    ],
    "en": [
      "Why is the second visit so much smaller?",
      "The browser can reuse a font and cover image on the second visit. Comparing that measurement with a first-visit budget hides part of the cost. Measure the same page with an empty cache and then reload normally. Keep the transferred bytes for each visit in separate rows."
    ],
    "de": [
      "Warum fällt der zweite Besuch viel kleiner aus?",
      "Beim zweiten Besuch liegen Schrift und Titelbild oft schon im Browser. Ein Vergleich mit dem Budget für neue Besucher blendet dadurch einen Teil der Kosten aus. Lade die Seite einmal bei leerem Cache und anschließend normal. Halte die tatsächlich übertragenen Bytes für beide Aufrufe getrennt fest."
    ],
    "zh": [
      "为什么第二次打开页面传输量小很多？",
      "第二次访问时，字体和封面图可能直接来自浏览器缓存。用这个结果衡量首次访问会低估开销。清空缓存后打开一次，再正常加载一次，把两次通过网络传输的字节数分开记录。"
    ]
  },
  "yedekleme-3-2-1-hazirlik-denetleyici": {
    "tr": [
      "Yedek dizinini açabiliyorum, geri yükleme kanıtı sayılır mı?",
      "Klasör adları göründüğü hâlde içerik okunamayabilir. Özgün dosyaların üzerine yazmadan boş bir konuma eski bir belgeyi ve yanındaki görseli geri getir. Belgeyi açıp görsel bağlantısını kontrol et. Denediğin sürümü ve geri getirme süresini kaydet."
    ],
    "en": [
      "Does browsing a backup prove I can recover it?",
      "Folder names can remain visible even when files are unreadable. Restore an older document and its linked image into a separate empty folder. Open the document and check the link before recording the version recovered and the time it took."
    ],
    "de": [
      "Genügt es, die Ordner im Backup zu sehen?",
      "Auch bei unlesbaren Dateien können Verzeichnisnamen noch sichtbar sein. Stelle ein älteres Dokument samt verknüpftem Bild in einem leeren Ordner wieder her. Öffne es und kontrolliere den Bildverweis. Notiere die wiederhergestellte Version und die benötigte Zeit."
    ],
    "zh": [
      "能浏览备份目录就说明可以恢复吗？",
      "目录名可见时，文件内容仍可能无法读取。请把旧版文档及其引用的图片恢复到另一个空目录，避免覆盖原件。打开文档验证图片链接，并记录恢复的版本和所用时间。"
    ]
  },
  "surum-notu-degisiklik-derleyici": {
    "tr": [
      "Bir düğmenin yer değiştirmesi sürüm notuna girer mi?",
      "Kullanıcının eski talimatla işi tamamlayıp tamamlayamadığına bak. Fatura indirme düğmesi profil ekranından sipariş ayrıntısına taşındıysa yeni yolu açıkça tarif et. Yalnızca düğmenin köşeleri yuvarlandıysa günlük akışı anlatan notta bu ayrıntıya gerek yok."
    ],
    "en": [
      "Does moving a button belong in release notes?",
      "Try following the previous instructions. If downloading an invoice moved from Profile to Order details, document the new path so readers can finish the task. A change to the button’s corner radius can stay out of those instructions."
    ],
    "de": [
      "Gehört ein verschobener Knopf in die Versionshinweise?",
      "Probiere die bisherige Anleitung aus. Ist der Rechnungsdownload vom Profil in die Bestelldetails gewandert, beschreibe den neuen Weg. Haben sich nur die abgerundeten Ecken der Schaltfläche geändert, bleibt der Ablauf für die Nutzer gleich."
    ],
    "zh": [
      "移动按钮需要写进更新说明吗？",
      "按旧说明实际操作一次。如果下载发票的入口从个人资料移到订单详情，请写清新路径。若只是把按钮改成圆角，用户的操作步骤没有变化，可以略过。"
    ]
  },
  "pdf-birlestirme":{
    tr:["İki doldurulmuş formu birleştirince neden isim alanını kontrol etmeliyim?","İki farklı başvuru aynı formun kopyalarıysa ad alanları içeride aynı kimliği taşıyabilir. Kaynak dosyalardaki adları not al. Birleşik belgeyi yeniden açıp her iki sayfadaki adları baskı önizlemesiyle karşılaştır. Değerler kaybolduysa veya aynı olduysa dosyaları ayrı gönder. Doldurulabilir form isteniyorsa ekran görüntüsüyle değiştirmek alıcının düzenleme imkânını ortadan kaldırır."],
    en:["Why should I check both names after merging filled forms?","Copies of the same application may have fields with identical internal names. Reopen the result and compare both names against the originals in print preview. If they disappear or become identical, send the documents separately. A screenshot would also remove the recipient’s ability to edit a fillable form."],
    de:["Warum sollte ich beide Namensfelder nach dem Zusammenfügen prüfen?","Kopien desselben Antrags können gleich benannte Formularfelder enthalten. Öffne die neue Datei und vergleiche beide Namen in der Druckvorschau mit den Originalen. Verschwinden die Werte oder steht auf beiden Seiten derselbe Name, verschicke die Dateien getrennt. Ein Bildschirmfoto würde die spätere Bearbeitung des Formulars verhindern."],
    zh:["合并两份表单后为什么要核对姓名？","同一模板生成的表单可能使用相同的内部字段名。重新打开合并文件，在打印预览中逐页对照原件里的姓名。如果姓名消失或变成同一个人，请分开发送。对方还需要填写时，截图无法保留编辑能力。"]
  },
  "pdf-bolme":{
    tr:["Kitapta 15 yazan sayfa için neden 19 girmem gerekiyor?","Aralık kutusu belgenin kapaktan başlayan fiziksel sırasını izler. Basılı 1 numarasından önce dört sayfa varsa kitapta 15 yazan bölüm PDF’de 19. sıradadır. İlk ve son sayfayı önizlemede bul. Arada numarasız bir harita varsa aynı farkı bölümün sonuna eklemek yanlış sonuç verir."],
    en:["How do I extract printed page 15 when the PDF starts with a cover?","The range counts pages from the start of the file. If four pages of front matter precede printed page 1, use position 19 for printed page 15. Find the last page separately. An unnumbered map in the middle can change the offset."],
    de:["Warum muss ich für die gedruckte Seite 15 die Zahl 19 eingeben?","Die Auswahl zählt ab dem Beginn der Datei. Stehen vor der gedruckten Seite 1 vier Seiten Vorspann, liegt die gedruckte Seite 15 an Position 19. Suche auch die letzte gewünschte Seite in der Vorschau. Eine unnummerierte Karte dazwischen verändert den Abstand."],
    zh:["怎样提取书上标着 15 的那一页？","范围从文件第一页开始数。如果正文第 1 页之前有四页封面和目录，那么书上的第 15 页对应文件第 19 页。结束页也要单独确认，中间插入的无页码地图可能改变偏移量。"]
  },
  "csv-inceleyici":{
    tr:["Ürün kodu 00127 neden tabloda 127 görünüyor?","Dosyayı elektronik tabloya aktarmadan önce düz metin olarak aç. Satırda hâlâ 00127 görüyorsan baştaki sıfırlar dosyada korunmuş, tablo programı sütunu sayı sanmıştır. İçe aktarma sırasında kod sütununa metin türünü ata. Satırda yalnızca 127 kaldıysa tüm ürün kodlarının beş basamaklı olduğunu doğrulamadan sıfır ekleme."],
    en:["Why did product code 00127 turn into 127?","Inspect the source in a plain text editor before importing it. If it still says 00127, the spreadsheet inferred a numeric column. Import that column as text. If the file itself says 127, check whether all codes have a fixed width before restoring zeros. The original identifier might be ambiguous."],
    de:["Warum wird aus der Artikelnummer 00127 plötzlich 127?","Öffne die Quelldatei zuerst in einem einfachen Texteditor und suche dort die betroffene Zeile. Steht an der Stelle noch 00127, hat die Tabellenkalkulation den Inhalt als Zahl interpretiert. Lege beim Import für diese Spalte den Typ Text fest. Steht schon in der Datei nur 127, prüfe zuerst anhand des Warenverzeichnisses, ob tatsächlich alle Artikelnummern fünf Stellen haben. Sind 127 und 00127 zwei verschiedene Produkte, ordnet ein automatisches Auffüllen mit Nullen den Verkauf unter Umständen dem falschen Artikel zu."],
    zh:["为什么商品编号 00127 变成了 127？","先用纯文本编辑器检查源文件。如果仍然是 00127，说明表格软件把这一列推断成了数字，导入时应指定为文本。如果源文件里已经只剩 127，请先确认编号是否固定为五位。直接补零可能把两个不同的商品合并。"]
  },
  "yanit-suresi-yuzdelik-hesaplayici":{
    tr:["Zaman aşımı olan istekleri 0 ms olarak girebilir miyim?","Sıfır yazmak en yavaş isteği en hızlıymış gibi gösterir. Ölçümü tamamlanan isteklerin sürelerini ayrı hesapla. Örneğin 100 isteğin 8’i beş saniyede kesildiyse 92 tamamlanmış isteğin p95 değerinin yanına 8 zaman aşımını ve beş saniyelik sınırı yaz. Tamamlanmayanların gerçek süresini bu kayıtlardan çıkaramazsın."],
    en:["Should a timeout count as zero milliseconds?","Zero would put the slowest attempt first. If eight of a hundred attempts timed out at five seconds, calculate p95 for the 92 completed requests and report eight timeouts alongside it with the five-second cutoff. The missing completion times cannot be reconstructed from that limit."],
    de:["Soll ich bei einer Zeitüberschreitung null Millisekunden eintragen?","Null würde den langsamsten Versuch zum schnellsten machen. Brechen acht von hundert Anfragen nach fünf Sekunden ab, berechne p95 für die 92 abgeschlossenen Anfragen. Notiere daneben die acht Abbrüche und die Grenze von fünf Sekunden. Wie lange diese Aufrufe ohne Abbruch tatsächlich gedauert hätten, lässt sich daraus nicht ablesen."],
    zh:["超时的请求要填 0 毫秒吗？","填零会把最慢的请求排在最前面。如果一百次请求中有八次在五秒时超时，请用其余九十二次完成的记录计算 p95，同时注明超时八次和五秒上限。无法从超时阈值推断它们实际需要多久。"]
  }
};
export function toolQuestions(slug:string,locale:Locale):Pair[]{
  const [prompt,right,,proof]=problems[slug];
  const [yes,no]=({tr:["Evet","Hayır"],en:["Yes","No"],de:["Ja","Nein"],zh:["是","否"]})[locale];
  const display=(value:string)=>value==="✓"?yes:value==="✗"?no:value;
  const check:Pair=[practiceQuestions[slug][locale]+" "+prompt, display(right)+" · "+proof];
  const custom=questions[slug]?.[locale];
  const diagnosis=diagnoses[slug]?.[locale];
  const entries:Pair[]=[];
  if(diagnosis) entries.push([diagnosis[0],diagnosis.slice(1).join("\n\n")]);
  if(custom) entries.push(custom);
  return [...entries,check];
}

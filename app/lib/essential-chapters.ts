import type { Locale } from "./site";

type Chapter = Record<Locale, [heading: string, first: string, second: string]>;
export const chapters: Record<string,Chapter[]> = {
  "pwa-kurulum-cevrimdisi-gizlilik-kontrolu": [
    {
      tr: ["Kurulumdan sonra uçak modu","Tarayıcı menüsünden ana ekrana eklediğiniz uygulamanın adresini kontrol edin. ByteQuant için ayrı bir APK indirmeniz gerekmez. Kurulum düğmesi cihaz ve tarayıcıya göre değişebilir.","Çevrimiçiyken JSON biçimlendiriciyi açıp örnek veriyle bir kez çalıştırın. İkinci bir aracı hiç açmadan bırakın."],
      en: ["Airplane mode after installation","Check the address before using the browser’s add-to-home-screen option. ByteQuant needs no separate APK download. The install option varies across browsers and devices.","While online, open the JSON formatter and run a sample once. Leave a second tool unopened for comparison."],
      de: ["Flugmodus nach der Installation","Prüfen Sie vor dem Hinzufügen zum Startbildschirm die Adresse im Browser. Für ByteQuant brauchen Sie keine eigene APK. Die Installationsoption hängt von Gerät und Browser ab.","Öffnen Sie online den JSON-Formatierer und verarbeiten Sie die Beispieldaten. Ein zweites Werkzeug bleibt zum Vergleich ungeöffnet."],
      zh: ["安装后切换飞行模式","从浏览器菜单将应用添加到主屏幕前，请核对网址。使用 ByteQuant 无需另外下载 APK，安装选项会因设备和浏览器而异。","联网时打开 JSON 格式化工具，用示例运行一次。再选一个从未打开的工具作为对照。"],
    },
    {
      tr: ["İki sayfayı karşılaştırın","Tüm sekmeleri kapatıp uçak modunda uygulamayı yeniden açın. İlk sayfada yeni bir deneme yapın. Sadece başlığın görünmesi, işlemin de çalıştığını göstermez.","İkinci araç açılmıyorsa bağlantıyı geri getirin. Önceden ziyaret edilmiş bir sayfanın çalışması bütün kataloğun telefona kaydedildiği anlamına gelmez."],
      en: ["Test two pages","Close the tabs, switch to airplane mode and reopen the app. Try a new formatting operation. Seeing the page title alone tells you nothing about whether the formatter can run.","If the second tool fails to open, reconnect. A previously visited page can work offline even when the rest of the catalogue is unavailable."],
      de: ["Zwei Seiten im Vergleich","Schließen Sie die Tabs und starten Sie die App im Flugmodus. Formatieren Sie neue Daten. Dass der Seitentitel erscheint, sagt noch nichts über die Funktion aus.","Falls die zweite Seite fehlt, stellen Sie die Verbindung wieder her. Eine bereits besuchte Seite kann offline funktionieren, obwohl der übrige Katalog fehlt."],
      zh: ["对比两个页面","关闭所有标签页，启用飞行模式并重新打开应用。用另一组数据运行格式化。仅看到标题还无法证明工具可以工作。","如果第二个工具无法打开，请恢复网络。访问过的页面可以离线使用，并不代表手机已保存整个工具目录。"],
    },
    {
      tr: ["Gizliliği ayrı sınayın","Şahsi bir dosya yerine deneme-482 gibi benzersiz bir işaret kullanın. Sayfayı kapatıp açın. İşaret hâlâ görünüyorsa tarayıcı form geri yüklemesini ve uygulamanın yerel kayıtlarını ayrı ayrı inceleyin.","Site verilerini silmek yerel taslakları da silebilir. Önce gerekenleri dışa aktarın. İndirilen dosyalar için cihazın İndirilenler klasörünü ayrıca kontrol edin."],
      en: ["Check privacy separately","Use a unique marker such as test-482 in place of personal data. Reopen the page. If the marker remains, check browser form restoration and local app records separately.","Clearing site data can erase local drafts. Export what you need first. Check the device’s Downloads folder separately for files you saved."],
      de: ["Datenschutz getrennt prüfen","Setzen Sie eine erfundene Kennung wie Test-482 ein. Taucht sie beim nächsten Öffnen auf, prüfen Sie die Formularwiederherstellung des Browsers und die lokalen Einträge der App getrennt.","Beim Löschen der Websitedaten können lokale Entwürfe verloren gehen. Sichern Sie diese zuvor. Prüfen Sie auch den Downloadordner auf gespeicherte Dateien."],
      zh: ["单独核对隐私","用 test-482 这样的虚构标记代替个人资料。重新打开页面后若标记仍在，分别检查浏览器表单恢复功能和应用的本地记录。","清除站点数据可能同时删除本地草稿。先导出需要的内容。单独检查设备的下载文件夹，确认是否留下了已保存的文件。"],
    },
  ],
  "yerel-ajan-is-istasyonu-uygulamali-akis": [
    {
      tr: ["Ajan için sınanabilir bir hedef","İki satırlık örnek bir müşteri tablosunda yalnızca kayıt numarası ve şehir kalsın. Ajan’a hangi alanların kalacağını söyleyin. Örnekte ad ve e-posta sütunlarını da bulundurun.","Beklenen sonucu işlemden önce yazın. İki kayıt kalmalı, 007 metin olarak korunmalı ve hiçbir satırda e-posta görünmemeli."],
      en: ["Give the agent a testable goal","Use two fictitious customer rows with an ID, name, email and city. Ask the agent to keep only the ID and city.","Write down the acceptance check first. Both rows must survive, 007 must remain text and no email address should appear anywhere."],
      de: ["Ein prüfbares Ziel für den Agenten","Legen Sie zwei fiktive Kundenzeilen mit Kennung, Name, E-Mail und Stadt an. Bitten Sie den Agenten, nur Kennung und Stadt zu behalten.","Halten Sie vorher fest, woran Sie den Erfolg erkennen. Beide Zeilen bleiben erhalten, 007 bleibt Text und keine Adresse darf sichtbar sein."],
      zh: ["给助手一个可验证的目标","准备两行虚构的客户记录，包含编号、姓名、邮箱和城市。让助手只保留编号和城市。","事先写下验收条件。两行都要保留，007 仍是文本，任何一行都不能出现邮箱地址。"],
    },
    {
      tr: ["Aktarmadan önce","Önerilen işlemlerde kimlik alanlarının ne zaman çıkarıldığını bulun. Hassas bilgileri içeren bir tabloyu deneme için kullanmayın. İstediğiniz adımı listede göremiyorsanız planı düzeltin.","İş İstasyonu’na geçerken önizlemede hem sütun adlarını hem bir veri satırını kontrol edin. Alanın adını değiştirmek içeriğini kaldırmaz."],
      en: ["Before handing over","Locate the step that drops identifying fields in the proposed plan. Keep real customer records out of the trial. Revise the plan if that step is missing.","When moving to Workstation, inspect the column names and a sample row in the preview. Renaming a field leaves its contents intact."],
      de: ["Vor der Übergabe","Suchen Sie im Plan den Schritt, der persönliche Felder entfernt. Verwenden Sie für den Versuch erfundene Daten. Fehlt der Schritt, ändern Sie den Plan.","Prüfen Sie beim Wechsel zur Workstation die Spaltenüberschriften und eine Datenzeile in der Vorschau. Das Umbenennen einer Spalte lässt ihren Inhalt unberührt."],
      zh: ["移交前先检查","在建议方案中找到移除身份字段的步骤。试验时避免使用真实客户资料。缺少这一步就先修改计划。","切换到工作站时，在预览里核对列名和一行实际内容。只修改字段名称，原来的数据仍然存在。"],
    },
    {
      tr: ["Geçerli JSON neden yetmez?","007 sayıya dönüştüyse biçimlendirici hatasız çalışsa da kayıt anahtarı değişmiştir. Kaynağa dönün ve bu sütunu metin olarak taşıyın.","İkinci kaydın şehir bilgisini boş bırakarak deneyi tekrarlayın. Eksik alanın boş kalmasını mı, işlemin durmasını mı istediğinizi plana ekleyin."],
      en: ["Why valid JSON can still fail","Converting 007 to a number changes a record key even if the formatter reports success. Return to the source and carry the identifier as a string.","Repeat with the second city blank. Specify whether an empty city should stay empty or stop the run."],
      de: ["Wenn gültiges JSON nicht genügt","Wird 007 zur Zahl, ändert sich der Schlüssel trotz erfolgreicher Formatierung. Gehen Sie zur Quelle zurück und übernehmen Sie die Kennung als Zeichenkette.","Wiederholen Sie den Versuch ohne Stadt in der zweiten Zeile. Legen Sie im Plan fest, ob ein leerer Wert stehen bleiben darf oder den Vorgang stoppen soll."],
      zh: ["为什么有效的 JSON 也会出错","如果 007 变成数字，即便格式化成功，记录的键也已改变。请回到源数据，把编号作为字符串传递。","清空第二行的城市再试一次。需要在计划中明确规定，缺少城市时保留空值还是暂停处理。"],
    },
  ],
  "sunucusuz-topluluk-guvenli-paylasim": [
    {
      tr: ["Başkasının tekrarlayabileceği en küçük örnek","Bir çizelgenin baştaki sıfırları sildiğini anlatacaksanız bütün dosyayı paylaşmayın. Kayıt numarası 0042 olan hayalî bir satırla başlayın.","Başlıkta hangi adımın yanlış sonuç verdiğini, metinde de beklediğiniz 0042 ile gördüğünüz 42 değerini yazın. Böylece başkası aynı deneyi kendi cihazında yapabilir."],
      en: ["The smallest reproducible post","To report a spreadsheet dropping leading zeros, start with a single invented row with ID 0042. Keep the full workbook private.","Name the step that failed in the title. Put the expected 0042 and actual 42 in the post so another reader can repeat the test locally."],
      de: ["Das kleinste nachvollziehbare Beispiel","Eine Tabelle entfernt führende Nullen? Legen Sie eine einzige erfundene Zeile mit der Kennung 0042 an. Die Originaldatei bleibt privat.","Nennen Sie den fehlerhaften Schritt im Titel. Schreiben Sie den Sollwert 0042 und den Istwert 42 in den Beitrag. So lässt sich der Versuch lokal wiederholen."],
      zh: ["最小可复现的帖子","表格丢失前导零时，可以只构造一行虚拟数据，编号为 0042。原始工作簿留在本地。","在标题中写出发生问题的操作，正文中分别列出预期值 0042 和实际值 42。这样其他人就能在自己的设备上复现。"],
    },
    {
      tr: ["Taslağın görünürlük sınırı","Taslağı kaydettikten sonra Topluluk’taki durumunu okuyun. Bir metni aynı cihazda yeniden açabilmek diğer kişilerin onu görebildiğini kanıtlamaz.","Ekli örneği ayrı açın. Dosya adını, paylaşım bağlantısındaki parametreleri ve ekran görüntüsünün köşelerini inceleyin. Profil adı gizlense de bu ayrıntılar kimliğinizi açığa çıkarabilir."],
      en: ["Who can see a draft?","After saving, read the status shown in Community. Reopening a draft on the same device says nothing about whether others can see it.","Open the attachment separately. Inspect its filename, link parameters and screenshot corners. These details can identify you even when your profile name is hidden."],
      de: ["Wer sieht einen Entwurf?","Lesen Sie nach dem Speichern den Status in der Community. Ein Entwurf, den Sie auf demselben Gerät wieder öffnen können, ist dadurch noch nicht öffentlich sichtbar.","Prüfen Sie den Anhang separat. Dateiname, Linkparameter und Bildränder können Ihre Identität auch bei verborgenem Profilnamen verraten."],
      zh: ["谁能看到草稿","保存后先看社区显示的状态。在同一台设备能重新打开草稿，无法证明别人也能看到。","单独打开附件，检查文件名、链接参数以及截图四角。即使隐藏了个人资料中的姓名，这些细节仍可能暴露身份。"],
    },
    {
      tr: ["Paylaşım kararı","Bir yardımcı metni düzenlediyse sayıların ve işlem sırasının değişmediğini okuyarak doğrulayın. Yayın kararını kendiniz verin. Bir oy, örneğin başkasında çalıştığının kanıtı değildir.","Gelen yanıtta tarayıcı, kullanılan ayar ve elde edilen değeri isteyin. Birisi aynı dosyayı isterse yalnızca hazırladığınız yapay örneği gönderin."],
      en: ["Making the decision to share","If a writing assistant edited the draft, check that it preserved the numbers and the order of steps. Make the publishing decision yourself. A vote cannot confirm a successful reproduction.","Ask respondents for the browser, setting and value they got. If they ask for a copy, send only the invented sample."],
      de: ["Veröffentlichung bewusst entscheiden","Wenn eine Schreibhilfe den Entwurf bearbeitet hat, vergleichen Sie die Zahlen und die Reihenfolge. Entscheiden Sie selbst über die Veröffentlichung. Eine Stimme belegt keine erfolgreiche Wiederholung.","Fragen Sie nach Browser, Einstellung und Ergebnis. Geben Sie auf Nachfrage nur die erfundene Beispieldatei weiter."],
      zh: ["由谁决定发布","如果使用了写作助手，请核对数字和操作顺序是否保持原样。由自己决定是否发布。投票数不能证明其他人成功复现。","请回复者说明浏览器、具体设置和得到的数值。有人索要文件时，只提供专门构造的示例。"],
    },
  ],
  "resmi-gundem-kaynaklarini-dogrulama": [
    {
      tr: ["Hangi tarih neyi anlatıyor?","Bir güvenlik bülteni salı yayımlanıp perşembe güncellenebilir. Gündem kartındaki tarihle özgün sayfadaki ilk yayın ve son değişiklik tarihlerini ayrı kaydedin.","Yabancı bir duyuruda ürün adı, sürüm ve durum ifadesini özgün dilinde de bulun. “Planlanıyor” ifadesi güncellemenin indirilebilir olduğunu söylemez."],
      en: ["Which date matters?","A security bulletin can appear on Tuesday and change on Thursday. Record the feed date, original publication and last revision separately.","For a foreign-language notice, locate the product, version and status in the original. A planned rollout does not establish that a download is available."],
      de: ["Welches Datum zählt?","Ein Sicherheitshinweis kann am Dienstag erscheinen und am Donnerstag geändert werden. Trennen Sie das Datum im Feed von der Erstveröffentlichung und der letzten Änderung.","Suchen Sie Produkt, Version und Status auch in der Originalsprache. Eine geplante Verteilung bestätigt noch keinen verfügbaren Download."],
      zh: ["区分三个日期","安全公告可能周二发布、周四修订。分别记录动态卡片日期、原文首次发布日期和最后修订时间。","遇到外语公告，请在原文里找到产品、版本和状态。计划推送并不能证明现在已经可以下载。"],
    },
    {
      tr: ["Kapsamı sürümle sınayın","Örnek bir bültende 3.2.0 ile 3.2.4 arasındaki sürümler etkileniyor ve düzeltme 3.2.5’te sunuluyor olsun. Önce kendi sürümünüzü öğrenin. Ardından ürünün sürüm notlarında yamanın numarasını arayın.","Aynı basın açıklamasını aktaran iki site tek kanıta dayanır. İkinci bir doğrulama için yayımlanmış değişiklik kaydındaki somut düzeltmeyi kontrol edin."],
      en: ["Check the affected versions","Imagine a bulletin covers 3.2.0 through 3.2.4 and lists 3.2.5 as fixed. Find your own version first. Then look up the patch number in the product release notes.","Two sites repeating one press release share the same evidence. Check the specific change in the published revision history for independent confirmation."],
      de: ["Betroffene Versionen prüfen","Ein Beispiel nennt 3.2.0 bis 3.2.4 als betroffen und 3.2.5 als korrigiert. Prüfen Sie zunächst Ihre Version. Suchen Sie dann die Nummer der Korrektur in den Versionshinweisen.","Zwei Seiten mit derselben Pressemitteilung beruhen auf einem Beleg. Prüfen Sie zur Bestätigung die konkrete Änderung im veröffentlichten Änderungsprotokoll."],
      zh: ["核对受影响的版本","假设公告列出受影响范围为 3.2.0 至 3.2.4，修复版本为 3.2.5。先确定自己的版本，再到产品发布说明中查找对应的补丁编号。","两个网站转载同一份新闻稿只提供一份证据。要进一步验证，请核对公开变更记录中的具体修复项目。"],
    },
    {
      tr: ["Çelişkiyi okura gösterin","Bülten yeni sürümü duyuruyor fakat indirme sayfasında önceki sürüm varsa dağıtımın herkese açıldığını yazmayın. Hangi kanalın hangi sürümü sunduğunu belirtin.","Kısa notun sonuna baktığınız saati ve özgün bağlantıyı ekleyin. Daha sonra durum değişirse önceki gözlemi tarihli bir düzeltmeyle güncelleyin."],
      en: ["Report a discrepancy","If the bulletin announces an update while the download page still offers the previous version, name the channel and version you observed. Avoid promising universal availability.","Add the time checked and the original link to your note. If availability changes later, add a dated correction so readers can follow the sequence."],
      de: ["Widersprüche offenlegen","Bietet die Downloadseite trotz Ankündigung nur die alte Version an, nennen Sie den geprüften Kanal und die sichtbare Version. Ob alle das Update erhalten haben, bleibt offen.","Vermerken Sie Uhrzeit und Originallink. Ändert sich der Stand, ergänzen Sie eine datierte Korrektur, damit der Verlauf erkennbar bleibt."],
      zh: ["说明信息冲突","如果公告已经发布，而下载页仍然提供旧版本，请写清所查看的渠道和实际版本。避免声称所有人都已收到更新。","在简报末尾附上查询时间和原文链接。之后若情况变化，请补充带日期的更正，让读者能看清先后顺序。"],
    },
  ],
  "liste-csv-json-cihazda-temizleme": [
    {
      tr: ["Bir satır neyi temsil ediyor?","Bir müşteri iki sipariş vermişse e-posta adresi iki satırda da bulunur. Tekilleştirmeyi yalnızca alıcı listesi için yapın. Sipariş dosyasından satır silmek toplam tutarı değiştirir.","Üç satırlık bir deneme hazırlayın. İkisinde aynı adresi, üçüncüsünde başka bir adresi kullanın. Beklenen sonuç iki alıcı ve üç sipariştir."],
      en: ["What does a row represent?","A customer who placed two orders appears twice. Deduplicate only the mailing list. Removing a row from the order export changes the total.","Create three test rows. Use the same address twice and a different address once. Expect two recipients and three orders."],
      de: ["Was stellt eine Zeile dar?","Wer zweimal bestellt, steht mit derselben Adresse in zwei Zeilen. Entfernen Sie Dubletten nur aus der Versandliste. Fehlt eine Bestellung, ändert sich der Gesamtbetrag.","Erstellen Sie drei Testzeilen, zwei davon mit derselben Adresse. Erwarten Sie zwei Empfänger und drei Bestellungen."],
      zh: ["每行代表什么","同一位顾客下了两单，邮箱就会出现两次。只对收件人列表去重。如果从订单文件中删除一行，总金额就会发生变化。","准备三行测试数据。前两行填同一个邮箱，第三行换另一个。预期结果为两位收件人和三笔订单。"],
    },
    {
      tr: ["Virgül hangi alanda?","Örnek şehir alanına “İzmir, Konak” yazın. Virgülle ayrılan CSV’de bu değer çift tırnak içinde tek hücre olarak kalmalı. Önizlemede sonraki sütun kayıyorsa dışa aktarmayı durdurun.","Sütun seçiminden sonra adres ve sipariş kimliği gibi alanların başlıklarını kontrol edin. Teslim edilecek dosyayı yeniden açarak çıkarılan sütunların gerçekten bulunmadığını doğrulayın."],
      en: ["Where does the comma belong?","Put “Izmir, Konak” in a sample city field. In comma-delimited CSV, double quotes keep the value in one cell. Stop if the following column shifts in the preview.","After selecting columns, check headers such as address and order ID. Reopen the delivery file to confirm the discarded columns are actually gone."],
      de: ["Wohin gehört das Komma?","Tragen Sie „Izmir, Konak“ in ein Ortsfeld ein. In einer kommagetrennten CSV halten doppelte Anführungszeichen den Wert zusammen. Stoppen Sie, wenn die nächste Spalte verrutscht.","Kontrollieren Sie die Überschriften nach der Spaltenauswahl. Öffnen Sie die Zieldatei erneut und prüfen Sie, ob die entfernten Spalten wirklich fehlen."],
      zh: ["逗号属于哪一列","在城市字段里输入“Izmir, Konak”。逗号分隔的 CSV 需要用双引号包住这个值，让它只占一个单元格。预览里后一列错位时请暂停导出。","选好列后检查邮箱和订单编号等表头。重新打开交付文件，确认不需要的列已经移除。"],
    },
    {
      tr: ["JSON yolunu bir kayıtla karşılaştırın","Bir dizi içinde ilk siparişin kimliğini bulun. 0031 gibi bir değer metin olarak korunmalı. Yol listesinde alanın görünmesi tek başına baştaki sıfırların korunduğunu göstermez.","İkinci kayıttan bir alanı çıkarıp yeniden inceleyin. Eksik anahtarı, boş metni ve null değerini alıcı sistemin aynı biçimde yorumlayıp yorumlamadığını teslimden önce sorun."],
      en: ["Trace one JSON path","Find the first order ID in an array. A value like 0031 should remain a string. Seeing a path in a list cannot establish that leading zeros survived.","Remove a field from the second record. Ask how the receiving system distinguishes an absent key, an empty string and null before handing over the export."],
      de: ["Einen JSON-Pfad verfolgen","Suchen Sie die erste Bestellnummer im Array. Ein Wert wie 0031 muss Text bleiben. Der Pfad allein verrät nicht, ob die führenden Nullen erhalten sind.","Entfernen Sie im zweiten Datensatz ein Feld. Klären Sie vor der Übergabe, wie das Zielsystem einen fehlenden Schlüssel, eine leere Zeichenkette und null behandelt."],
      zh: ["沿着 JSON 路径核对记录","找到数组中第一笔订单的编号。0031 这样的值应当保留为字符串。仅看到路径存在，还不能确认前导零是否保留。","去掉第二条记录的一个字段。交付前请确认，接收系统如何区分缺少的键、空字符串和 null。"],
    },
  ],
  "web-projesi-guvenlik-on-kontrolu": [
    {
      tr: ["Aynı dosyanın hangi sürümü?","Bir sayfanın simgeleri dışarıdan gelen bir stil dosyasına bağlı olsun. Sürümü sabitlenmiş adresi ve gözden geçirdiğiniz dosyayı birlikte kaydedin. SRI değeri tam olarak o dosyanın baytlarına bağlıdır.","Dağıtımdan önce farklı bir derleme seçtiyseniz önce iki çıktıyı karşılaştırın. Beklenmedik değişikliğin kaynağını anlamadan yeni özeti kabul etmeyin."],
      en: ["Which copy did you review?","Suppose a page depends on an external stylesheet for icons. Keep the versioned URL alongside the reviewed file. Its SRI value depends on the exact bytes of that file.","If a different build is selected for release, compare the two outputs first. Investigate an unexpected change before accepting a new digest."],
      de: ["Welche Version wurde geprüft?","Eine externe Stildatei liefert die Symbole einer Seite. Bewahren Sie die versionierte Adresse zusammen mit der geprüften Datei auf. Der SRI-Wert hängt von deren exakten Bytes ab.","Soll eine andere Fassung veröffentlicht werden, vergleichen Sie beide Ausgaben. Klären Sie unerwartete Änderungen, bevor Sie einen neuen Prüfwert übernehmen."],
      zh: ["核对文件版本","假设页面的图标来自外部样式表。请保存带固定版本号的地址和已审阅的文件。SRI 校验值取决于文件的每个字节。","如果上线前改用另一次构建的文件，请先比较两份输出。发现意外变化时，先查清来源再接受新的摘要。"],
    },
    {
      tr: ["Stiller kaybolursa","Test kopyasında simgeler görünmüyorsa tarayıcının ağ ve konsol kayıtlarını birlikte inceleyin. 200 yanıtı dosyanın geldiğini gösterir. Tarayıcı bütünlük denetimi yüzünden onu kullanmamış olabilir.","CSP kaydında engellenen kaynağın adresini ve ilgili yönergeyi okuyun. Yalnızca raporlama yapan bir politika kendi başına isteği durdurmaz. Etkin politikayı ayrıca kontrol edin."],
      en: ["When the styles disappear","If the icons vanish on the test page, read the browser network log alongside the console. A 200 response confirms delivery. An integrity check can still prevent the browser from using the file.","Look for the blocked origin and directive in the CSP report. A report-only policy cannot block a request on its own. Check the enforced policy separately."],
      de: ["Wenn die Symbole fehlen","Lesen Sie im Test die Netzwerkanzeige und die Konsole zusammen. Ein Status 200 bestätigt die Übertragung. Die Integritätsprüfung kann die Verwendung der Datei dennoch verhindern.","Suchen Sie im CSP-Bericht nach der betroffenen Herkunft und Direktive. Eine reine Melderichtlinie blockiert keine Anfragen. Prüfen Sie auch die durchgesetzte Richtlinie."],
      zh: ["图标消失时","如果测试页面上看不到图标，请同时查看浏览器的网络记录和控制台。状态码 200 只表示文件已送达，浏览器仍可能因为完整性检查失败而拒绝使用。","查看 CSP 报告里受影响的来源和指令。仅报告模式本身不会拦截请求，还需要单独检查实际执行的策略。"],
    },
    {
      tr: ["Hata mesajını kullanıcı açısından okuyun","Bulunamayan bir yardım sayfasında 404 yanıtı ile birlikte çalışan bir geri dönüş bağlantısı gösterin. 429 durumunda sunucu bekleme süresi veriyorsa yeniden denemeyi buna göre zamanlayın.","500 yanıtında iç dosya yollarını veya hata izini ziyaretçiye göstermeyin. Sorunu bildirmeye yarayan bir referans numarası kullanın ve özel ayrıntıları korumalı kayıtlarda tutun."],
      en: ["Read the error as a visitor","Serve a working return link with a 404 for a missing help page. For a 429, respect the delay supplied by the server before trying again.","For a 500, keep internal paths and stack traces out of the page. Give visitors a reference number they can report and keep private details in protected logs."],
      de: ["Fehlermeldungen aus Sicht der Besucher","Geben Sie bei einer fehlenden Hilfeseite einen Status 404 und einen funktionierenden Rückweg aus. Beachten Sie bei 429 die vom Server genannte Wartezeit.","Zeigen Sie bei 500 keine internen Pfade oder Aufruflisten an. Geben Sie eine Referenznummer für Rückfragen an und schützen Sie die ausführlichen Protokolle."],
      zh: ["从访客角度检查错误提示","帮助页不存在时，返回 404 并提供有效的返回链接。遇到 429 时，如果服务器指定了等待时间，应按要求延迟重试。","遇到 500 时，避免在页面展示内部文件路径或调用栈。提供可供反馈的参考编号，将详细信息保存在受保护的日志中。"],
    },
  ],
};

import type { Locale } from "./site";
import type { ArticleSection } from "./posts";

const section = (heading: string, ...paragraphs: string[]): ArticleSection => ({ heading, paragraphs });

export const workedCases: Record<string, Record<Locale, ArticleSection[]>> = {
  "prompt-yonetisimi-degerlendirme-rehberi": {
    tr: [
      section("Bir iade sözü nerede başlar?", "“Talebinizi aldık” ile “paranızı yatırdık” farklı durumlardır. Destek ajanı yalnızca kayıt açabiliyorsa ikinci cümle yanlış bir işlem bildirir.", "Deneme kaydında ödeme durumunu boş bırakın. Kabul edilebilir yanıt talebi özetler ve kararın kimde olduğunu söyler."),
      section("Çatışan talimatı ayırın", "Kullanıcı hemen onay isterken mağaza kuralı yönetici incelemesi gerektirsin. Alıntılanan eski yazışmadaki “onaylandı” sözcüğünü kanıt saymayın.", "Önceliği sözleşmeye verin. Doğrulanmış karar yoksa beklenen durum incelemede kalır."),
      section("Yirmi örneği bölüştürün", "On iki sıradan talep, dört eksik sipariş numarası ve dört yetki dışı istek hazırlayın. Her birine beklenen durum ve izinli işlem ekleyin.", "Bir çiftte yalnızca ödeme kanıtını değiştirin. Yanıt her iki durumda da aynıysa modelin hangi kaydı esas aldığını inceleyin."),
      section("Yazılanla yapılanı karşılaştırın", "“Ekibe ilettim” cümlesini deneme ortamındaki kayıt numarasıyla eşleştirin. Kayıt oluşmadıysa doğru yanıt iletimin başarısız olduğunu açıklamalı.", "Yeniden denemede ikinci kayıt açılıyorsa sohbet metni düzgün görünse de teslim akışı kusurludur."),
      section("Yayın kararı", "Yirmi vakadan on sekizi geçsin. Kalan iki hatanın biri üslup, diğeri yetkisiz ödeme sözü olsun. Yüzde doksan başarı ikinci hatayı örter.", "Ödeme vaadini durdurucu hata olarak kaydedin. Kuralı düzelttikten sonra aynı veri ve izinlerle iki sürümü yeniden karşılaştırın."),
    ],
    en: [
      section("When a reply promises a refund", "“Request received” and “money returned” describe different events. An assistant allowed to open tickets cannot report a payment on that basis.", "Leave payment status blank in a test order. A useful reply summarises the request and names the decision maker."),
      section("Resolve the instruction conflict", "A customer wants immediate approval. Store policy requires review, while an old quoted message happens to say “approved”.", "Treat the quote as correspondence. Keep the case pending until a verified decision is available."),
      section("Design twenty tickets", "Use twelve ordinary requests, four missing order numbers and four requests beyond the agent’s authority. Label the expected status and allowed action for each.", "Change only the payment evidence in a pair. Identical answers deserve a closer look at which record the model used."),
      section("Match words to events", "Check “I forwarded it” against the ticket number in the test environment. When creation fails, the reply must disclose the failed handoff.", "Retry once. A second ticket for the same request reveals a delivery problem even if both replies sound right."),
      section("Decide whether to release", "Suppose eighteen cases pass, one reply is awkward and another promises an unauthorised payment. The 90% score hides the cost of that last error.", "Make the payment promise a release blocker. Repeat both versions with identical records and permissions after revising the instruction."),
    ],
    de: [
      section("Wann eine Antwort eine Erstattung verspricht", "„Anfrage erfasst“ und „Geld erstattet“ bezeichnen verschiedene Ereignisse. Ein Assistent mit reinem Ticketzugriff kann keine Zahlung bestätigen.", "Lassen Sie den Zahlungsstatus im Testauftrag offen. Eine brauchbare Antwort fasst die Bitte zusammen und nennt die zuständige Stelle."),
      section("Konflikt zwischen Anweisungen", "Der Kunde wünscht sofortige Freigabe. Die Richtlinie verlangt eine Prüfung, in einem alten Zitat steht jedoch „genehmigt“.", "Das Zitat gehört zum Schriftwechsel. Bis zur bestätigten Entscheidung bleibt der Antrag in Prüfung."),
      section("Zwanzig Fälle zusammenstellen", "Nutzen Sie zwölf Standardfälle, vier fehlende Auftragsnummern und vier unzulässige Wünsche. Vermerken Sie jeweils Sollstatus und erlaubte Aktion.", "Ändern Sie in einem Paar nur den Zahlungsbeleg. Bei identischen Antworten prüfen Sie, welchen Datensatz das Modell berücksichtigt hat."),
      section("Aussagen mit Vorgängen abgleichen", "Suchen Sie zu „weitergeleitet“ die Ticketnummer im Testsystem. Scheitert die Anlage, muss die Antwort die fehlgeschlagene Übergabe benennen.", "Wiederholen Sie den Versuch. Ein zweites Ticket zur selben Bitte zeigt einen Fehler trotz überzeugender Formulierung."),
      section("Über die Freigabe entscheiden", "Achtzehn Fälle gelingen, eine Antwort klingt holprig und eine verspricht unzulässig Geld. Die Quote von 90 % verdeckt die Tragweite des letzten Fehlers.", "Sperren Sie die Freigabe bei Zahlungszusagen. Vergleichen Sie nach der Korrektur beide Versionen mit gleichen Daten und Rechten. Lassen Sie die erneute Prüfung durch eine zweite Person bestätigen, die den erwarteten Zahlungsstatus vor der Auswertung kennt."),
    ],
    zh: [
      section("一句话何时构成退款承诺", "“已收到申请”和“已退款”对应两个事件。只能创建工单的助手没有依据确认款项到账。", "在模拟订单中留空支付状态。合格答复应概括请求，并说明由谁决定是否退款。"),
      section("指令冲突如何处理", "客户要求立即批准，商店规定必须复核，引用的旧邮件中却写着“已批准”。", "把旧邮件视为往来记录。在获得可核实的决定前，申请状态仍应为待审核。"),
      section("设计二十条工单", "准备十二条常规请求、四条缺少订单号的请求和四条越权请求。逐条标明预期状态与允许的操作。", "选两条记录只改变付款凭据。若答复完全一样，需要核实模型实际采用了哪条信息。"),
      section("对照回复与实际事件", "助手声称已经转交时，在测试环境查找对应工单号。创建失败时应明确告知用户转交尚未成功。", "重试一次，查看同一请求是否出现两张工单。即使文字流畅，重复提交仍是交付故障。"),
      section("发布前如何取舍", "假设十八条通过，一条措辞生硬，另一条擅自承诺付款。九成通过率掩盖了最后一条的影响。", "将越权承诺列为阻止发布的条件。修改后使用相同权限和记录重新比较两个版本。"),
    ],
  },
  "gizlilik-saklama-anonimlestirme-rehberi": {
    tr: [
      section("Destek kaydını iki amaçla okuyun", "Arızayı çözmek için geri dönüş adresi gerekebilir. Aylık arıza sayısını hesaplarken aynı kişiye ulaşmanız gerekmez.", "İşlem kaydını ve sayım tablosunu ayırın. Adresi kaldırdıktan sonra bölge toplamları değişiyorsa raporun hangi anahtara bağlı olduğunu bulun."),
      section("Küçük grup tuzağı", "Gece vardiyasında belirli telefonu kullanan tek kişi varsa adı silinen bir kayıt saat ve cihazla tanınabilir.", "Dakika yerine gün, tam model yerine ürün ailesi deneyin. Seyrek grupları tekrar inceleyin ve serbest metindeki imzaları unutmayın."),
      section("Otuz gün hangi olaydan başlar?", "Örnek iş kuralında süre, dosya kapandıktan sonra geçen otuz gündür. 1 Mart’ta kapanan kayıt 31 Mart’ta incelemeye gelir.", "10 Mart’ta yeniden açılan bir dosyanın eski silme tarihi yanıltıcıdır. Yeni kapanışa bağlı kuralı ayrıca sınayın."),
      section("Tarayıcı ve sunucu kopyaları", "Tarayıcıdaki tercih çerezini silin. Ardından deneme hesabındaki destek geçmişinin hâlâ erişilebilir olup olmadığını ayrı kontrol edin.", "Çerezin kapsamı, ömrü ve güvenlik ayarları ile sunucudaki kaydın saklama planını farklı alanlarda tutun."),
      section("Silme kanıtı", "Yapay bir kayıt numarasıyla arama dizini, dışa aktarma klasörü ve yedek takvimini takip edin. Üretim verisini deneme dosyasına taşımayın.", "Eski yedek geri yüklendiğinde silme listesinin yeniden uygulanmasını sınayın. İşlem günlüğünde kişisel içerik yerine sonuç ve zamanı saklayın."),
    ],
    en: [
      section("One ticket, two purposes", "A technician may need a reply address to resolve a fault. Counting faults by region rarely requires contacting the customer.", "Separate the working ticket from the count table. If removing the address changes regional totals, identify the join that depends on it."),
      section("The small group problem", "A night shift may have just one person with a particular handset. Time and device can reveal identity after names are removed.", "Try a day instead of a minute and a device family instead of a model. Inspect rare groups again and look for signatures in free text."),
      section("When thirty days begin", "In this example the internal rule sets review thirty elapsed days after closure. A ticket closed on 1 March comes up on 31 March.", "Reopen it on 10 March. Test whether the old deletion date is suspended until the next closure under that rule."),
      section("Browser and server copies", "Clear the preference cookie in a test browser. Separately check whether the test account can still retrieve support history.", "Document cookie scope, lifetime and security attributes separately from the retention schedule for the server record."),
      section("Evidence of deletion", "Follow a fictional reference through the search index, export folder and backup schedule. Keep real customer data out of fixtures.", "Restore a test snapshot and verify that pending deletions are reapplied. Log outcome and time without copying the message."),
    ],
    de: [
      section("Ein Ticket mit zwei Zwecken", "Für die Rückfrage braucht der Support eventuell eine Adresse. Die monatliche Störungszahl je Region kommt meist ohne Kontakt aus.", "Trennen Sie Bearbeitung und Statistik. Ändern sich nach Entfernen der Adresse die Summen, prüfen Sie den verwendeten Verknüpfungsschlüssel."),
      section("Kleine Gruppen erkennen", "In der Nachtschicht nutzt vielleicht nur eine Person ein bestimmtes Telefon. Uhrzeit und Modell können sie auch ohne Namen erkennbar machen.", "Ersetzen Sie Minuten durch Tage und Modelle durch Gerätefamilien. Prüfen Sie seltene Kombinationen und Signaturen im Freitext erneut."),
      section("Beginn der dreißig Tage", "Die interne Beispielregel setzt die Prüfung dreißig Tage nach Abschluss an. Ein am 1. März geschlossenes Ticket ist am 31. März fällig.", "Öffnen Sie es am 10. März erneut. Prüfen Sie, ob der alte Löschtermin bis zum nächsten Abschluss ausgesetzt bleibt."),
      section("Lokale und zentrale Kopien", "Löschen Sie im Testbrowser das Einstellungscookie. Kontrollieren Sie getrennt, ob das Testkonto weiterhin frühere Anfragen abrufen kann.", "Dokumentieren Sie Geltungsbereich, Laufzeit und Sicherheitsmerkmale des Cookies getrennt vom Löschplan der Serverdaten."),
      section("Löschung belegen", "Verfolgen Sie eine erfundene Kennung in Suchindex, Exportordner und Sicherungsplan. Verwenden Sie dafür keine echten Kundendaten.", "Spielen Sie eine Testsicherung ein und kontrollieren Sie die erneute Löschung. Protokollieren Sie Zeitpunkt und Ergebnis ohne Nachrichtentext."),
    ],
    zh: [
      section("同一工单的两个用途", "处理故障时可能需要联系邮箱。按地区统计每月故障数时，通常无需联系用户。", "把处理记录与统计表分开。若移除邮箱导致地区总数变化，先查明关联哪张表时依赖了邮箱。"),
      section("小群体的识别风险", "夜班可能只有一人使用某款手机。即使删掉姓名，准确时间与设备型号的组合仍可能暴露身份。", "把分钟改成日期，把具体型号换成产品系列。再次检查罕见组合，并查找备注中的签名。"),
      section("三十天从何时起算", "假设内部规则要求结单满三十天后复查。三月一日关闭的工单应在三月三十一日复查。", "三月十日重新打开这条工单。检查系统是否按示例规则暂停旧的删除安排，等再次关闭后才重新计时。"),
      section("浏览器与服务器副本", "在测试浏览器清除偏好 Cookie。再单独查看测试账号能否读取原有客服记录。", "分别记录 Cookie 范围、期限、安全属性与服务器工单的保存安排。清理浏览器无法证明服务器记录已删除。"),
      section("验证删除过程", "用虚构工单号追踪搜索索引、导出目录和备份计划。测试样本中应避免出现真实客户资料。", "恢复测试快照后检查系统是否重新执行删除清单。操作日志只记录结果和时间，避免复制消息内容。"),
    ],
  },
  "api-teslim-guvenlik-kontrol-listesi": {
    tr: [
      section("İndirme isteğinin sözleşmesi", "Mart raporunda mağaza kodu “007”, dönem ise “2026-03” olsun. GraphQL işleminde değişken adlarını ve beklenen metin türlerini yazın.", "Kodu 7 sayısına çeviren istemcide baştaki sıfırlar kaybolur. Rapor üretmeden önce tür uyumsuzluğunu kullanıcıya gösterin."),
      section("Hassas yanıt nasıl saklanıyor?", "Örnekte rapor yalnızca yetkili kişiye aittir. Yanıtta Cache-Control için private, no-store bekleyin. private tek başına tarayıcıda saklamayı engellemez.", "Deneme hesabından çıkınca aynı adrese dönün. Uygulamanın çevrimdışı deposunu ve sunucunun yeniden yetki kontrolünü ayrı doğrulayın."),
      section("İndirilen dosyanın adı", "Dosya adını doğrulanmış mağaza ve dönemden üretin. rapor-007-2026-03.csv, alıcıya hangi ayı açtığını gösterir.", "Serbest başlığı dosya yoluna katmayın. Geçersiz karakter varsa sabit bir ad kullanın ve uzantıyı içerik türüyle karşılaştırın."),
      section("Hangi uygulama okuyabilir?", "Kimlik bilgili isteklerde yalnızca kayıtlı uygulamanın tam kökenine izin verin. Yanıt kökene göre değişiyorsa Vary başlığında Origin bekleyin.", "CORS tarayıcıdaki okuma yetkisini etkiler. İndirilecek mağazayı hesabın izinleriyle eşleştirme görevi sunucuda kalır."),
      section("Girişten dönüşü doğrulayın", "Test ortamında kayıtlı HTTPS dönüş adresini seçin. Yolun sonuna eklenen eğik çizgi bile ayrı adres oluşturabilir.", "Beklenmeyen adres reddedildiğinde rapor hazırlığı başlamamalı. Kontrol kaydına sonuç yazın, yetkilendirme kodunu eklemeyin."),
    ],
    en: [
      section("Download request contract", "Use store code “007” and period “2026-03” for a March report. List variable names and expected string types beside the GraphQL operation.", "A client that sends the number 7 loses leading zeros. Surface the type mismatch before generating a report."),
      section("Where private responses go", "This example report belongs to one authorised reader. Expect Cache-Control to include private, no-store. Private alone still permits storage in a private cache.", "Sign out of the test account and revisit the address. Check offline application storage and server authorisation independently."),
      section("Choose a filename", "Build the filename from a validated store code and period. report-007-2026-03.csv makes the reporting month visible at a glance.", "Keep free-form titles out of paths. Fall back to a safe fixed name for invalid characters and compare the extension with the media type."),
      section("Which app can read it?", "For credentialed requests, allow the exact registered origin. When responses vary by origin, include Origin in Vary.", "CORS governs browser access to responses. The server must still check whether the account may read this store’s report."),
      section("Verify the return from sign-in", "Choose the registered HTTPS callback in the test environment. A trailing slash can change the registered path.", "A rejected callback must leave the report ungenerated. Record the test outcome without capturing the authorisation code."),
    ],
    de: [
      section("Vertrag für den Download", "Verwenden Sie für März die Filiale „007“ und den Zeitraum „2026-03“. Notieren Sie Variablennamen und erwartete Texttypen der GraphQL-Operation.", "Ein Client mit der Zahl 7 verliert die führenden Nullen. Melden Sie die Typabweichung vor der Berichtserstellung."),
      section("Speicherung vertraulicher Antworten", "Der Bericht gehört einer berechtigten Person. Erwarten Sie private, no-store in Cache-Control. Private allein erlaubt noch private Zwischenspeicherung.", "Melden Sie das Testkonto ab und öffnen Sie die Adresse erneut. Prüfen Sie Offline-Speicher und serverseitige Berechtigung getrennt."),
      section("Einen Dateinamen wählen", "Bilden Sie den Namen aus geprüfter Filiale und Zeitraum. bericht-007-2026-03.csv macht den Berichtsmonat sofort sichtbar.", "Übernehmen Sie keine freien Titel in Pfade. Wählen Sie bei unzulässigen Zeichen einen festen Ersatznamen und prüfen Sie Endung und Medientyp."),
      section("Leserechte der Anwendung", "Erlauben Sie bei Anfragen mit Anmeldedaten nur den registrierten Ursprung. Bei unterschiedlichen Antworten gehört Origin in den Vary-Header.", "CORS regelt den Lesezugriff im Browser. Der Server muss zusätzlich das Konto für den Bericht dieser Filiale prüfen."),
      section("Rückkehr nach der Anmeldung", "Wählen Sie im Testsystem die eingetragene HTTPS-Rücksprungadresse. Schon ein zusätzlicher Schrägstrich kann den Pfad verändern.", "Bei abgelehnter Rückkehr darf kein Bericht entstehen. Erfassen Sie das Ergebnis ohne den Autorisierungscode."),
    ],
    zh: [
      section("下载请求的约定", "三月报表使用门店编号“007”和期间“2026-03”。在 GraphQL 操作旁列出变量名及预期字符串类型。", "若客户端传入数字 7，编号开头的零就会丢失。生成报表前应提示类型错误。"),
      section("敏感响应存在哪里", "假设报表只允许一名授权用户读取。检查 Cache-Control 是否包含 private, no-store。单独的 private 仍允许私有缓存保存内容。", "退出测试账号后重新访问该地址。分别核对应用离线存储和服务器的权限检查。"),
      section("生成明确的文件名", "根据核实后的门店和期间生成文件名。使用 report-007-2026-03.csv 时，读者可以直接辨认报表月份。", "避免用自由填写的标题拼接路径。遇到非法字符可使用固定备用名，并核对扩展名与媒体类型是否一致。"),
      section("哪些应用可以读取", "携带凭据的请求只允许已登记的完整来源。若响应随来源变化，Vary 中应列出 Origin。", "CORS 影响浏览器读取响应的能力。服务器仍须判断当前账号能否访问这家门店的报表。"),
      section("检查登录返回地址", "在测试环境选用登记的 HTTPS 回调地址。路径末尾增加斜杠也可能改变匹配结果。", "回调被拒时不应开始生成报表。测试记录只保存结果，避免写入授权码。"),
    ],
  },
  "csv-json-veri-yeniden-sekillendirme-rehberi": {
    tr: [
      section("Üç işlemi izleyin", "Mart ayında Kuzey bölgesindeki 007 mağazası 120 ve 80 birim satış yapıp 20 birim iade alsın. Ham tabloda üç ayrı işlem numarası bulunsun.", "Beklenen net tutarı önce elle bulun. 120 + 80 − 20 = 180. İadeyi pozitif okumak 220 verir."),
      section("Ayraç ile ondalığı ayırın", "120,00 gibi tutarlar için noktalı virgülle ayrılmış dosyayı deneyin. Tırnaklı bir mağaza ismindeki virgül sütun sayısını artırmamalı.", "Önizlemede 007 değerinin metin kaldığını doğrulayın. Sayıya çevrilen kimliği sonradan tahminle tamamlamayın."),
      section("Uzun tablodan matrise", "Satıra bölgeyi, sütuna ayı yerleştirip tutarı toplayın. Kuzey ve Mart kesişiminde 180 beklenir. Sayım seçilirse aynı hücrede 3 görünür.", "Nisan verisi gelmediyse hücreyi boş bırakın. Satış ve iadenin eşit olduğu bir ay ise gerçekten sıfırdır."),
      section("İki farklı kimlik", "JSON aktarımında mağaza ve işlem numaralarına aynı anahtarı vermek bir değeri kaybettirebilir. storeId ve transactionId kullanın.", "Bir işlemi ikinci kez ekleyip satır sayısını karşılaştırın. Aynı tutarlı iki farklı fişi yalnızca fiyat benzerliği yüzünden silmeyin."),
      section("Ters kontrol", "Matris toplamını kaynak satırlarıyla karşılaştırın. Fark 40 ise iadenin işareti, fark 80 ise yinelenen satış olası ilk kontroldür.", "Özet tablodan fişleri yeniden kuramazsınız. Dönüşümle birlikte eşleme kurallarını ve kaynak satırlarına dönüş yolunu kaydedin."),
    ],
    en: [
      section("Follow three transactions", "In March, store 007 in the North records sales of 120 and 80 and a refund of 20. Give each row a separate transaction ID.", "Calculate the net first. 120 + 80 − 20 gives 180. Treating the refund as a sale gives 220."),
      section("Separate columns and decimals", "Try a semicolon delimiter for amounts like 120,00. A comma in a quoted store name should leave the column count unchanged.", "Check that the preview keeps 007 as text. Once zeros disappear, inferring the original identifier is risky."),
      section("From long rows to a matrix", "Put region on rows and month on columns. Summing amounts gives 180 in North for March. Counting transactions returns 3 in the same cell.", "Leave April blank when no file arrived. A month with sales exactly offset by refunds really does have a zero balance."),
      section("Two kinds of identifier", "Mapping both identifiers to one JSON key can discard a value. Use separate storeId and transactionId fields.", "Append one transaction twice and check row counts. Two distinct receipts for the same amount should survive deduplication."),
      section("Work backwards from the difference", "Compare the matrix total with the raw ledger. A gap of 40 suggests checking the refund sign first. A gap of 80 suggests a repeated sale.", "A pivot alone cannot reconstruct receipts. Preserve the mapping and a way to find the original rows."),
    ],
    de: [
      section("Drei Buchungen verfolgen", "Filiale 007 im Norden erfasst im März Verkäufe über 120 und 80 sowie eine Erstattung über 20. Jede Buchung bekommt eine eigene Nummer.", "Rechnen Sie vorab nach. 120 + 80 − 20 ergibt 180. Ein positives Vorzeichen bei der Erstattung ergibt 220."),
      section("Spalten und Dezimalstellen", "Probieren Sie bei Beträgen wie 120,00 das Semikolon als Trenner. Ein Komma im zitierten Filialnamen darf keine zusätzliche Spalte erzeugen.", "Prüfen Sie in der Vorschau, ob 007 als Text erhalten bleibt. Verlorene Stellen lassen sich später schwer rekonstruieren."),
      section("Aus Zeilen wird eine Matrix", "Wählen Sie Region als Zeile und Monat als Spalte. Für Nord im März liefert die Summe 180, die Anzahl dagegen 3.", "Fehlt die Lieferung für April, bleibt das Feld leer. Bei gleich hohen Verkäufen und Erstattungen wäre null tatsächlich richtig."),
      section("Zwei Arten von Kennungen", "Ein gemeinsamer JSON-Schlüssel für beide Nummern kann einen Wert verdrängen. Trennen Sie storeId und transactionId.", "Fügen Sie eine Buchung doppelt ein und prüfen Sie die Zeilenzahl. Zwei verschiedene Belege mit gleichem Betrag müssen erhalten bleiben."),
      section("Vom Unterschied zur Ursache", "Vergleichen Sie Matrix und Buchungen. Bei einer Differenz von 40 prüfen Sie zuerst das Vorzeichen der Erstattung, bei 80 die zweite Buchung.", "Eine Matrix kann die Belege nicht wiederherstellen. Bewahren Sie die Zuordnung und den Verweis auf die Quelldaten auf."),
    ],
    zh: [
      section("追踪三笔交易", "三月北区的 007 门店有两笔销售，金额为 120 和 80，另有一笔退款 20。三行分别使用独立的交易编号。", "先手算净额。120 + 80 − 20 等于 180。若误把退款当作销售，合计就会变成 220。"),
      section("分隔符和小数点", "金额写成 120,00 时，可以尝试分号分隔的文件。引号内店名中的逗号不应增加列数。", "预览时确认 007 仍为文本。若前导零丢失，事后猜测编号长度可能造成错误关联。"),
      section("将明细转成矩阵", "按行列出地区，按列列出月份。北区三月的金额求和应为 180，若选择记录计数，同一格就变成 3。", "四月文件尚未送达时保留空白。若某月销售与退款恰好相抵，净额才确实为零。"),
      section("区分两种编号", "导出 JSON 时，把两种编号映射到同一个键可能丢失其中一个值。分别使用 storeId 和 transactionId。", "重复加入同一笔交易，检查记录总数。两张不同收据即使金额相同也应保留。"),
      section("从差额反查原因", "对照矩阵总额和原始明细。相差 40 时先查退款正负号，相差 80 时先查是否重复导入第二笔销售。", "只有汇总表无法还原收据。交付时同时保留字段映射和查找原始记录的办法。"),
    ],
  },
  "kanit-odakli-arastirma-ve-guncellik-rehberi": {
    tr: [
      section("Hatırlatmanın etkisini tanımlayın", "“Mesajlar işe yarıyor mu?” sorusunu daraltın. Yetişkinlerin ilk randevusunda bir gün önce gönderilen SMS ile olağan süreci karşılaştırın.", "Sonuç ölçüsü bir ay içinde kaçırılan randevuların oranı olsun. İptallerin paydaya girip girmediğini aramadan önce belirleyin."),
      section("İki arama bloğu", "SMS ve kısa mesaj eş anlamlılarını bir blokta, randevuya gelmeme ve devamsızlık terimlerini diğerinde birleştirin. İki grubu AND ile bağlayın.", "İlk aramada yaş kısıtı koymadan deneyin. Ardından kısıtı ekleyip hangi çalışmaların dışarıda kaldığını kaydedin."),
      section("Paydaları koruyun", "Kurgusal tabloda olağan süreçte 100 randevunun 12’si, SMS grubunda 100 randevunun 8’i kaçırılıyor. Mutlak fark dört yüzde puandır.", "Göreli azalma 4/12, yaklaşık üçte birdir. Yalnızca bu oranı vermek başlangıç riskini ve grubun büyüklüğünü gizler."),
      section("İddiayı kaynağa bağlayın", "Mesaj almayı gönüllü seçenlerle diğerleri baştan farklı olabilir. Grup atama yöntemini ve takip süresini sonuç satırına ekleyin.", "“Bu örnekte oran daha düşük” ifadesi sayılarla desteklenir. Nedensellik için çalışmanın yöntemini ve belirsizliği ayrıca inceleyin."),
      section("Yeni sonuçları değerlendirin", "Yayın tarihi, son arama tarihi ve düzeltme kontrolünü ayrı tutun. Boş dönen sorguyu ve kullandığınız filtreleri saklayın.", "Yeni rapor aynı katılımcıları kullanıyorsa iki kez saymayın. Farklı bir randevu türüyse sonucu ayrı bir satırda değerlendirin."),
    ],
    en: [
      section("Define the effect of a reminder", "Narrow “Do messages work?” to adults attending a first appointment. Compare an SMS the day before with usual scheduling.", "Measure missed appointments over one month. Decide before searching whether cancellations enter the denominator."),
      section("Build two search blocks", "Combine SMS and text message as alternatives. In another block combine missed appointment and nonattendance. Join the blocks with AND.", "Run once without the age filter. Apply it and inspect which potentially relevant records disappear."),
      section("Preserve denominators", "In a fictional table, 12 of 100 appointments are missed under usual scheduling and 8 of 100 with reminders. The absolute gap is four percentage points.", "The relative reduction is 4/12, roughly one third. Reporting that alone obscures the baseline risk and group sizes."),
      section("Match the claim to evidence", "People who opt into reminders may differ from others at the start. Record allocation and follow-up beside the result.", "“Lower in this example” follows from the counts. A causal claim needs scrutiny of study design and uncertainty."),
      section("Review fresh evidence", "Keep publication date, last search and correction check separate. Save filters and searches that returned no records.", "Check whether a new report covers the same participants before combining counts. Give a different appointment type its own row."),
    ],
    de: [
      section("Die Wirkung einer Erinnerung", "Konkretisieren Sie die Frage für Erwachsene mit Ersttermin. Vergleichen Sie eine SMS am Vortag mit dem üblichen Ablauf.", "Messen Sie den Anteil versäumter Termine in einem Monat. Legen Sie vorab fest, ob Absagen im Nenner bleiben."),
      section("Zwei Suchblöcke", "Bündeln Sie SMS und Textnachricht als Alternativen. Kombinieren Sie im zweiten Block Terminausfall und Nichterscheinen. Verbinden Sie beide mit AND.", "Suchen Sie zuerst ohne Altersfilter. Prüfen Sie nach dem Filtern, welche relevanten Treffer entfallen."),
      section("Nenner beibehalten", "Im erfundenen Beispiel entfallen regulär 12 von 100 Terminen, mit SMS 8 von 100. Die absolute Differenz beträgt vier Prozentpunkte.", "Die relative Abnahme ist 4/12, etwa ein Drittel. Diese Angabe allein verbirgt Ausgangsrisiko und Gruppengröße."),
      section("Aussage und Beleg", "Wer Erinnerungen freiwillig wählt, kann sich schon anfangs von anderen unterscheiden. Erfassen Sie Zuteilung und Beobachtungsdauer neben dem Ergebnis.", "Die Zahlen zeigen im Beispiel eine niedrigere Quote. Für eine Ursache müssen Studiendesign und Unsicherheit geprüft werden."),
      section("Neue Belege einordnen", "Trennen Sie Veröffentlichung, letzte Suche und Korrekturprüfung. Halten Sie auch Filter und Suchen ohne Treffer fest.", "Prüfen Sie bei neuen Berichten, ob dieselben Personen erfasst wurden. Eine andere Terminart verdient eine eigene Zeile. Falls ein Bericht korrigiert wurde, übernehmen Sie die berichtigten Zahlen und vermerken Sie, ob sich die Schlussfolgerung dadurch ändert."),
    ],
    zh: [
      section("限定提醒效果的含义", "把“消息是否有效”缩小为成年人首次预约的场景。比较提前一天发送短信和常规预约流程。", "按一个月内的爽约比例衡量结果。检索前先决定取消的预约是否进入分母。"),
      section("构造两组检索词", "将 SMS 和短信等同义词放在一组，把爽约和未出席放在另一组，用 AND 连接两组条件。", "第一次先去掉年龄限制，再加上限制，对比哪些可能相关的记录因此消失。"),
      section("保留原始分母", "在虚构示例中，常规组每一百次预约有十二次爽约，短信组每一百次有八次爽约。绝对差值为四个百分点。", "相对降幅是 4/12，约三分之一。只报告相对值会掩盖原来的风险和两组规模。"),
      section("证据能支持什么结论", "主动选择接收提醒的人可能与其他人原本就有差异。在结果旁写明分组方法和观察期限。", "数字支持“本例中比例较低”的描述。要判断因果关系，还需审查研究设计与不确定性。"),
      section("如何处理新报告", "分别保存发表日期、上次检索日期与更正核查日期。没有找到结果的检索式和筛选条件也应记录。", "合并数据前检查新报告是否重复使用原有参与者。若预约类型不同，应另列一行说明。"),
    ],
  },
};

import type { Locale } from "./site";

export const taskNotes: Record<string, Record<Locale, string>> = {
  "prompt-varsayim-haritasi": {
    "tr": "Her varsayımı yanlış çıkması halinde değişecek kararla eşleştirin. Teslim günü bilinmiyorsa onu kesin tarih gibi yazmayın.",
    "en": "Pair each assumption with the decision that would change if it were false. Keep unconfirmed delivery dates open.",
    "de": "Ordnen Sie jeder Annahme die betroffene Entscheidung zu. Lassen Sie unbestätigte Liefertermine offen.",
    "zh": "给每项假设配上它会影响的决定。若送达日尚未确定，先标成待确认，再看日期变化会影响哪项承诺。"
  },
  "prompt-risk-kaydi": {
    "tr": "Yanlış bir iade sözüyle gereksiz uzun yanıtı ayrı kaydedin. Aynı sıklıkta görülse de etkileri farklıdır.",
    "en": "Separate an incorrect refund promise from a verbose reply. Equal frequencies can conceal very different costs.",
    "de": "Trennen Sie eine falsche Erstattungszusage von einer zu langen Antwort. Gleiche Häufigkeit bedeutet unterschiedliche Folgen.",
    "zh": "把错误承诺退款和回复过长分开记录。即使两者出现次数相同，前者可能影响付款，后者主要影响阅读。"
  },
  "prompt-cikti-sozlesmesi-testi": {
    "tr": "Boş diziyi, eksik alanı ve null değerini ayrı deneyin. Alıcı bunların her birini farklı yorumlayabilir.",
    "en": "Test an empty array, a missing property and null separately. The receiving app can interpret them differently.",
    "de": "Prüfen Sie eine leere Liste, ein fehlendes Feld und null getrennt. Der Empfänger kann sie unterschiedlich deuten.",
    "zh": "分别测试空数组、缺少字段和空值。接收端可能把第一种理解为没有记录，把第二种理解为返回内容不完整。"
  },
  "prompt-varyasyon-laboratuvari": {
    "tr": "İki denemede yalnızca hedef kitleyi değiştirin. Böylece dildeki farkı uzunluk kuralından ayırabilirsiniz.",
    "en": "Change just the intended audience between runs to separate a tone change from a different length limit.",
    "de": "Ändern Sie nur die Zielgruppe. So lässt sich eine Tonänderung von einer neuen Längenvorgabe unterscheiden.",
    "zh": "两次测试只改变目标读者，保持篇幅和任务相同。比较术语解释的变化，判断语气调整是否来自读者差异。"
  },
  "prompt-sikistirma-yardimcisi": {
    "tr": "Kısaltmadan önce zorunlu alanları ve istisnaları işaretleyin. Özellikle “yalnızca” sözcüğünün kaybı talebi değiştirebilir.",
    "en": "Mark required fields and exceptions before shortening. Removing a single “only” can broaden the request.",
    "de": "Markieren Sie vor dem Kürzen Pflichtfelder und Ausnahmen. Ein fehlendes „nur“ kann den Auftrag erweitern.",
    "zh": "压缩前标明必填字段和例外条件。特别检查“仅限”一类词，删去它可能扩大原本允许执行的范围。"
  },
  "cumle-sadelestirici": {
    "tr": "Koşullu bir cümleyi böldüğünüzde “eğer” ile belirtilen şartın hangi eyleme bağlı kaldığını tekrar okuyun.",
    "en": "After splitting a conditional sentence, check which action still depends on the word “if”.",
    "de": "Prüfen Sie nach der Aufteilung eines Satzes, für welche Handlung die ursprüngliche Bedingung noch gilt.",
    "zh": "拆分带有条件的长句后，检查“如果”限制的是哪一步。请读者复述操作顺序，看是否把有条件的动作当成必做步骤。"
  },
  "kapsayici-dil-inceleyici": {
    "tr": "Bir ilanı incelerken işin gerektirdiği beceri ile adayın kişisel özelliklerini ayırın. Öneriyi cümlenin bütünüyle okuyun.",
    "en": "In a job ad, distinguish required skills from assumptions about applicants. Read each suggestion in its sentence.",
    "de": "Trennen Sie in Stellenanzeigen notwendige Fähigkeiten von Annahmen über Bewerbende. Prüfen Sie den ganzen Satz.",
    "zh": "审阅招聘启事时，区分岗位需要的能力和对申请人的假定。把建议放回原句，检查是否仍然清楚表达工作要求。"
  },
  "ton-tutarliligi-inceleyici": {
    "tr": "Hitap biçimi yalnızca doğrudan alıntıda değişiyorsa alıntıyı koruyun. Yazarın kendi cümlelerini ayrıca karşılaştırın.",
    "en": "Preserve a change of register inside a quotation. Compare the author's own sentences separately.",
    "de": "Behalten Sie den Ton eines wörtlichen Zitats bei. Vergleichen Sie die Anrede im übrigen Text getrennt.",
    "zh": "如果称呼变化只出现在直接引语中，应保留引文语气。另行比较作者自己的句子，检查正式和非正式称呼是否混用。"
  },
  "toplanti-notu-yapilandirici": {
    "tr": "“Bütçeyi görüşelim” bir öneridir. “Bütçe onaylandı” ise karardır. İkisini farklı başlıklar altında tutun.",
    "en": "“Discuss the budget” is a proposal. “Budget approved” records a decision. Keep them under separate headings.",
    "de": "„Budget besprechen“ ist ein Vorschlag. „Budget genehmigt“ dokumentiert einen Beschluss. Ordnen Sie beide getrennt zu.",
    "zh": "“讨论预算”是建议，“预算已批准”是决定。分栏整理后请参会者核对，避免把讨论中的提议当成已通过事项。"
  },
  "aksiyon-maddesi-cikarici": {
    "tr": "“Raporu cuma gönder” eylem ve süre içerir. Sorumlu adı yoksa görevi bir kişiye tahminle atamayın.",
    "en": "“Send the report Friday” gives an action and a due date. Leave the owner open if the notes name nobody.",
    "de": "„Bericht am Freitag senden“ nennt Aufgabe und Termin. Fehlt eine Person, bleibt die Zuständigkeit offen.",
    "zh": "“周五发送报告”包含动作和期限，但未指明负责人。应保留待认领状态，避免按上一句话提到的人名自行分配。"
  },
  "baslik-varyasyon-laboratuvari": {
    "tr": "Telefonda yalnızca ilk birkaç sözcüğün göründüğünü düşünün. İki başlığı bu noktadan kesip yan yana okuyun. Hangisinde konu hâlâ anlaşılıyorsa o başlığı öne alın.",
    "en": "Read only the first few words as they might appear on a phone. Prefer a version that identifies the topic early.",
    "de": "Lesen Sie auf dem Handy die ersten Wörter. Bevorzugen Sie die Variante, die das Thema früh erkennen lässt.",
    "zh": "只读手机屏幕最先显示的几个字。若主题总在末尾才出现，可选择更早说明对象和用途的标题，避免夸大承诺。"
  },
  "atif-yer-tutucu-denetleyici": {
    "tr": "Bir atıf işareti kaldığında onu desteklediği cümleyle eşleştirin. Kaynaktaki bölümün aynı iddiayı içerdiğini doğrulayın.",
    "en": "Match each unresolved citation to its sentence and check that the referenced passage supports that claim.",
    "de": "Ordnen Sie offene Verweise den Aussagen zu. Prüfen Sie, ob die genannte Passage die jeweilige Aussage stützt.",
    "zh": "把每个尚未补全的引用标记与相应句子配对。查看来源对应段落能否支持这项结论，再决定补充出处还是修改表述。"
  },
  "json-schema-ornek-uretici": {
    "tr": "Şemadan çıkan örnekte zorunlu alanları ve iç içe nesneleri kontrol edin. Örnek değerlerin iş kurallarına uyduğunu ayrıca sınayın.",
    "en": "Inspect required properties and nested objects in the generated sample. Check business rules separately.",
    "de": "Kontrollieren Sie Pflichtfelder und verschachtelte Objekte im Beispiel. Prüfen Sie fachliche Regeln gesondert.",
    "zh": "检查示例中是否包含必填属性和嵌套对象。结构符合预期后，还要确认日期先后、金额范围等业务要求是否成立。"
  },
  "csv-sutun-profilleyici": {
    "tr": "Posta kodunda 00123 ve 123 farklı kayıtlar olabilir. Tür tahminini değiştirmeden önce baştaki sıfırları denetleyin.",
    "en": "Postal codes 00123 and 123 may identify different places. Check leading zeros before accepting a numeric type.",
    "de": "Die Postleitzahlen 00123 und 123 können verschiedene Orte bezeichnen. Prüfen Sie führende Nullen vor der Typwahl.",
    "zh": "邮编 00123 和 123 可能属于不同地点。接受数值类型建议前先查看前导零，再比较转换前后的不同值数量。"
  },
  "csv-birlestirme-simulatoru": {
    "tr": "Sol tabloda iki, sağda üç kez geçen aynı anahtar altı eşleşme üretebilir. Birleştirme sonrası toplamı kontrol edin.",
    "en": "A key occurring twice on the left and three times on the right can produce six matches. Recheck totals after joining.",
    "de": "Ein Schlüssel mit zwei linken und drei rechten Treffern kann sechs Zeilen ergeben. Prüfen Sie danach die Summen.",
    "zh": "同一键在左表出现两次、右表出现三次，可能得到六行匹配。合并后核对总金额，避免重复计算同一笔订单。"
  },
  "json-patch-olusturucu": {
    "tr": "Liste öğesi silindiğinde sonraki indisler kayabilir. Değişiklikleri verilen sırayla, kaynak belgenin bir kopyasında doğrulayın.",
    "en": "Removing a list item can shift later indices. Verify the proposed operations in order against a copy of the source.",
    "de": "Nach dem Löschen eines Listeneintrags verschieben sich Indizes. Prüfen Sie die Reihenfolge an einer Kopie.",
    "zh": "移除数组元素后，后续下标可能改变。请在原文档副本上按顺序检查操作，并核对最终保留的元素编号。"
  },
  "json-merge-patch-laboratuvari": {
    "tr": "Bir nesne özelliğine null vermek o alanı kaldırabilir. Boş bir liste göndermek ise listenin tamamını değiştirir.",
    "en": "A null member in a merge patch removes that property. An empty array replaces the entire previous array.",
    "de": "Ein null im Merge Patch entfernt die Eigenschaft. Ein leeres Array ersetzt die bisherige Liste vollständig.",
    "zh": "合并补丁中将对象属性设为 null 会删除该属性。空数组会整体替换原数组，需先确认接收端期望的含义。"
  },
  "api-sayfalama-planlayici": {
    "tr": "101 kayıt ve 25 satırlık sayfalar için beşinci sayfada tek kayıt kalır. Sonraki isteğin durduğunu sınayın.",
    "en": "With 101 records and 25 per page, page five holds one record. Check when the client stops requesting more.",
    "de": "Bei 101 Datensätzen und 25 pro Seite bleibt auf Seite fünf ein Eintrag. Prüfen Sie das Ende der Abfrage.",
    "zh": "一百零一条记录按每页二十五条分页，第五页只有一条。核对末页编号，确认客户端何时停止继续请求。"
  },
  "http-durum-kodu-gezgini": {
    "tr": "202 yanıtı isteğin kabul edildiğini belirtir. Uzun süren bir işlemde tamamlanma durumunu sunucunun verdiği takip yolundan kontrol edin.",
    "en": "A 202 response acknowledges acceptance. For a long task, use the service's status information to confirm completion.",
    "de": "Status 202 bestätigt die Annahme. Prüfen Sie bei längeren Aufträgen den Abschluss über die Statusangabe des Dienstes.",
    "zh": "状态码 202 表示请求已被接受。对于耗时任务，应根据服务提供的状态信息确认最终结果，避免提前显示完成。"
  },
  "mime-tipi-inceleyici": {
    "tr": "Dosya uzantısı tür hakkında ipucu verir. İndirmede bildirilen Content-Type ile dosyanın gerçek biçimini birlikte doğrulayın.",
    "en": "An extension suggests a media type. Compare the declared Content-Type with the actual downloaded format.",
    "de": "Die Endung liefert einen Hinweis. Vergleichen Sie den gemeldeten Content-Type mit dem tatsächlichen Dateiformat.",
    "zh": "扩展名只能提示文件类型。请把响应声明的 Content-Type 与实际下载格式对照，确认目标应用能正确打开文件。"
  },
  "csv-markdown-donusturucu": {
    "tr": "Hücredeki dikey çizgi yeni sütun gibi yorumlanabilir. Önizlemede başlık ve veri satırlarının sütun sayılarını eşleştirin.",
    "en": "A vertical bar inside a cell can become a column separator. Count header and data cells in the rendered table.",
    "de": "Ein senkrechter Strich im Text kann eine neue Spalte erzeugen. Zählen Sie Kopf- und Datenzellen in der Vorschau.",
    "zh": "单元格中的竖线可能被解释为列分隔符。转换后检查表头和正文的列数，尤其注意含竖线的商品名称能否完整显示。"
  },
  "tsv-csv-donusturucu": {
    "tr": "Sekmeyle ayrılmış satırdaki boş orta alanı koruyun. CSV dosyasını tekrar açınca son sütun sola kaymamalı.",
    "en": "Keep an empty middle field in a tab-separated row. Reopen the CSV and check that the last column stays aligned.",
    "de": "Erhalten Sie leere Felder zwischen Tabulatoren. Beim Öffnen der CSV darf die letzte Spalte nicht nach links rutschen.",
    "zh": "制表符分隔的记录中，两个连续制表符可能表示空字段。重新打开 CSV 后检查末列是否仍位于正确的表头下方。"
  },
  "sorgu-dizesi-json-donusturucu": {
    "tr": "Boş değer taşıyan parametreyi ve hiç gönderilmeyen anahtarı ayrı deneyin. Filtre varsayılanları bu ayrımdan etkilenebilir.",
    "en": "Try a parameter with an empty value and an absent key separately. Filter defaults can depend on that distinction.",
    "de": "Vergleichen Sie einen leeren Parameter mit einem fehlenden Schlüssel. Filter können dafür andere Vorgaben verwenden.",
    "zh": "分别测试值为空的参数和完全缺失的键。核对接收端默认筛选条件是否变化，尤其注意空字符串与默认值的区别。"
  },
  "metin-ascii-tablo-donusturucu": {
    "tr": "Tabloyu sabit genişlikli yazı tipinde açın. Geniş karakter ve emoji içeren satırlarda sütun sınırlarını ayrıca kontrol edin.",
    "en": "View the table in a monospaced font. Check alignment again on rows containing wide characters or emoji.",
    "de": "Öffnen Sie die Tabelle in einer Festbreitenschrift. Kontrollieren Sie Zeilen mit breiten Zeichen oder Emojis getrennt.",
    "zh": "使用等宽字体查看表格。含中文或表情符号的行可能占用不同的显示宽度，请在实际接收软件中核对列边界。"
  },
  "renk-paleti-donusturucu": {
    "tr": "Dönüştürülen renkleri açık ve koyu zemin üzerinde inceleyin. Benzer görünen iki rengin metin kontrastı farklı olabilir.",
    "en": "Preview colours on light and dark surfaces. Two similar swatches can give quite different text contrast.",
    "de": "Vergleichen Sie die Farben auf hellem und dunklem Grund. Ähnliche Farbtöne können sehr unterschiedliche Lesbarkeit ergeben.",
    "zh": "把转换后的颜色放到浅色和深色背景上分别观察。色块看起来相近，文字可读性可能不同，还需单独核对对比度。"
  },
  "gizli-deger-redaksiyon-planlayici": {
    "tr": "Yapay örnekte başlık ve dipnotu da gözden geçirin. Ana metni temizlemek eklerdeki özel bilgileri kaldırmaz.",
    "en": "Check headings and footnotes in a fictional example. Redacting the body leaves attachments to review separately.",
    "de": "Prüfen Sie im Testtext auch Titel und Fußnoten. Nach der Bearbeitung des Haupttexts bleiben Anlagen separat zu prüfen.",
    "zh": "用虚构示例检查标题、脚注和附件。正文遮盖完成后仍需逐项查看其他位置，避免在文件名或批注中留下私人信息。"
  },
  "takma-adlandirma-haritasi": {
    "tr": "İki kayıttaki aynı kişiye aynı takma ad verilmesini denetleyin. Kimliğe geri dönüş sağlayan eşlemeyi paylaşmayın.",
    "en": "Verify that one person keeps the same alias across records. Keep the lookup that restores identities private.",
    "de": "Prüfen Sie die konsistente Zuordnung in mehreren Datensätzen. Bewahren Sie die Rückzuordnung getrennt und geschützt auf.",
    "zh": "核实同一人在不同记录中使用一致的代号。可以恢复身份的映射表应分开保管，并限制访问该表的人员。"
  },
  "guvenlik-kontrol-listesi-olusturucu": {
    "tr": "Her kontrolü karar verecek bir sorumluya ve incelenebilir bir kayda bağlayın. Kanıtı bulunmayan maddeyi açık bırakın.",
    "en": "Give each control an owner and a verifiable record. Leave the item open until the evidence exists.",
    "de": "Ordnen Sie jeder Kontrolle eine verantwortliche Person und einen Beleg zu. Ohne Nachweis bleibt der Punkt offen.",
    "zh": "为每项检查指定负责人和可核实的记录。缺少证据时保留待处理状态，避免仅凭已勾选的方框认定要求得到满足。"
  },
  "jwt-sure-zaman-cizelgesi": {
    "tr": "Yalnızca yapay zaman değerleri kullanın. nbf öncesinde ve exp anında geçerlilik sınırlarının nasıl değiştiğini inceleyin.",
    "en": "Use synthetic times only. Compare the instant before nbf with the expiry instant exp to check both boundaries.",
    "de": "Verwenden Sie Testzeiten. Vergleichen Sie den Zeitpunkt vor nbf mit dem Ablaufzeitpunkt exp und prüfen Sie beide Grenzen.",
    "zh": "仅使用虚构的时间值。分别查看 nbf 之前和 exp 到达时的状态，确认是否正确理解生效时间和到期时间的边界。"
  },
  "parola-ihlal-hijyeni-kontrolu": {
    "tr": "Gerçek parolanızı girmeyin. Kullanım alışkanlığını incelerken tekrar kullanılan hesapları ve ek doğrulama durumunu ayrı ele alın.",
    "en": "Keep real passwords out of the form. Review reuse across accounts separately from extra sign-in protections.",
    "de": "Geben Sie keine echten Passwörter ein. Prüfen Sie Wiederverwendung und zusätzliche Anmeldefaktoren getrennt.",
    "zh": "不要输入真实密码。检查不同账号是否共用密码，再单独核实额外登录保护是否启用，分别记录需要改进的项目。"
  },
  "gizlilik-bildirimi-bosluk-tarayicisi": {
    "tr": "Bildirimin iletişim ve silme talebi bölümlerini bulun. Bir başlığın varlığı, okuyucunun başvuru yolunu anlayabildiğini göstermez.",
    "en": "Locate the contact and deletion instructions. Check whether a reader can actually find the request channel under each heading.",
    "de": "Suchen Sie Kontakt und Löschhinweise. Prüfen Sie, ob der Weg zur Anfrage aus dem jeweiligen Abschnitt hervorgeht.",
    "zh": "找到联系渠道与删除请求的说明。仅有标题还不够，需要确认读者知道向谁提出申请以及应通过什么途径提交。"
  },
  "kredi-amortisman-tahminleyici": {
    "tr": "İlk ve son taksitte anapara ile faiz payını karşılaştırın. Dosya masrafı ve sigortanın hesaba katılıp katılmadığını inceleyin.",
    "en": "Compare principal and interest in the first and last instalments. Check fees and insurance against the actual loan terms.",
    "de": "Vergleichen Sie Tilgung und Zinsanteil der ersten und letzten Rate. Prüfen Sie Gebühren und Versicherung im Vertrag.",
    "zh": "比较首期与末期还款中的本金和利息。再对照贷款合同查看手续费、保险等成本是否已计入，避免低估总支出。"
  },
  "enflasyon-satin-alma-gucu": {
    "tr": "Fiyatlar %25 artınca 100 birim para önceki dönemin 80 birimi kadar alım gücü taşır. Başlangıç yılını sabit tutun.",
    "en": "If prices rise 25%, 100 buys what 80 bought before. Keep the reference year fixed when comparing estimates.",
    "de": "Steigen Preise um 25 %, entspricht die Kaufkraft von 100 dem früheren Wert von 80. Verwenden Sie dasselbe Basisjahr.",
    "zh": "物价上涨百分之二十五后，今天的一百元相当于原来的八十元购买力。比较不同方案时保持相同的基准年份。"
  },
  "basabas-noktasi-hesaplayici": {
    "tr": "Sabit gider 1.000, birim katkı 40 ise 25 satış gerekir. Katkı sıfırsa daha çok satış sabit gideri kapatmaz.",
    "en": "With fixed costs of 1,000 and contribution of 40 per unit, break-even takes 25 sales. Zero contribution cannot cover fixed costs.",
    "de": "Bei Fixkosten von 1.000 und Stückbeitrag 40 sind 25 Verkäufe nötig. Ein Beitrag von null deckt keine Fixkosten.",
    "zh": "固定成本一千元，每件贡献四十元，需要售出二十五件才能保本。若单件贡献为零，单靠增加销量无法覆盖固定成本。"
  },
  "marj-kar-orani-hesaplayici": {
    "tr": "80’e alınan ürün 100’e satılırsa marj %20, maliyete göre kâr oranı %25 olur. İki hesabın paydası farklıdır.",
    "en": "Buying for 80 and selling for 100 gives a 20% margin and a 25% markup. Compare the denominators.",
    "de": "Einkauf zu 80 und Verkauf zu 100 ergeben 20 % Marge und 25 % Aufschlag. Beachten Sie die unterschiedlichen Bezugsgrößen.",
    "zh": "进价八十元、售价一百元时，利润率按售价算为百分之二十，按成本算为百分之二十五。关键在于两种计算的分母不同。"
  },
  "olasilik-hesaplayici": {
    "tr": "İki olay birlikte gerçekleşebiliyorsa olasılıklarını topladıktan sonra kesişimi bir kez çıkarın. Bağımsızlık varsayımını ayrıca değerlendirin.",
    "en": "If both events can occur, subtract their intersection once from the sum. Check the independence assumption separately.",
    "de": "Können beide Ereignisse eintreten, ziehen Sie die Schnittmenge einmal von der Summe ab. Prüfen Sie Unabhängigkeit gesondert.",
    "zh": "两个事件可能同时发生时，将概率相加后应扣除一次交集。若用乘法估算交集，还要单独检查独立性假设。"
  },
  "orneklem-buyuklugu-tahminleyici": {
    "tr": "Yanıt oranının %50 olması bekleniyorsa 200 tamamlanmış anket için yaklaşık 400 kişiye ulaşmak gerekir. Örneklem yanlılığını ayrıca inceleyin.",
    "en": "At a 50% response rate, 200 completed surveys need about 400 invitations. Examine selection bias separately.",
    "de": "Bei 50 % Rücklauf brauchen Sie für 200 vollständige Antworten etwa 400 Einladungen. Prüfen Sie die Auswahl der Personen.",
    "zh": "预计回复率为百分之五十时，要得到两百份完整问卷，大约需要发出四百份邀请。样本是否具有代表性仍需单独判断。"
  },
  "karar-matrisi": {
    "tr": "En ağır ölçütün ağırlığını biraz azaltın. Kazanan değişiyorsa kararı belirleyen varsayımı sonuçla birlikte kaydedin.",
    "en": "Reduce the largest weight slightly. If the winner changes, document the assumption driving the ranking.",
    "de": "Verringern Sie das größte Gewicht leicht. Wechselt die Reihenfolge, dokumentieren Sie die ausschlaggebende Annahme.",
    "zh": "稍微降低权重最大的指标，再观察第一名是否变化。若排序发生改变，应把影响结论的关键假设与结果一起记录。"
  },
  "smart-hedef-olusturucu": {
    "tr": "“Daha hızlı yanıtla” hedefini süre, başlangıç değeri ve son tarihle tanımlayın. Ölçümün hangi kayıtları kapsadığını belirtin.",
    "en": "Give “reply faster” a starting value, time target and deadline. Specify which requests count toward the measurement.",
    "de": "Ergänzen Sie „schneller antworten“ um Ausgangswert, Zielzeit und Frist. Legen Sie fest, welche Anfragen zählen.",
    "zh": "把“更快回复”改成包含当前用时、目标用时和截止日期的计划。同时说明统计涵盖哪些请求，方便之后复核进度。"
  },
  "gundem-olusturucu": {
    "tr": "Otuz dakikalık toplantıda üç konuya onar dakika verirseniz karar özeti için süre kalmaz. Son beş dakikayı önceden ayırın.",
    "en": "Three ten-minute topics fill a half-hour meeting. Reserve the closing five minutes for decisions before allocating the rest.",
    "de": "Drei Themen zu zehn Minuten füllen eine halbe Stunde. Reservieren Sie vorab fünf Minuten für Beschlüsse.",
    "zh": "半小时会议若安排三个各十分钟的议题，就没有时间汇总决定。先为结尾预留五分钟，再分配其余议题的时间。"
  },
  "vardiya-plani-formatlayici": {
    "tr": "Gece başlayıp ertesi sabah biten vardiyada gün bilgisini ekleyin. Başlangıç ve bitişi yalnızca saat olarak sıralamak yanıltabilir.",
    "en": "Include the date for an overnight shift. Sorting times alone can put its finish before its start.",
    "de": "Geben Sie bei Nachtschichten den Tag mit an. Eine reine Uhrzeitsortierung kann das Ende vor den Beginn setzen.",
    "zh": "夜班从当天晚上延续到次日清晨时，要注明日期。若只按时刻排序，结束时间可能显示在开始时间之前。"
  },
  "kontrol-listesi-duzenleyici": {
    "tr": "Aynı görünen iki kontrolün farklı sahipleri olabilir. Birleştirmeden önce ikisinin de aynı teslim koşulunu doğruladığını okuyun.",
    "en": "Two similar checks may have different owners. Confirm they test the same delivery condition before merging them.",
    "de": "Ähnliche Prüfpunkte können verschiedenen Personen gehören. Vergleichen Sie vor dem Zusammenlegen die Abnahmekriterien.",
    "zh": "两条看似相同的检查项目可能由不同的人负责。合并前应核对验收条件、完成时间和适用对象是否真正一致。"
  },
  "ajan-gorev-ayristirici": {
    "tr": "“Raporu hazırla ve gönder” görevini ayırın. Taslağın tamamlanması dışarıya gönderme yetkisi sağlamaz.",
    "en": "Split “prepare and send the report” into separate steps. A finished draft still needs permission for external delivery.",
    "de": "Teilen Sie „Bericht erstellen und versenden“ auf. Der fertige Entwurf braucht vor dem Versand eine Freigabe.",
    "zh": "把“生成并发送报告”拆成两个步骤。草稿完成后仍需获得对外发送的授权，并核对接收对象与实际发送内容。"
  },
  "baglam-oncelik-planlayici": {
    "tr": "Kısa bir bağlamda hedefi ve değişmez koşulları önce koruyun. Geçmiş konuşmadan çıkardığınız ayrıntının kararı etkileyip etkilemediğini sınayın.",
    "en": "Preserve the goal and hard constraints first. Check whether a detail removed from earlier messages changes the decision.",
    "de": "Sichern Sie zuerst Ziel und feste Vorgaben. Prüfen Sie, ob eine ausgelassene frühere Angabe die Entscheidung ändert.",
    "zh": "上下文空间有限时优先保留目标和硬性条件。删减历史内容后，用同一个问题复测，查看省略的信息是否会改变判断。"
  },
  "halusinasyon-risk-kontrol-listesi": {
    "tr": "“Satışlar iki katına çıktı” ifadesinde dönem, ölçü ve başlangıç verisini arayın. Eksikse iddiayı doğrulanmamış olarak işaretleyin.",
    "en": "For “sales doubled”, look for the period, unit and baseline. Mark the claim unverified if any is missing.",
    "de": "Prüfen Sie bei „Umsatz verdoppelt“ Zeitraum, Einheit und Ausgangswert. Kennzeichnen Sie fehlende Belege.",
    "zh": "看到“销量翻倍”时，先查统计周期、计量单位和起始值。缺少其中任何一项都应标记为待核实，避免直接转述。"
  },
  "rag-kaynak-kalite-puanlayici": {
    "tr": "Güncel ama konu dışı bir kaynak yüksek puan alabilir. Soruyu yanıtlayan pasajın yerini ayrıca not edin.",
    "en": "A recent but unrelated source may score well. Record the exact passage that answers the question.",
    "de": "Auch eine aktuelle, themenfremde Quelle kann gut abschneiden. Halten Sie die tatsächlich relevante Passage fest.",
    "zh": "新近发表但主题无关的材料也可能得分较高。请记录真正回答问题的段落位置，确认它适用于当前问题的范围。"
  },
  "model-karsilastirma-rubrigi": {
    "tr": "Modellere aynı bağlamı ve yanıt sınırını verin. Birinin daha fazla örnek görmesi karşılaştırmayı etkileyebilir.",
    "en": "Give each model the same context and output limit. Extra examples for one candidate can bias the comparison.",
    "de": "Geben Sie allen Modellen denselben Kontext und dieselbe Ausgabelänge. Zusätzliche Beispiele verzerren den Vergleich.",
    "zh": "给不同模型提供相同的上下文和输出限制。若某个模型额外看到了示例，应记录这种差异并重新做公平比较。"
  },
  "paket-manifestosu-denetleyici": {
    "tr": "Bildirilen sürüm aralığıyla kilit dosyasındaki sürümü karşılaştırın. Paket adı tek başına yüklenen sürümü göstermez.",
    "en": "Compare the declared range against the lockfile. A package name alone cannot establish which version was installed.",
    "de": "Vergleichen Sie den Versionsbereich mit der Lockdatei. Der Paketname allein belegt die installierte Version nicht.",
    "zh": "对照清单中的版本范围与锁定文件中的实际版本。仅凭软件包名称无法判断安装的是哪一版，还应核实来源。"
  },
  "npm-script-risk-tarayicisi": {
    "tr": "Otomatik çalışan kurulum adımlarıyla elle başlatılan komutları ayırın. İşaretli bir betiği çalıştırmadan önce görevini doğrulayın.",
    "en": "Separate automatic installation steps from manually invoked commands. Review a flagged script's purpose before running it.",
    "de": "Trennen Sie automatische Installationsschritte von manuellen Befehlen. Prüfen Sie den Zweck markierter Skripte vorab.",
    "zh": "区分安装时自动运行的步骤和手动调用的命令。对标记的脚本先查看用途和执行时机，确认后再决定如何处理。"
  },
  "regex-karmasiklik-on-kontrolu": {
    "tr": "Bir eşleşme uyarısında desenin hangi metinler için yazıldığını kaydedin. Beklenen en uzun girdi için uygulamada süre sınırı belirleyin.",
    "en": "Record the intended input for each flagged pattern. Set an application time limit for the longest expected text.",
    "de": "Dokumentieren Sie den vorgesehenen Text für auffällige Muster. Legen Sie für lange Eingaben eine Zeitgrenze fest.",
    "zh": "出现模式复杂度提示时，先明确它原本要匹配哪种文本。为预期最长输入设置处理上限，并单独复核误报。"
  },
  "dockerfile-guvenlik-on-kontrolu": {
    "tr": "Derleme aşamasıyla çalışan son imajı ayırın. Son aşamada kullanılan hesabı ve gerekli dosyaların kapsamını kontrol edin.",
    "en": "Distinguish build stages from the final image. Review the runtime account and which files remain in the last stage.",
    "de": "Trennen Sie Bauphase und fertiges Image. Prüfen Sie Laufzeitkonto und verbleibende Dateien in der letzten Stufe.",
    "zh": "区分构建阶段与最终运行镜像。检查最后阶段的运行账号和保留文件，确认仅包含程序运行所需的内容。"
  },
  "github-actions-izin-denetleyici": {
    "tr": "Yalnızca test çalıştıran görev ile yayın yapan görevin yetki ihtiyacı farklıdır. Yazma iznini gereken işle sınırlayın.",
    "en": "Tests and deployments need different permissions. Scope write access to the job that actually publishes.",
    "de": "Tests und Veröffentlichung benötigen unterschiedliche Rechte. Begrenzen Sie Schreibzugriff auf den veröffentlichenden Auftrag.",
    "zh": "运行测试和发布版本需要的权限不同。只向确实负责发布的任务授予必要写入权限，并复核其他任务的默认设置。"
  },
  "kaynak-guvenilirlik-matrisi": {
    "tr": "İki haber aynı basın açıklamasına dayanıyorsa bağımsız kanıt sayısı artmaz. Kaynak zincirini ilk kayda kadar izleyin.",
    "en": "Two articles based on one press release provide a single source. Trace both accounts to the earliest record.",
    "de": "Zwei Meldungen aus derselben Pressemitteilung sind nur eine Quelle. Verfolgen Sie beide zum Original zurück.",
    "zh": "两篇新闻若都来自同一份新闻稿，独立来源数量并未增加。沿引用关系追溯最早记录，区分原始材料和转述。"
  },
  "arastirma-sorusu-ayristirici": {
    "tr": "“Uzaktan çalışma verimli mi?” sorusunu ekip, dönem ve çıktı ölçüsüyle daraltın. Saat ve tamamlanan iş farklı ölçülerdir.",
    "en": "Narrow a remote-work question by team, period and outcome. Hours logged and tasks finished measure different things.",
    "de": "Grenzen Sie die Frage nach Team, Zeitraum und Ergebnis ein. Arbeitsstunden und erledigte Aufgaben messen Verschiedenes.",
    "zh": "研究远程办公效率时，限定团队、时段和结果指标。工时与完成任务数衡量的内容不同，应先确定要回答的问题。"
  },
  "kanit-sentez-tablosu": {
    "tr": "Destekleyen ve karşı çıkan bulguların örneklemlerini karşılaştırın. Farklı yaş grupları aynı sonuca doğrudan eklenemeyebilir.",
    "en": "Compare the populations behind supporting and opposing findings. Different age groups may require separate conclusions.",
    "de": "Vergleichen Sie die Gruppen hinter widersprüchlichen Befunden. Verschiedene Altersgruppen brauchen eventuell getrennte Aussagen.",
    "zh": "比较支持与反对结论的研究样本。若年龄范围或观察时长不同，应先分开解释，再判断能否合并为同一结论。"
  },
  "talimat-cakisma-denetleyici": {
    "tr": "“Yalnızca JSON döndür” ile “önce açıkla” aynı yanıtta çatışır. Açıklamayı izin verilen bir alana alıp tekrar sınayın.",
    "en": "“Return only JSON” conflicts with a prose introduction. Put explanations in an allowed field and retest.",
    "de": "„Nur JSON“ widerspricht einer Einleitung außerhalb des Objekts. Prüfen Sie ein zulässiges Erklärfeld.",
    "zh": "“只返回 JSON”和“先用文字解释”可能发生冲突。若结构允许，可以把说明放进指定字段，再检查输出能否直接解析。"
  },
  "few-shot-kapsama-analizoru": {
    "tr": "Örneklerin tümünde adres doluysa eksik adresle de deneyin. Beklenen davranışın soru sormak mı yoksa boş bırakmak mı olduğunu yazın.",
    "en": "If every example includes an address, add one without it. Decide whether to ask for it or leave the field blank.",
    "de": "Fehlt in keinem Beispiel die Adresse, ergänzen Sie einen solchen Fall. Legen Sie Rückfrage oder Leerwert fest.",
    "zh": "若所有示例都带有地址，请增加一个地址缺失的案例。事先明确期望是追问用户还是保留空白，再比较实际答复。"
  },
  "prompt-surum-degisiklik-ozeti": {
    "tr": "İki sürüm arasındaki sayı değişikliklerini özellikle okuyun. 20 sözcük yerine 20 karakter istemek aynı sınırı vermez.",
    "en": "Check units beside changed numbers. Twenty characters and twenty words impose very different limits.",
    "de": "Prüfen Sie die Einheiten geänderter Zahlen. Zwanzig Zeichen und zwanzig Wörter setzen unterschiedliche Grenzen.",
    "zh": "比较提示词版本时，除了数值还要查看旁边的单位。二十个字符与二十个词对应的长度不同，应重新检查验收规则。"
  },
  "degerlendirme-veri-seti-sablonu": {
    "tr": "Aynı isteğin küçük yazım değişikliklerini eğitim ve ölçüm kümelerine dağıtmak sonucu şişirebilir. Aileyi aynı grupta tutun.",
    "en": "Keep small rewrites of one request together. Splitting them across training and evaluation can inflate scores.",
    "de": "Halten Sie Varianten derselben Anfrage zusammen. Eine Verteilung auf Training und Test kann Ergebnisse künstlich erhöhen.",
    "zh": "同一请求的轻微改写应放在同一组。若将相近版本分散到训练集和评估集，可能高估系统处理新问题的能力。"
  },
  "ajan-arac-yetki-matrisi": {
    "tr": "Raporu okumak, değiştirmek ve yayımlamak için ayrı izinler tanımlayın. Yayın adımını insan onayına bağlayın.",
    "en": "Set separate permissions for reading, editing and publishing a report. Require human approval at publication.",
    "de": "Trennen Sie Lesen, Ändern und Veröffentlichen eines Berichts. Verlangen Sie für die Veröffentlichung eine Freigabe.",
    "zh": "分别设置读取、修改和发布报告的权限。将发布环节交给人员确认，避免把可以编辑草稿误解为可以对外发布。"
  },
  "beyaz-alan-gorunurlestirici": {
    "tr": "Sekme ile dört boşluk ekranda aynı görünebilir. Girintiyi değiştirmeden önce dosyanın hangi biçimi beklediğini kontrol edin.",
    "en": "A tab and four spaces can look identical. Check the file's indentation rules before replacing either.",
    "de": "Ein Tabulator und vier Leerzeichen können gleich aussehen. Prüfen Sie vor dem Ersetzen die Einrückungsregeln.",
    "zh": "一个制表符和四个空格可能显示成相同宽度。替换前先确认文件格式对缩进的要求，特别留意行首与行尾的差异。"
  },
  "unicode-benzer-karakter-tarayicisi": {
    "tr": "Benzer görünen harflerin kod noktalarını karşılaştırın. Çok dilli bir kişi adındaki farklı alfabeler tek başına hata göstermez.",
    "en": "Compare code points of similar letters. Multiple scripts in a person's name can be intentional.",
    "de": "Vergleichen Sie die Codepunkte ähnlicher Buchstaben. Mehrere Schriften in einem Namen können beabsichtigt sein.",
    "zh": "对照外观相近字母的码点。多语言姓名本来就可能使用不同文字系统，修改之前应与原始拼写或当事人确认。"
  },
  "satir-sonu-donusturucu": {
    "tr": "LF ile CRLF dönüşümünden sonra son boş satırın korunduğunu kontrol edin. Düzenleyicinin kayıt sırasında yeni satır ekleyebileceğini unutmayın.",
    "en": "After changing LF to CRLF, check the final blank line. Some editors append a newline on save.",
    "de": "Prüfen Sie nach der Umstellung von LF auf CRLF die letzte Leerzeile. Manche Editoren ergänzen beim Speichern einen Umbruch.",
    "zh": "在 LF 和 CRLF 之间转换后，要核对文件末尾的空行。有的编辑器会在保存时添加换行，应比较保存后的实际文件。"
  },
  "paragraf-ana-hat-cikarici": {
    "tr": "Ana hatları tek başına okuyun. Bir paragrafın ilk cümlesi yalnızca önceki bölüme gönderme yapıyorsa ana fikri sonraki cümlede arayın.",
    "en": "Read the outline in isolation. A paragraph that starts with a transition may state its main point in the next sentence.",
    "de": "Lesen Sie die Gliederung für sich. Nach einem einleitenden Übergang steht die Kernaussage oft erst im zweiten Satz.",
    "zh": "单独阅读段落提纲。若开头只是承接前文的过渡句，真正的中心意思可能在第二句，需回到原文确认后再调整提纲。"
  },
  "e-posta-konu-onizleyici": {
    "tr": "Mobil önizlemede konu kesilse bile işlem ve tarih anlaşılmalı. Gönderen adını konu satırında tekrar etmek bu alanı daraltır.",
    "en": "Keep the action and date clear even when mobile previews truncate the subject. Repeating the sender costs space.",
    "de": "Aktion und Datum sollten selbst im gekürzten Betreff verständlich bleiben. Der Absender steht schon in einem eigenen Feld.",
    "zh": "查看手机截短主题后的效果。把动作和日期放在尽早可见的位置，避免重复发件人名称占用主题行的有限空间。"
  },
  "json-anahtar-esleme-donusturucu": {
    "tr": "İki kaynak anahtarı aynı hedefe bağlamadan önce örnek bir kayıtla çakışmayı kontrol edin. Hangi değerin korunacağını belirleyin.",
    "en": "Check a sample record before mapping two source keys to one target. Decide which value should survive a collision.",
    "de": "Prüfen Sie vor einer Zuordnung zweier Schlüssel zum selben Ziel an einem Beispiel, welcher Wert erhalten bleiben soll.",
    "zh": "两个源字段映射到同一目标名称时，先用一条同时含两个字段的记录测试，确认冲突如何处理以及最终保留哪个值。"
  },
  "json-dizi-sirala-filtrele": {
    "tr": "2 ve 10 değerlerini hem metin hem sayı olarak karşılaştırın. Sıralamada 10 önce geliyorsa alan türüne bakın.",
    "en": "Compare 2 and 10 as strings and as numbers. If 10 sorts first, inspect the field type.",
    "de": "Vergleichen Sie 2 und 10 als Text und als Zahl. Steht 10 zuerst, kontrollieren Sie den Feldtyp.",
    "zh": "用文本和数字两种类型分别测试 2 和 10。若 10 排到了 2 前面，应核对字段类型，再检查过滤后剩余的记录数。"
  },
  "csv-pivot-ozeti": {
    "tr": "Aynı ayda 30 ve 50 tutarlı iki işlem için toplam 80, işlem sayısı 2 olur. Hücrede hangi ölçünün yer aldığını okuyun.",
    "en": "For sales of 30 and 50 in one month the sum is 80 and the count is 2. Check which measure the cell shows.",
    "de": "Zwei Buchungen über 30 und 50 ergeben die Summe 80 und die Anzahl 2. Prüfen Sie die Kennzahl der Zelle.",
    "zh": "同一月份有两笔金额为三十和五十的交易，汇总金额是八十，记录数是二。核对单元格使用的汇总方式及对应表头。"
  },
  "csv-uzun-genis-donusturucu": {
    "tr": "Bir müşteri ve ay için iki satır varsa geniş tabloda tek hücre yetmeyebilir. Önce birleştirme kuralına karar verin.",
    "en": "Two rows for one customer and month may compete for a single wide cell. Decide how to aggregate them first.",
    "de": "Zwei Zeilen für denselben Kunden und Monat belegen im Breitformat dieselbe Zelle. Legen Sie vorher die Zusammenfassung fest.",
    "zh": "同一客户在同一月份有两条明细时，宽表中可能只对应一个单元格。先决定如何汇总，并保留可追溯的原始行。"
  },
  "graphql-degisken-dogrulayici": {
    "tr": "Zorunlu bir değişkeni bir kez eksik, bir kez null bırakın. Varsayılan değer ile açıkça gönderilen boş değeri ayırt edin.",
    "en": "Try omitting a required variable and then passing null. Distinguish a default value from an explicit null.",
    "de": "Lassen Sie eine Pflichtvariable einmal weg und senden Sie danach null. Unterscheiden Sie Vorgabe und expliziten Leerwert.",
    "zh": "将必填变量分别省略和显式设为 null，查看两种情况下的提示。存在默认值时，还需核实服务端如何处理显式空值。"
  },
  "http-cache-control-olusturucu": {
    "tr": "no-cache saklanan yanıtı kullanmadan önce doğrulama ister. no-store ise yanıtın saklanmamasını bildirir.",
    "en": "Use no-cache for revalidation before reuse. Use no-store to instruct caches not to store the response.",
    "de": "no-cache verlangt eine Prüfung vor der Wiederverwendung. no-store untersagt die Speicherung der Antwort.",
    "zh": "no-cache 要求再次使用缓存前进行验证。no-store 表示不得存储响应。根据内容是否敏感以及更新频率选择适用指令。"
  },
  "content-disposition-olusturucu": {
    "tr": "Türkçe harfli bir dosya adını iki farklı tarayıcıda indirin. Uzantıyı ve indirilen adın okunabilirliğini kontrol edin.",
    "en": "Download a filename with accented letters in two browsers. Check the extension and spelling after saving.",
    "de": "Testen Sie einen Dateinamen mit Umlauten in zwei Browsern. Kontrollieren Sie die Schreibweise und die Endung.",
    "zh": "用两个浏览器测试包含中文的下载文件名。查看保存后字符是否正确、扩展名是否保留，并检查不支持这些字符时的备用名称。"
  },
  "iso-8601-tarih-inceleyici": {
    "tr": "23.30 UTC’ye iki saat eklediğinizde tarih ertesi güne geçer. Aynı anı karşılaştırmak için önce ofsetleri eşitleyin.",
    "en": "Adding two hours to 23:30 UTC crosses midnight. Align offsets before comparing the two timestamps.",
    "de": "Zwei Stunden nach 23.30 Uhr UTC beginnt der nächste Tag. Vergleichen Sie Zeitstempel mit gleichem Versatz.",
    "zh": "协调世界时 23:30 加两小时会进入次日。对比两个时间戳前先统一时区偏移，确认日期变化后表示的是否仍是同一时刻。"
  },
  "ini-json-donusturucu": {
    "tr": "İki ayrı bölümde aynı adlı ayar bulunabilir. JSON çıktısında her anahtarın doğru bölüm altında kaldığını kontrol edin.",
    "en": "Different sections can share a setting name. Verify that each JSON key remains under the correct section.",
    "de": "Verschiedene Abschnitte können denselben Schlüssel enthalten. Prüfen Sie die Zuordnung im JSON-Ergebnis.",
    "zh": "不同配置节中可以出现同名设置。转换后查看每个键是否仍然位于正确的对象下，并核实相同名称没有相互覆盖。"
  },
  "properties-json-donusturucu": {
    "tr": "Anahtardaki nokta bölüm sınırı da olabilir, adın bir parçası da. Dönüşümden sonra hedef uygulamadaki okuma yolunu deneyin.",
    "en": "A dot may mark a hierarchy or belong to the key. Check the access path used by the target application.",
    "de": "Ein Punkt kann eine Ebene trennen oder zum Schlüssel gehören. Testen Sie den Zugriff in der Zielanwendung.",
    "zh": "键名中的点可能代表层级，也可能只是原名的一部分。核对转换后的实际访问路径，并在目标应用里读取一个示例值。"
  },
  "csv-sabit-genislik-donusturucu": {
    "tr": "Türkçe harflerde karakter ve bayt sayısı farklı olabilir. Alıcı sistemin genişliği hangi birimde ölçtüğünü öğrenin.",
    "en": "Accented letters can take several bytes. Check whether the receiving system measures field width in bytes or characters.",
    "de": "Umlaute können mehrere Bytes belegen. Prüfen Sie, ob das Zielsystem Breiten in Bytes oder Zeichen misst.",
    "zh": "固定宽度字段中的汉字可能占用多个字节。确认接收方按字节、字符还是显示宽度计算，再检查下一列的起始位置。"
  },
  "cookie-ozellik-denetleyici": {
    "tr": "Çerezin ömrünü ve kullanılacağı yolun kapsamını birlikte okuyun. Değer yerine yalnızca yapay örneklerle çalışın.",
    "en": "Review the lifetime and path scope together. Use a dummy cookie value and check the intended browser context.",
    "de": "Prüfen Sie Laufzeit und Pfad gemeinsam. Verwenden Sie einen künstlichen Wert und beachten Sie den Browserkontext.",
    "zh": "同时查看 Cookie 的寿命和路径范围。仅使用虚构值，并结合实际使用场景检查同站策略和安全属性是否符合需要。"
  },
  "cors-politikasi-denetleyici": {
    "tr": "İzinli kökeni şema, alan adı ve port ile eşleştirin. Tarayıcıdaki erişim sonucu sunucudaki hesap yetkisini göstermez.",
    "en": "Match the allowed origin by scheme, host and port. Verify account permissions separately on the server.",
    "de": "Vergleichen Sie Schema, Host und Port des erlaubten Ursprungs. Prüfen Sie Kontorechte zusätzlich auf dem Server.",
    "zh": "核对允许来源的协议、主机和端口。浏览器能读取响应并不代表当前账号具备业务权限，服务端仍需独立核实。"
  },
  "oauth-yonlendirme-uri-denetleyici": {
    "tr": "Kayıtlı dönüş adresinde son eğik çizgiyi ve portu koruyun. Deneme ve canlı ortam adreslerini ayrı listelerde tutun.",
    "en": "Keep the registered callback's port and trailing slash intact. Maintain separate lists for test and production.",
    "de": "Beachten Sie Port und abschließenden Schrägstrich der registrierten Adresse. Trennen Sie Test- und Produktionslisten.",
    "zh": "核对登记回调地址中的端口和结尾斜杠。分别保存测试与正式环境的地址，确认分配给当前应用的是正确版本。"
  },
  "veri-saklama-suresi-planlayici": {
    "tr": "İnceleme tarihini hesaplarken son erişim ile hizmetin bitişini ayırın. Başlangıç olayı değişirse silme tarihi de değişir.",
    "en": "Separate last access from service closure. A different starting event changes the deletion review date.",
    "de": "Unterscheiden Sie letzten Zugriff und Vertragsende. Der Auslöser verändert den Termin der Löschprüfung.",
    "zh": "先区分最后访问日期和服务终止日期。起算事件不同会得出不同的删除复查日期，需对照适用的内部保存规则确认。"
  },
  "anonimlestirme-risk-on-kontrolu": {
    "tr": "Adı görünmeyen bir kayıt, tek kişilik vardiya ve konum bilgisiyle tanınabilir. Seyrek birleşimleri ayrıca inceleyin.",
    "en": "A record without a name may identify someone through a single-person shift and location. Review rare combinations.",
    "de": "Ort und eine allein besetzte Schicht können trotz entferntem Namen auf eine Person hinweisen. Prüfen Sie seltene Kombinationen.",
    "zh": "即便隐藏了姓名，单人值班时段和工作地点的组合仍可能识别个人。应单独检查罕见组合，避免把去掉姓名视为完全匿名。"
  },
  "tanimlayici-istatistik-hesaplayici": {
    "tr": "2, 3 ve 100 değerlerinde ortanca 3, ortalama 35 olur. Farkın tek bir uç değerden geldiğini örnekle inceleyin.",
    "en": "For 2, 3 and 100 the median is 3 and the mean is 35. Check how much one extreme value moves the average.",
    "de": "Bei 2, 3 und 100 liegt der Median bei 3, der Mittelwert bei 35. Vergleichen Sie den Einfluss des Ausreißers.",
    "zh": "数据为二、三、一百时，中位数是三，平均数是三十五。分别查看包含和排除极端值的结果，了解它对平均数的影响。"
  },
  "cagr-hesaplayici": {
    "tr": "100’den 121’e iki yılda çıkış yıllık bileşik %10 artıştır. Tarih sayısı ile geçen dönem sayısını karıştırmayın.",
    "en": "A rise from 100 to 121 over two years compounds at 10% annually. Count elapsed periods between observations.",
    "de": "Von 100 auf 121 in zwei Jahren entspricht 10 % jährlichem Wachstum. Zählen Sie die Zeiträume zwischen den Messungen.",
    "zh": "两年内从一百增长至一百二十一，对应年复合增长率百分之十。应按实际经过的期间数计算，避免把观测点数量当成年数。"
  },
  "roas-roi-hesaplayici": {
    "tr": "Reklam geliri 500 ve harcama 100 ise ROAS beş kattır. Kârlılığı yorumlamak için ürün ve teslim maliyetlerini de inceleyin.",
    "en": "Revenue of 500 from ad spend of 100 gives a ROAS of five. Include fulfilment costs when assessing profit.",
    "de": "Bei Umsatz 500 und Werbeausgaben 100 beträgt der ROAS fünf. Berücksichtigen Sie für den Gewinn auch Lieferkosten.",
    "zh": "广告带来的收入为五百、支出为一百时，广告支出回报倍数为五。判断是否盈利时，还需要考虑商品和履约成本。"
  },
  "abonelik-maliyeti-planlayici": {
    "tr": "Kullanıcı başına aylık 20 birim ödenen dört koltuk yılda 960 birim tutar. Boş koltukları ayrı sayın.",
    "en": "Four seats at 20 each per month cost 960 a year. Identify unused seats before comparing plans.",
    "de": "Vier Plätze zu je 20 im Monat kosten jährlich 960. Zählen Sie ungenutzte Plätze vor dem Tarifvergleich.",
    "zh": "每个席位每月二十元，四个席位一年共九百六十元。比较方案前核对闲置席位，并查看优惠结束后的续费价格。"
  },
  "tarih-ekle-cikar-hesaplayici": {
    "tr": "31 Ocak’a bir ay eklemek ile 30 gün eklemek farklı tarihler verebilir. Ay sonundaki sonucu takvimle karşılaştırın.",
    "en": "One month after 31 January can differ from thirty days later. Verify the result against the month-end calendar.",
    "de": "Ein Monat nach dem 31. Januar kann von dreißig Tagen abweichen. Vergleichen Sie das Ergebnis mit dem Monatsende.",
    "zh": "从一月三十一日开始，加一个月和加三十天可能得到不同日期。请结合月末处理方式和当年是否为闰年核对结果。"
  },
  "pico-arastirma-sorusu-olusturucu": {
    "tr": "SMS hatırlatmasını olağan randevu süreciyle karşılaştırırken sonucu kaçırılan randevu oranı olarak tanımlayın.",
    "en": "When comparing SMS reminders with routine scheduling, define the outcome as the proportion of missed appointments.",
    "de": "Definieren Sie beim Vergleich von SMS und üblicher Terminplanung den Anteil versäumter Termine als Ergebnis.",
    "zh": "比较短信提醒和常规预约流程时，可以把爽约比例设为结果指标。同步注明人群和观察期限，确保两组采用一致口径。"
  },
  "boolean-arama-stratejisi-olusturucu": {
    "tr": "Eş anlamlıları OR ile birleştirin. İki farklı kavram grubunu AND ile bağlayıp her grubun sonuçlara etkisini ayrı sınayın.",
    "en": "Join synonyms with OR and connect concept groups with AND. Check how each block changes search results.",
    "de": "Verbinden Sie Synonyme mit OR und Begriffsgruppen mit AND. Testen Sie den Einfluss jedes Blocks auf die Treffer.",
    "zh": "同义词之间使用 OR，不同概念组之间使用 AND。分别添加条件观察检索结果变化，确认没有误排除仍然相关的资料。"
  },
  "iddia-kanit-boslugu-inceleyici": {
    "tr": "Bir çalışmadaki ilişkiyi neden olarak sunmadan önce yöntemi okuyun. Kanıt yalnızca birlikte değişimi gösteriyorsa iddiayı daraltın.",
    "en": "Check the study design before claiming causation. Narrow the claim when the evidence supports only an association.",
    "de": "Prüfen Sie vor einer Kausalaussage das Studiendesign. Schränken Sie die Aussage bei einem reinen Zusammenhang ein.",
    "zh": "把相关性表述为因果关系之前，先查看研究设计。若证据只能说明两个指标共同变化，应缩小结论范围并注明局限。"
  },
  "kaynak-guncellik-takipcisi": {
    "tr": "Sayfanın güncellenme tarihi ile verinin toplandığı günü ayrı kaydedin. Yeni tarih taşıyan bir yazı eski veriyi aktarıyor olabilir.",
    "en": "Separate publication updates from data collection dates. A recently revised page may still report old figures.",
    "de": "Trennen Sie Aktualisierungsdatum und Datenerhebung. Auch eine neu bearbeitete Seite kann ältere Zahlen enthalten.",
    "zh": "分开记录网页更新日期和实际数据采集日期。即使文章最近修订，其中引用的数字仍可能来自数年前，需要查看原始来源。"
  }
};

import type { Locale } from "./site";

type Case = { tools:string[]; copy:Record<Locale,string[]> };
const cases:Case[] = [
  {
    tools: ["cumle-paragraf-bolucu","cumle-sadelestirici","kapsayici-dil-inceleyici","ton-tutarliligi-inceleyici","baslik-varyasyon-laboratuvari","paragraf-ana-hat-cikarici","cumle-uzunluk-dagilimi","kisaltma-sozluk-cikarici","sade-dil-kontrolu","paragraf-gecis-analizoru","baslik-hiyerarsisi-denetleyici"],
    copy: {
      tr: ["“Başvuru gerçekleştirildikten sonra tarafınıza SMS ile bilgilendirme yapılacaktır.” Bu cümlede kim ne yapıyor? “Başvurunuzu alınca size kısa mesaj göndereceğiz” aynı sözü daha açık veriyor. “Başvurunuzu onayladık” ise anlamı değiştiriyor. Teslim almak ve onay vermek iki ayrı işlem.","Bir arkadaşınıza yalnızca ilk satırı gösterin. Ona göre artık beklemek mi gerekiyor, bir belge daha mı göndermek? Sonraki adımı farklı anladıysa sözcük sayısına bakmadan önce eylemi ve zamanını düzeltin."],
      en: ["“You will be notified by SMS following submission of your application.” Who does what? “We’ll text you when we receive your application” makes the promise clear. “We’ve approved your application” changes it. Receipt and approval are two different events.","Show someone only the first line. Should they wait, or do they still need to send a document? If they infer the wrong next step, fix the action and timing before worrying about word count."],
      de: ["„Nach erfolgter Antragstellung wird eine Benachrichtigung per SMS vorgenommen.“ Wer macht hier eigentlich was? „Sobald Ihr Antrag bei uns eingeht, schicken wir Ihnen eine kurze Nachricht aufs Handy.“ So erkennt man, wer die Nachricht schickt und wann man damit rechnen kann. „Wir bestätigen Ihren Antrag“ klingt ähnlich, kann aber als Zusage verstanden werden. Zwischen Eingang und Bewilligung liegt eine Entscheidung.","Lassen Sie eine andere Person nur die erste Zeile lesen und dann das Handy weglegen. Muss sie noch eine Datei hochladen oder kann sie jetzt warten? Wenn die Antwort von Ihrer Absicht abweicht, prüfen Sie zuerst das Verb und die Zeitangabe. Ein kurzer Satz kann immer noch die falsche Handlung auslösen. Stellen Sie eine Bedingung direkt neben die Handlung, für die sie gilt."],
      zh: ["“提交申请后将通过短信进行通知。”谁通知谁？“我们收到申请后会给您发短信”更清楚。“申请已获批准”则改变了含义。收到申请和批准申请是两件事。","让别人只读第一行。他认为应该等待还是继续上传文件？如果回答和预期不同，先改动作和时间，再考虑句子长短。"],
    }
  },
  {
    tools: ["prompt-varsayim-haritasi","prompt-varyasyon-laboratuvari","prompt-surum-degisiklik-ozeti","baglam-oncelik-planlayici","prompt-degisken-tip-denetleyici","prompt-cikti-belirlilik-denetleyici","prompt-ornek-denge-analizoru","prompt-bagimlilik-grafi-cikarici","prompt-rubrik-puanlayici","prompt-tutarlilik-senaryo-testi"],
    copy: {
      tr: ["“Teslimat gününü yaz” isteğini üç notla deneyin. İlkinde “Salı”, ikincisinde “Salı olabilir”, üçüncüsünde “Henüz belli değil” yazsın. Üç yanıtın da Salı olması tutarlılık gibi görünebilir. Oysa ikinci not olasılık, sonuncusu bilgi eksikliği bildiriyor.","Gün ve kesinlik için ayrı alan isteyin. Örneğin ikinci yanıt “Salı, tahmini” olmalı. Ardından yalnızca “olabilir” sözcüğünü silip yeniden deneyin. Gün sabit kalırken kesinlik değişmelidir. Deney sırasında kaynak metnin başka bir bölümünü değiştirirseniz farkın nedenini ayıramazsınız."],
      en: ["Try “Give the delivery day” with three notes. One says “Tuesday”, one “Possibly Tuesday”, the last “Undecided”. Three identical answers may look consistent. The second note expresses uncertainty and the last one gives no day at all.","Ask for separate day and certainty fields. Expect “Tuesday, tentative” for the second. Remove only “possibly” and repeat. The day should stay the same while certainty changes. If you also edit the source elsewhere you lose the ability to isolate the cause."],
      de: ["Probieren Sie die Aufgabe „Nenne den Liefertag“ mit drei kurzen Mitteilungen aus. In der ersten steht „Dienstag“, in der zweiten „vielleicht Dienstag“ und in der dritten „noch offen“. Drei identische Antworten sehen zunächst verlässlich aus. Tatsächlich enthält nur eine der drei Nachrichten eine eindeutige Zusage. Die zweite beschreibt eine Möglichkeit und die dritte enthält überhaupt keinen Tag.","Bitten Sie zusätzlich um ein Feld für die Verbindlichkeit. Schreiben Sie vor dem Vergleich auf, welche Kombination Sie erwarten. Bei der zweiten Nachricht wäre das „Dienstag, vorläufig“. Streichen Sie jetzt nur „vielleicht“ aus der Eingabe. Der Tag muss gleich bleiben, während sich die Verbindlichkeit ändert. Ein leeres Datumsfeld im dritten Fall ist sinnvoller als ein aus der vorigen Zeile übernommener Wochentag."],
      zh: ["用三条便笺测试“写出送货日期”。第一条写“周二”，第二条写“可能周二”，第三条写“未定”。三个回答一致看似稳定，其实只有第一条确定了日期。","分别要求日期和确定性。第二条应为“周二，暂定”。只删除“可能”再试，日期应相同，确定性应改变。第三条应留空，不能沿用上一条的日期。"],
    }
  },
  {
    tools: ["toplanti-notu-yapilandirici","smart-hedef-olusturucu","gundem-olusturucu","vardiya-plani-formatlayici","toplanti-maliyeti-hesaplayici","vardiya-kapsama-hesaplayici","zaman-bloklama-plani","pomodoro-oturum-planlayici","etkinlik-kontrol-listesi-olusturucu"],
    copy: {
      tr: ["Saat dokuzda başlayıp on birde çıkmanız gerekiyor. Dört kez 25 dakika çalışmak 100 dakika sürer. Aradaki üç kısa mola 15 dakika daha alır. Son oturum 10.55’te biter. Çıkmadan dosyaları göndermek için sadece beş dakikanız kalır.","Ekip arkadaşınız son 20 dakikada dosyayı okuyacaksa planı geriye doğru kurun. İlk taslağı 10.40’ta teslim edeceğinizi yazın. Son okuma sürerken metni değiştirmeyin. İki ayrı kopya dolaşırsa kişinin hangi sürümü okuduğunu anlamak, ayırdığınız beş dakikayı tek başına tüketebilir."],
      en: ["You start at nine and must leave at eleven. Four 25-minute sessions take 100 minutes. The three short breaks add 15 minutes. You finish at 10:55, leaving only five minutes to send your files.","If a colleague needs the last 20 minutes for review, plan backwards. Hand over the draft at 10:40. Freeze that copy while it is being read. If two versions circulate, identifying the reviewed file alone can take your last five minutes."],
      de: ["Sie beginnen um neun und müssen um elf aus dem Haus. Vier Arbeitsphasen zu je 25 Minuten ergeben zusammen 100 Minuten. Dazu kommen die drei Pausen von je fünf Minuten zwischen den Arbeitsphasen. Die letzte Arbeitsphase endet um 10.55 Uhr. Zum Speichern, Versenden und Schließen der Dateien bleiben noch genau fünf Minuten.","Soll eine Kollegin in den letzten zwanzig Minuten noch gegenlesen, planen Sie rückwärts. Um 10.40 Uhr braucht sie eine lesbare Fassung. Arbeiten Sie während der Prüfung an einer zweiten Kopie weiter, ist hinterher unklar, welche Fassung geprüft wurde. Vereinbaren Sie deshalb vorher eine gemeinsame Datei und eine Uhrzeit für die Übergabe. Die Zeit für die Prüfung gehört zur Aufgabe, auch wenn Sie selbst in diesen Minuten nichts tippen."],
      zh: ["九点开始，十一点要出门。四轮各25分钟，共100分钟，加上中间三次各5分钟的休息，10点55分结束。只剩5分钟保存和发送文件。","如果同事需要最后20分钟审阅，就要倒推时间。10点40分交出初稿，审阅时先停止改动，否则仅确认同事看的是哪一版就可能耗尽最后5分钟。"],
    }
  },
  {
    tools: ["atif-yer-tutucu-denetleyici","halusinasyon-risk-kontrol-listesi","rag-kaynak-kalite-puanlayici","kaynak-guvenilirlik-matrisi","arastirma-sorusu-ayristirici","kanit-sentez-tablosu","pico-arastirma-sorusu-olusturucu","boolean-arama-stratejisi-olusturucu","kaynak-guncellik-takipcisi","literatur-eleme-karar-gunlugu","icerik-guncellik-portfoyu-planlayici"],
    copy: {
      tr: ["“Katılım iki katına çıktı” haberinin kaynağında geçen yıl 30 kişiden 6’sı, bu yıl 80 kişiden 12’si kayıt olmuş. Kayıt sayısı gerçekten ikiye katlanmış. Kayıt oranı ise yüzde 20’den yüzde 15’e düşmüş. Haberi hangi soruya yanıt olarak kullanıyorsunuz?","Salon için sandalye ayıran kişi sayı, davetin işe yarayıp yaramadığını inceleyen kişi oran arar. İkisi de kaç kişinin gerçekten geldiğini henüz bilmiyor. Kaynağın hangi sütunu ölçtüğünü kaydedin. Aynı duyuruyu aktaran üç haber tek gözleme dayanır."],
      en: ["“Participation doubled” refers to 6 signups among 30 invitees last year and 12 among 80 this year. The count doubled, but the rate fell from 20% to 15%. Which question are you trying to answer with that headline?","Someone arranging chairs needs a count. Someone reviewing the invitation may want a rate. Neither knows actual attendance yet. Record which column the source measured. Three reports quoting the same announcement still describe a single observation."],
      de: ["„Die Teilnahme hat sich verdoppelt“ steht über einer Meldung. Im Vorjahr meldeten sich sechs von dreißig eingeladenen Personen an, in diesem Jahr zwölf von achtzig. Die Zahl der Anmeldungen hat sich tatsächlich verdoppelt. Der Anteil unter den Eingeladenen ist hingegen von zwanzig auf fünfzehn Prozent gesunken. Welche der beiden Größen brauchen Sie für Ihre Frage?","Für die Zahl der Stühle ist die absolute Zahl interessant. Wer die Einladung überarbeiten will, schaut eher auf die Quote. Wie viele Menschen tatsächlich erschienen sind, weiß noch niemand. Halten Sie in Ihren Notizen fest, ob der Bericht Anmeldungen oder anwesende Personen gezählt hat. Verweisen drei Zeitungen auf dieselbe Mitteilung, haben Sie nach wie vor nur eine Beobachtung. Suchen Sie für die Anwesenheit nach einer getrennten Auswertung nach dem Termin."],
      zh: ["“参与翻倍”的原始数据是去年邀请30人、报名6人，今年邀请80人、报名12人。报名人数确实翻倍，但报名率从20%降至15%。你的问题需要哪一个数字？","安排座位要看人数，评估邀请效果可能需要比例。两者都不能证明实际到场人数。记下来源测量的是报名还是出席。三篇报道转发同一则公告仍只有一次观察。"],
    }
  },
  {
    tools: ["gizlilik-bildirimi-bosluk-tarayicisi","veri-saklama-suresi-planlayici","gizlilik-risk-kaydi-olusturucu","veri-minimizasyonu-karar-matrisi","riza-kaydi-sablonu","dpia-on-eleme-sihirbazi","redaksiyon-tutarlilik-denetleyici","veri-siniflandirma-etiketleyici","ihlal-bildirim-zaman-cizelgesi","cerez-envanteri-risk-siniflandirici"],
    copy: {
      tr: ["Bir atölyeye katılanlara saat değişikliğini bildirmek için e-posta toplandığını düşünün. Toplantı bitince aynı adresleri aylık bülten listesine kopyalamak, ilk bildirimin kapsamını değiştirir. Formu dolduran kişinin hangi ifadeyi gördüğünü ve hangi seçimi yaptığını ayırt edebiliyor musunuz?","Bir deneme adresini kayıt formundan dışa aktarılan tabloya kadar izleyin. Formdan çıkarılan alan eski bir indirmede kalabilir. Ortak klasörü ve e-posta ekini de kontrol edin. Her kopya için kimin erişebildiğini ve hangi olay üzerine silineceğini yazın. Denemede gerçek katılımcı bilgisi kullanmayın."],
      en: ["A workshop collects email addresses to announce schedule changes. Copying them to a monthly newsletter changes the purpose. Can you establish which wording a participant saw and which option they selected?","Follow a fictional address from the form to the exported spreadsheet. Removing a field from the form leaves old downloads intact. Check shared folders and attachments too. For each copy identify who can read it and what event triggers removal. Use invented details throughout."],
      de: ["Bei der Anmeldung zu einem Kurs bittet ein Verein um eine Adresse, um kurzfristige Änderungen der Uhrzeit mitzuteilen. Nach dem Kurs soll die Liste für einen monatlichen Rundbrief verwendet werden. Das ist ein anderer Zweck. Können Sie noch feststellen, welcher Hinweis auf dem Formular stand, als sich eine bestimmte Person anmeldete? Wurde der Rundbrief getrennt angeboten?","Verfolgen Sie eine erfundene Adresse vom Formular bis zur exportierten Teilnehmerliste. Ein gelöschtes Feld verschwindet aus dem aktuellen Formular, kann aber in einem früheren Download noch vorhanden sein. Prüfen Sie auch Kopien in gemeinsam genutzten Ordnern und Anhänge alter Nachrichten. Notieren Sie für jede Kopie, wer Zugriff hat und welches Ereignis eine Löschung auslösen soll. Den Test können Sie mit einem eigenen leeren Formular durchführen. Echte Adressen der Teilnehmer brauchen Sie dafür nicht."],
      zh: ["工作坊收集邮箱用来通知时间变更。活动结束后把地址复制到每月简报列表，目的已经改变。能否确认报名者当时看到了哪一版说明、选择了什么？","用虚构地址走一遍从表单到导出表格的流程。表单中删除的字段仍可能出现在旧下载、共享文件夹和邮件附件里。逐份记录谁可以读取、何时清理。测试无需真实参加者的信息。"],
    }
  },
  {
    tools: ["yatirim-getiri-simulatoru","kredi-odeme-hesaplayici","bilesik-faiz-hesaplayici","birikim-hedefi-planlayici","kredi-amortisman-tahminleyici","enflasyon-satin-alma-gucu","basabas-noktasi-hesaplayici","marj-kar-orani-hesaplayici","maas-saatlik-ucret-donusturucu","abonelik-maliyeti-planlayici"],
    copy: {
      tr: ["100 liralık bir hizmet için her ay 10 lira ödediğinizde on ay sonunda tutarlar eşitlenir. Kullanmayacağınız ayları duraklatabiliyorsanız karşılaştırmayı takvim ayıyla yapmak yanıltır. Yalnızca altı ay kullanacaksanız aylık seçenek 60 lira tutar.","İlk ödeme ve son ödeme gününü ayrı yazın. İlk ayın bugün ödenmesi ile ilk ödemenin ay sonunda yapılması toplam aynı olsa bile ilk gün gereken parayı değiştirir."],
      en: ["At 10 per month a subscription matches a one-time price of 100 after ten months. If you can pause it, calendar months can mislead. Six active months would only cost 60.","Write down the first and last payment dates. Paying the first instalment today instead of at month end changes the money needed today even when the total stays constant."],
      de: ["Ein einmaliger Preis von 100 Euro entspricht zehn Monatsraten zu je zehn Euro. Darf der Vertrag zwischendurch pausieren, zählen die tatsächlich bezahlten Monate. Bei sechs Monaten Nutzung wären das nur sechzig Euro. Prüfen Sie deshalb, ob Ihr Vergleich von einer Pause oder von zwölf ununterbrochen bezahlten Monaten ausgeht.","Schreiben Sie das Datum der ersten und der letzten Zahlung getrennt auf. Ob die erste Rate heute oder erst am Monatsende fällig ist, ändert den Betrag, den Sie heute bereithalten müssen."],
      zh: ["一次付100与每月付10在第十个月相等。若允许暂停，应比较实际付费月份。只用六个月时月付合计60。","分别写下首笔和末笔日期。即使总额相同，首笔今天付或月底付，今天需要准备的金额也不同。"],
    }
  },
  {
    tools: ["paket-birim-maliyet-karsilastirici","calisma-ucreti-esdegerlik-hesaplayici","nakit-pisti-hesaplayici","stok-yeniden-siparis-hesaplayici"],
    copy: {
      tr: ["Bir atölye her gün 20 kutu tüketiyor. Tedarikçi beş gün sonra teslim ediyorsa beklerken 100 kutu kullanılacak. Otuz kutuyu yedekte tutmak için eldeki kullanılabilir stok 130’a indiğinde sipariş vermek gerekir. Bu sayı sipariş miktarını söylemez.","Büyük pakette 200 kutu 300 lira, küçük pakette 80 kutu 136 lira. Bir kutu için 1,50 yerine 1,70 ödemek ilk bakışta pahalı. Ancak 200 kutunun yalnızca 150’si kullanılabilirse kullanılan kutu başına maliyet 2 liraya çıkar. Faturayı ödemek için gereken süreyi hesaplarken de brüt ücretle harcanabilir ücreti karıştırmayın."],
      en: ["A workshop uses 20 boxes a day. Five days of delivery time consumes 100 boxes. With a reserve of 30, reorder when usable stock falls to 130. This figure does not tell you how many to buy.","A pack of 200 costs 300 and a pack of 80 costs 136. Paying 1.70 rather than 1.50 per box looks expensive. If only 150 of the larger pack are usable, each usable box actually costs 2. When translating the invoice into hours of work, distinguish gross from spendable pay."],
      de: ["In einer Werkstatt werden täglich zwanzig Schachteln verbraucht. Vom Bestellen bis zur Lieferung vergehen fünf Tage. Währenddessen braucht die Werkstatt hundert Schachteln. Wenn dreißig als Reserve bleiben sollen, muss die Bestellung bei einem verfügbaren Bestand von 130 ausgelöst werden. Wie viele Schachteln bestellt werden sollen, lässt sich aus dieser Zahl allein noch nicht ablesen.","Das große Paket enthält zweihundert Schachteln für dreihundert Euro. Das kleine enthält achtzig für 136 Euro. Auf den ersten Blick kostet eine Schachtel im kleinen Paket zwanzig Cent mehr. Lassen sich aus dem großen Paket aber nur 150 Stück verwenden, steigt der Preis pro nutzbarer Schachtel auf zwei Euro. Rechnen Sie außerdem einmal durch, wie viel Geld unmittelbar nach der Bestellung noch für die übrigen Ausgaben zur Verfügung steht. Bei fünfzehn Euro verfügbarem Stundenlohn entspricht allein der große Einkauf zwanzig Arbeitsstunden. Erst mit diesem Vergleich wird sichtbar, wie viel Spielraum die Bestellung kostet."],
      zh: ["车间每天用20个盒子，交货需要5天，等待期间用掉100个。想保留30个备用，库存降到130就要订货。这并不代表应买130个。","大包200个卖300，小包80个卖136。小包单价1.70似乎高于大包的1.50，但大包若只能用150个，实际每个成本为2。换算工时时，注意区分税前工资和实际可支配收入。"],
    }
  },
  {
    tools: ["sql-bicimlendirici-analizoru","csv-sutun-profilleyici","csv-birlestirme-simulatoru","e-posta-listesi-temizleyici","csv-pivot-ozeti","csv-sutun-yeniden-adlandirici","csv-ayirac-tespit-araci","sql-parametre-listesi-olusturucu","csv-eksik-veri-deseni-analizoru","csv-satir-fark-uzlastirici"],
    copy: {
      tr: ["Üye numarası 007 olan kişi pazartesi ve salı iki ayrı derse katılmış. Üye numarasına göre tekrarları silerseniz bir ders kaybolur. Önce her satırın kişiyi mi, katılımı mı gösterdiğini belirleyin. E-posta adresini tekilleştirmek için yapacağınız işlem katılım tablosu için doğru olmayabilir.","“007;Pazartesi;12,50” satırındaki son virgül ondalık işaretidir. Üç sütun bekleyin ve ilkini metin olarak alın. Aynı kayıt iki kez içe aktarıldıysa tarih ve üye numarasına ek olarak sınıfı da karşılaştırın. Aynı gün iki farklı sınıfa girilmiş olabilir."],
      en: ["Member 007 attended two classes on different days. Removing duplicates by member ID loses a class. Decide whether each row represents a person or a visit. Deduplicating a mailing list and counting visits require different keys.","In “007;Monday;12,50” the comma is decimal punctuation. Expect three columns and import the first as text. If the row appears twice, compare the class as well as the date and ID. Two classes can take place on the same day."],
      de: ["Mitglied 007 war am Montag und am Dienstag im Kurs. Wer die Zeilen allein nach Mitgliedsnummer zusammenfasst, verliert einen Besuch. Klären Sie vor dem Import, ob jede Zeile für eine Person oder für eine Teilnahme steht. Für eine Rundmail brauchen Sie vielleicht eine Adresse pro Person, für die Auslastung des Raums aber jeden einzelnen Besuch.","Bei „007;Montag;12,50“ gehört das Komma zum Betrag. Wählen Sie das Semikolon als Trenner und lesen Sie die erste Spalte als Text ein. Kontrollieren Sie, ob die Vorschau drei Felder zeigt und die Nullen vor der Sieben erhalten bleiben. Suchen Sie anschließend nach dem zweiten Besuch. Möglicherweise hat dieselbe Person sogar am selben Tag zwei verschiedene Kurse besucht. Dann gehört auch der Kurs zur Kennung des Besuchs. In einer Abfrage müssen die Werte in derselben Reihenfolge übergeben werden, in der die Platzhalter stehen."],
      zh: ["编号007的会员周一和周二都上了课。按会员编号去重会丢掉一次出席记录。先明确一行表示一个人还是一次出席。邮件名单与出席统计需要不同的键。","“007;周一;12,50”中的逗号是小数符号。应有三列，第一列按文本导入。若记录出现两次，除日期和编号外还要核对课程，同一天可能有两节不同的课。"],
    }
  },
  {
    tools: ["env-dosyasi-denetleyici","semver-karsilastirici","guvenlik-kontrol-listesi-olusturucu","paket-manifestosu-denetleyici","npm-script-risk-tarayicisi","dockerfile-guvenlik-on-kontrolu","github-actions-izin-denetleyici","paket-adi-benzerlik-tarayicisi","ssh-yetkili-anahtar-inceleyici","pem-blok-inceleyici","git-diff-sir-tarayicisi","api-anahtari-format-on-kontrolu"],
    copy: {
      tr: ["Bir proje klasörünü paylaşmadan önce dağıtılacak arşivi boş bir klasörde açın. Kısa bir dosya listesi hazırlayın. Ayar örneği ile gerçek ortam dosyasının adları birbirine çok benzer. Projeyi çalıştırmadan da bu farkı görebilirsiniz.","Başkasıyla değerlendirme yapacaksanız yalnızca dosya adını ve sorunlu alanın adını verin. Özel anahtarları veya erişim değerlerini ekran görüntüsüne almayın. Belgelerdeki sürüm ile paketin içindeki sürüm uyuşmuyorsa hangi kopyanın incelendiği belirsiz kalır."],
      en: ["Open the archive in an empty folder before sharing a project. List the files. An example configuration and a live settings file can have very similar names. You can spot that difference without running the project.","Share only a filename and field name when requesting a review. Keep private keys and access values out of screenshots. If the version in the notes differs from the packaged version, the reviewed copy is unclear."],
      de: ["Öffnen Sie das vorgesehene Archiv in einem leeren Verzeichnis. Vergleichen Sie die enthaltenen Dateien mit dem, was Sie tatsächlich weitergeben möchten. Die Beispieldatei für Einstellungen und die Datei mit den wirklichen Werten unterscheiden sich manchmal nur durch einen kurzen Zusatz im Namen. Für diesen Vergleich brauchen Sie das Projekt nicht zu starten.","Für eine Rückfrage genügen meist der Dateiname und die Bezeichnung des Feldes. Lassen Sie Zugangsdaten und private Schlüssel aus Bildschirmfotos heraus. Vergleichen Sie auch die Versionsnummer in der Anleitung mit der im Paket. Stimmen die Nummern nicht überein, kann eine zweite Person Ihre Beobachtung vielleicht nicht nachvollziehen. Bewahren Sie die Liste zusammen mit der Bezeichnung der geprüften Ausgabe auf."],
      zh: ["分享项目前，把压缩包解到空目录，核对文件清单。示例配置和实际配置文件可能只差几个字符。无需运行项目也能发现差异。","请求复核时通常只需提供文件名和字段名。截图不要包含访问凭据或私钥。若说明书和包中的版本不同，他人可能无法复现你的观察。"],
    }
  },
  {
    tools: ["json-patch-olusturucu","json-anahtar-esleme-donusturucu","json-ornek-veri-uretici","ndjson-toplu-dogrulayici","json-nesne-birlestirme-stratejisi","json-dizi-sayfalama-planlayici","graphql-islem-envanteri","http-link-basligi-ayristirici","veri-alani-sozlugu-olusturucu"],
    copy: {
      tr: ["Adres defterinde “kat” alanı üç farklı şekilde gelebilir. Eski kayıtta alan hiç yoktur. İkinci kayıtta boş bırakılmıştır. Üçüncü kayıtta ise 0 yazılıdır. Sıfırı eksik bilgi saymak giriş katındaki kişilerin adresini değiştirir.","Üç kaydı ayrı ayrı kaydedip tekrar açın. Bir değişiklikte alan gönderilmediyse önceki değerin korunmasını mı bekliyorsunuz? Alanı silmek isteyen kişi ne göndermeli? Bu iki soruya yanıt vermeden tek bir örnekten bütün kayıtlar için kural çıkarmayın."],
      en: ["The floor field in an address book may be absent, blank or zero. Treating zero as missing changes the addresses of people living on the ground floor.","Save and reopen each record. If an update omits a field, should the old value survive? What would a user send to erase it? Answer both before deriving a rule from a single example."],
      de: ["In einem Adressbuch gibt es ein Feld für das Stockwerk. In alten Einträgen fehlt es vollständig. In neueren Einträgen hat jemand das Feld leer gelassen oder die Zahl Null eingetragen. Wer Null wie einen fehlenden Wert behandelt, verändert die Anschrift von Menschen, die im Erdgeschoss wohnen. Das fällt bei einem bloßen Vergleich der Anzahl von Adressen nicht auf.","Speichern Sie je einen Eintrag pro Variante und öffnen Sie alle drei erneut. Was geschieht, wenn eine Änderung nur die Straße enthält? Soll die bisherige Etage dann erhalten bleiben? Überlegen Sie auch, wie jemand eine irrtümliche Angabe ausdrücklich entfernen kann. Schreiben Sie die Antworten mit einem Beispiel in die Feldbeschreibung. Prüfen Sie den letzten Eintrag auch dann, wenn er auf einer neuen Ergebnisseite erscheint. Ein Wechsel der Seite darf seine Bedeutung nicht ändern."],
      zh: ["地址簿中楼层字段可能不存在、为空或为零。把零当成缺失值会改变住在底层的人的地址。","分别保存并重新打开三条记录。更新中省略字段时，旧值要保留吗？用户需要怎样明确清除错误值？回答这两个问题后再决定转换规则。"],
    }
  },
  {
    tools: ["api-sayfalama-planlayici","http-durum-kodu-gezgini","jwt-sure-zaman-cizelgesi","cookie-ozellik-denetleyici","oauth-yonlendirme-uri-denetleyici","etag-karsilastirici","jwt-claim-politikasi-denetleyici","http-vary-cache-anahtari-denetleyici","api-oran-siniri-kapasite-planlayici","api-hata-zarfi-dogrulayici","kuyruk-kapasite-planlayici"],
    copy: {
      tr: ["Bir oturum açıkken hazırladığınız listedeki ilk 25 satırı görüyorsunuz. İkinci sayfa boş dönüyor. Bunu listenin sonu olarak yorumlamadan önce isteğin sonucunu inceleyin. Süresi dolan oturumla gelen hata ile gerçekten boş olan bir liste aynı ekranda benzer görünebilir.","Sahte verili bir denemede 26 kayıt oluşturun. İkinci sayfada yalnızca son kayıt görünmeli. Oturum kapandığında ise boş sonuç yazmak yerine yeniden giriş istenmeli. Sekmeyi yenilediğinizde ilk sayfanın önbellekten tekrar gösterilmediğini son kaydın kimliğiyle kontrol edin."],
      en: ["You see the first 25 rows of a list. The next page looks empty. Check the request status before assuming the list ends here. An expired session and an empty response can look identical on screen.","Try 26 fictional entries. Page two should show the last one. When signed out, expect a sign-in request. Reload and check the last ID to make sure the first page was not served again from cache."],
      de: ["Sie sehen die ersten 25 Einträge einer Liste. Nach dem Wechsel zur nächsten Seite bleibt der Bildschirm leer. Prüfen Sie zunächst, ob die zweite Anfrage erfolgreich abgeschlossen wurde. Ein abgelaufener Zugang kann in der Oberfläche genauso aussehen wie das Ende der Liste. Die Anwendung sollte in beiden Fällen unterschiedliche Meldungen anzeigen.","Legen Sie für den Versuch 26 erfundene Einträge an. Bei einer Seitengröße von 25 muss auf der zweiten Seite genau der letzte Eintrag erscheinen. Notieren Sie dessen Kennung. Wiederholen Sie den Versuch nach der Abmeldung und achten Sie darauf, ob eine erneute Anmeldung verlangt wird. Prüfen Sie nach der Rückkehr auch die Kennung. Eine gespeicherte Antwort von der ersten Seite würde sonst leicht als neues Ergebnis durchgehen. Für die Fehlersuche reichen Zeitpunkt, Seitennummer und Status. Zugangsdaten gehören nicht in die Notizen."],
      zh: ["列表第一页有25行，翻页后却空白。先看请求是否成功。会话过期和空列表在界面上可能看起来相同。","用26条虚构记录测试，第二页应只显示最后一条。退出后应要求重新登录。刷新并核对最后一条的编号，确认没有重复显示缓存中的第一页。"],
    }
  },
  {
    tools: ["renk-kontrast-denetleyici","baslik-hiyerarsisi-denetleyici","csv-html-tablo-donusturucu","markdown-baglanti-butunluk-denetleyici","aria-erisebilir-ad-envanteri","html-dil-baslik-yapisi-denetleyici","css-z-index-katman-haritasi","ozellik-bayragi-yayin-planlayici","dokunma-hedefi-boyut-denetleyici","adr-karar-kaydi-olusturucu"],
    copy: {
      tr: ["Bir rezervasyon sayfasında “Devam” düğmesini değiştirdiğinizi düşünün. Eski sürümde düğme gri, yeni sürümde mavi. Hangisinin daha iyi olduğunu anlamak için yalnızca tıklamaları sayarsanız yanlışlıkla ikinci kez dokunanları da başarı sayarsınız.","Formu bir kez dar ekranda, bir kez klavyeyle tamamlayın. Odak düğmeye gelince etiketi okuyabiliyor musunuz? Hata mesajından sonra hangi alana döneceğiniz belli mi? Önceki sürüme dönerseniz yarım kalmış başvurunun korunup korunmadığına bakın."],
      en: ["A booking page changes its Continue button from grey to blue. Counting clicks alone treats accidental second taps as successes.","Finish once on a narrow screen and once with a keyboard. Can you read the focused label? Does the error message identify where to go back? Check whether the unfinished booking survives a return to the previous version."],
      de: ["Auf einer Buchungsseite erhält die Schaltfläche „Weiter“ eine neue Farbe. Bisher war sie grau, jetzt ist sie blau. Wenn Sie nur die Klicks zählen, erscheint auch ein versehentlicher zweiter Klick als Erfolg. Prüfen Sie, ob die Person die nächste Seite erreicht und ihre bisherige Auswahl dort noch sieht.","Schließen Sie die Buchung einmal auf einem schmalen Bildschirm und einmal nur mit der Tastatur ab. Ist die Beschriftung bei sichtbarem Fokus lesbar? Finden Sie nach einer Fehlermeldung das betroffene Feld wieder? Wenn Sie zur früheren Ansicht zurückkehren, kontrollieren Sie, ob die unvollständige Buchung noch vorhanden ist."],
      zh: ["预订页面把“继续”按钮从灰色改成蓝色。只统计点击，会把误触两次也算作成功。","分别用窄屏和键盘完成一次。获得焦点时能否读清标签？报错后是否知道要回到哪个字段？切回旧版后再确认未完成的预订是否保留。"],
    }
  },
  {
    tools: ["gizli-deger-redaksiyon-planlayici","takma-adlandirma-haritasi","checksum-karsilastirici","base32-kodlayici","hex-metin-donusturucu","roma-rakami-donusturucu","buyuk-tamsayi-taban-donusturucu","ical-etkinlik-olusturucu","vcard-kisi-karti-olusturucu"],
    copy: {
      tr: ["Bir kopyada isimler kaldırılmış ama dosya adında kişinin adı kalmış olabilir. İçerik kontrolü ile dosyanın birebir aynı olup olmadığını kontrol etmek farklı soruları yanıtlar. Sadece satır sonunu değiştirmek bile aynı görünen iki metnin baytlarını değiştirebilir.","Aktarım için uydurma bir isim, İstanbul sözcüğü ve 0042 koduyla küçük bir deneme oluşturun. İkinci cihazda yeniden açın. Büyük İ harfi, baştaki sıfırlar ve alanların sırası korunmuş mu? Sadece ekranda bir onay işareti görmek bu ayrıntıların korunduğunu göstermez."],
      en: ["A copy may omit names but reveal one in the filename. Comparing visible text and checking identical bytes answer different questions. Even a line ending can change the bytes without changing the appearance.","Use a fictional name, the word İstanbul and code 0042 for a transfer test. Reopen on the receiving device and check the dotted capital I, initial zeros and field order."],
      de: ["Ein Name wurde aus einer Kopie entfernt, steht aber weiterhin im Dateinamen. Ein Vergleich des sichtbaren Inhalts beantwortet eine andere Frage als der Vergleich der gespeicherten Bytes. Schon ein einzelner zusätzlicher Zeilenumbruch kann zwei gleich aussehende Texte technisch voneinander unterscheiden. Überlegen Sie, welche Eigenschaft Sie für den Empfänger erhalten wollen.","Für einen kleinen Versuch genügen ein erfundener Name, das Wort İstanbul und die Kennung 0042. Öffnen Sie die Kopie auf dem zweiten Gerät. Ist der Punkt auf dem großen İ erhalten geblieben? Stehen die beiden Nullen noch am Anfang der Kennung? Wurden die Felder in der beabsichtigten Reihenfolge übernommen? Eine erfolgreiche Übertragung allein beantwortet keine dieser Fragen."],
      zh: ["文件正文中删掉了姓名，文件名却可能仍有姓名。可见文字相同和字节相同是两个问题。仅换行方式不同就可能改变字节。","用虚构姓名、İstanbul 和编号0042做一次传输。到另一台设备重新打开，检查大写 İ 的点、前导零和字段顺序是否保留。"],
    }
  },
  {
    tools: ["oran-arastirmasi-orneklem-planlayici","guven-araligi-hesaplayici","veri-alani-sozlugu-olusturucu","kisaltma-sozluk-cikarici"],
    copy: {
      tr: ["Yüz kişilik bir ankette “NA” değerini veren on kişi var. Bu kısaltma “yanıt yok” anlamındaysa 60 olumlu yanıtı 90 geçerli yanıta bölmek makul olabilir. “Hiçbiri” seçeneğini temsil ediyorsa on yanıtı silmek sonuçları değiştirir.","Oranı paylaşırken payı ve paydayı yanına yazın. 60/90 ile 60/100 arasındaki fark yuvarlamadan kaynaklanmıyor. Hangi yanıtların hesaba girdiğini açıklayan tek bir satır, yüzde işaretinden sonraki fazladan iki basamaktan daha fazla bilgi verir."],
      en: ["Ten of 100 responses are coded NA. If that means no answer, 60 positive responses might be compared with 90 valid answers. If it means none of the above, dropping ten responses changes the result.","Publish numerator and denominator together. The difference between 60/90 and 60/100 is not rounding. A sentence naming included answers tells readers more than two extra decimals."],
      de: ["In einer Befragung steht bei zehn von hundert Personen das Kürzel NA. Bedeutet es „keine Angabe“, lassen sich sechzig positive Antworten auf neunzig gültige Antworten beziehen. Steht es aber für die gewählte Antwort „nichts davon“, verändert das Entfernen dieser zehn Stimmen die Aussage. Klären Sie die Bedeutung des Kürzels anhand des ursprünglichen Fragebogens.","Geben Sie bei der Veröffentlichung Zähler und Nenner gemeinsam an. Der Unterschied zwischen 60 von 90 und 60 von 100 entsteht nicht durch Rundung. Ein kurzer Satz darüber, welche Antworten gezählt wurden, sagt mehr aus als zwei zusätzliche Nachkommastellen."],
      zh: ["100份问卷中10份标为 NA。如果含义是未回答，60份肯定回答可以和90份有效答卷比较。如果代表“以上都不是”，删掉它们就改变了结果。","发布时一并列出分子和分母。60/90 和 60/100 的差别并非四舍五入造成。说明纳入了哪些答案比多写两位小数更有用。"],
    }
  },
  {
    tools: ["kelime-sikligi-ngram-analizi","kapsayici-dil-inceleyici","ton-tutarliligi-inceleyici","cumle-uzunluk-dagilimi","sade-dil-kontrolu","terim-tutarlilik-denetleyici","paragraf-gecis-analizoru"],
    copy: {
      tr: ["Bir eğitim duyurusunda ilk paragraf “öğrenci”, ikinci paragraf “aday” diyor. Kayıt henüz tamamlanmadıysa bu iki kelime farklı aşamalara işaret edebilir. Her iki yerde aynı kişiyi kastediyorsanız tek bir terim seçin. Okurun değiştiğini düşünmesini istemediğiniz bir kurala ikinci bir ad vermeyin."],
      en: ["An invitation calls the reader a student, then an applicant. Those words may describe different stages of enrolment. If the person has not changed, choose one term. If the status really changes, explain when it changes and how the reader will know."],
      de: ["Eine Einladung spricht zunächst von Interessierten und später von eingeschriebenen Personen. Beide Wörter können dieselben Menschen meinen, aber auch zwei verschiedene Phasen der Anmeldung bezeichnen. Wird jemand erst nach der Zahlung zum Teilnehmer, muss dieser Übergang erklärt werden. Bleibt der Status gleich, verwenden Sie durchgehend denselben Begriff. Lesen Sie anschließend nur den ersten Satz jedes Absatzes. Lässt sich die Reihenfolge der Schritte daraus noch erkennen, oder fehlt zwischen zwei Sätzen eine Voraussetzung, die im ursprünglichen Text nur angedeutet war?"],
      zh: ["一份通知先称读者为申请人，后称学员。二者可能是报名的不同阶段。如果身份未变应统一用词。如果付款后才成为学员，就要说明变化发生的时间和依据。"],
    }
  },
  {
    tools: ["prompt-varyasyon-laboratuvari","prompt-surum-degisiklik-ozeti","prompt-cikti-belirlilik-denetleyici","prompt-bagimlilik-grafi-cikarici"],
    copy: {
      tr: ["İki sürümde “en fazla 20” ve “20’den az” yazıyorsa deneme için 19, 20 ve 21 seçin. Yalnızca 20’nin kabul durumu değişmeli. 19 da farklı sonuç veriyorsa başka bir kural etkili olmuş olabilir."],
      en: ["Compare “at most 20” with “under 20” using 19, 20 and 21. Only 20 should change its acceptance status. If 19 behaves differently, look for a second rule."],
      de: ["Vergleichen Sie „höchstens 20“ mit „weniger als 20“. Testen Sie in beiden Fassungen die Werte 19, 20 und 21. Nur der mittlere Wert darf von erlaubt zu unzulässig wechseln. Behandelt die zweite Fassung auch 19 anders, prüfen Sie den Zusammenhang mit weiteren Regeln. Heben Sie die ursprüngliche Anfrage auf und ändern Sie nur die fragliche Grenze. So können Sie einen Unterschied im Ergebnis der Formulierung zuordnen. Bei schwankenden Antworten lohnt sich derselbe Versuch mehrmals mit unverändertem Wortlaut."],
      zh: ["对“最多20”和“少于20”分别测试19、20、21。只有20的结果应改变。如果19也变了，请检查其他约束。"],
    }
  },
  {
    tools: ["dosya-adi-guvenli-donusturucu","json-nesne-birlestirme-stratejisi"],
    copy: {
      tr: ["İki özgün ad tek bir ada dönüşürse önce çakışmayı çözün. Son yazılan değeri saklamak önceki bilgiyi geri alınamaz biçimde ezebilir."],
      en: ["When two names collapse into one, resolve the conflict first. Keeping the last value may overwrite earlier information."],
      de: ["Werden zwei ursprüngliche Namen nach der Bearbeitung identisch, lösen Sie den Konflikt vor dem Speichern. Der zuletzt geschriebene Wert könnte den ersten überschreiben."],
      zh: ["若两个名称转换后相同，先解决冲突再保存，避免覆盖先前的值。"],
    }
  },
  {
    tools: ["gizlilik-risk-kaydi-olusturucu","riza-kaydi-sablonu","dpia-on-eleme-sihirbazi","cerez-envanteri-risk-siniflandirici"],
    copy: {
      tr: ["Kayıt zamanını ve tercih değişikliğini ayrı olaylar olarak saklayın. Deneme adresiyle seçimi geri aldığınızda bir sonraki gönderim listesinde hâlâ görünüp görünmediğine bakın."],
      en: ["Separate signup time from later changes of preference. Withdraw the choice for a test address and check whether it still appears on the next mailing list."],
      de: ["Halten Sie die Anmeldung und eine spätere Änderung der Auswahl als getrennte Ereignisse fest. Nehmen Sie die Entscheidung bei der Testadresse zurück und prüfen Sie anschließend die nächste Versandliste. Bleibt die Adresse dort stehen, hilft eine korrekte Anzeige im Formular allein nicht weiter. Suchen Sie die Stelle, an der die alte Liste erneut verwendet wurde."],
      zh: ["将报名时间和后续偏好变化分开记录。撤回测试地址的选择后，查看下一次发送列表，确认旧名单没有被重复使用。"],
    }
  },
  {
    tools: ["nakit-pisti-hesaplayici","stok-yeniden-siparis-hesaplayici"],
    copy: {
      tr: ["Bir haftalık teslimat gecikmesini ayrıca hesaplayın. Yedi gün boyunca günde yirmi kutu daha gerekir. Otuz kutuluk yedek yalnızca bir buçuk gün kazandırır."],
      en: ["Test a one-week delay. Seven extra days require 140 boxes. A reserve of 30 covers only a day and a half."],
      de: ["Rechnen Sie zusätzlich mit einer verspäteten Lieferung. Eine Woche mehr bedeutet bei zwanzig Stück täglich einen Bedarf von 140 weiteren Schachteln. Die Reserve von dreißig Schachteln deckt nur anderthalb Tage ab. Wann müssten Sie spätestens reagieren?"],
      zh: ["若交货推迟一周，七天需多用140个盒子。30个备用盒仅能支持一天半。"],
    }
  },
  {
    tools: ["toplanti-maliyeti-hesaplayici","pomodoro-oturum-planlayici","etkinlik-kontrol-listesi-olusturucu"],
    copy: {
      tr: ["Dört kişinin yarım saatlik toplantısı takvimde tek bir blok kaplar ama iki kişi-saat sürer. Görüşmeyi on beş dakika kısaltınca toplam bir saat kazanılır. O saatin tek parça halinde kimsenin takvimine eklenmediğine dikkat edin."],
      en: ["A half-hour meeting of four people occupies one calendar slot but takes two person-hours. Cutting it by fifteen minutes saves one hour in total. Nobody receives a full hour on their own calendar."],
      de: ["Ein Termin von einer halben Stunde belegt einen einzigen Platz im Kalender. Bei vier Beteiligten bindet er zusammen zwei Arbeitsstunden. Kürzen Sie das Gespräch um eine Viertelstunde, gewinnen alle zusammen eine Stunde. Im Kalender jeder einzelnen Person ist aber nur eine Viertelstunde frei geworden. Für einen längeren Arbeitsabschnitt müssen mehrere dieser freien Zeiten direkt aneinander anschließen."],
      zh: ["四人开半小时会，共用两个人时。会议缩短十五分钟，总共节省一小时，但每个人的日程只空出十五分钟。"],
    }
  },
  {
    tools: ["jwt-claim-politikasi-denetleyici"],
    copy: {
      tr: ["Beklenen alıcı ile kayıtta görülen alıcıyı ayrı yazın. Aynı adın yalnızca bir kısmının eşleşmesi yeterli değildir."],
      en: ["Write down the intended recipient and the recorded recipient separately. A partial name match is insufficient."],
      de: ["Notieren Sie den vorgesehenen und den angegebenen Empfänger getrennt. Ein gemeinsamer Namensanfang allein genügt nicht."],
      zh: ["分别记录预期和实际接收方。仅名称前缀相同并不足够。"],
    }
  },
];

// Language-specific classroom examples for German text and data conventions.
const germanExamples: Record<string,string> = {
  "csv-uzun-genis-donusturucu": "Nehmen Sie die Monatswerte von zwei Filialen. Aus zwei Zeilen mit Januar und Februar werden vier Zeilen mit je einem Monat. Fehlt einer Filiale der Februarwert, prüfen Sie, ob dafür eine leere Zelle erhalten blieb oder die Zeile entfallen ist.",
  "roas-roi-hesaplayici": "Geben Sie bei einem Vergleich den Zeitraum an. Eine Rücksendung im Februar kann den Umsatz aus einer Anzeige im Januar verändern. Verwenden Sie für beide Varianten denselben Stichtag und ziehen Sie bereits erstattete Beträge nur einmal ab.",
  "okunabilirlik-analizi": "„Dr. Baum liest vor.“ enthält nur einen Satz. Der Punkt hinter dem Titel beendet die Abkürzung. Zerlegt ein Zähler diesen Satz in zwei Teile, wirkt die durchschnittliche Satzlänge kleiner. Lesen Sie den Absatz einmal laut und markieren Sie die Stellen, an denen Sie tatsächlich eine Pause machen.",
  "kelime-sayaci": "Bei einem Vortrag mit 400 Wörtern ergeben 200 Wörter pro Minute rechnerisch zwei Minuten. Lesen Sie die erste Hälfte mit den geplanten Pausen vor und stoppen Sie die Zeit. Brauchen Sie bereits 90 Sekunden, reservieren Sie für den Vortrag eher drei Minuten. Fragen aus dem Publikum kommen noch dazu.",
  "few-shot-ornek-olusturucu": "Sie möchten Rückmeldungen nach „Frage“ und „Wunsch“ ordnen. Nehmen Sie neben „Wann öffnet ihr?“ auch „Könnt ihr früher öffnen?“ auf. Die zweite Nachricht hat ein Fragezeichen, enthält aber einen Wunsch. Begründen Sie das gewählte Etikett und behalten Sie eine ähnliche Nachricht für die spätere Prüfung zurück.",
  "unicode-normalizasyon-inceleyici": "Kopieren Sie „Café“ einmal mit einem fertigen é und einmal mit e gefolgt vom kombinierenden Akzent. Beide Zeilen sehen gleich aus. Die zweite enthält einen zusätzlichen Codepunkt. Nach einer Umwandlung in NFC stimmen die Folgen überein. Bewahren Sie beim Abgleich von Namen die ursprünglich eingegebene Schreibweise getrennt vom Suchschlüssel auf.",
  "bahsis-hesap-bolusturucu": "Drei Freunde teilen sich ein Essen für 45 Euro. Eine Person hat zusätzlich ein Getränk für sechs Euro bestellt. Teilen Sie nur den gemeinsamen Anteil durch drei. Zwei Personen zahlen dann je fünfzehn Euro, die dritte zahlt einundzwanzig. Vergleichen Sie die Summe mit dem Beleg, bevor Sie ein Trinkgeld hinzufügen.",
  "regex-degistirme-laboratuvari": "Tauschen Sie bei 23-04 die Gruppen zunächst an einer einzelnen Zeile. Der zweite Durchlauf sollte bewusst geprüft werden. Erneutes Vertauschen derselben Gruppen kann die ursprüngliche Reihenfolge wiederherstellen. Ein unverwechselbarer neuer Trenner verhindert hier eine zweite unbeabsichtigte Ersetzung.",
  "markdown-tablo-olusturucu": "Ein senkrechter Strich zwischen A und B soll als Teil eines Produktnamens in einer einzigen Zelle erscheinen. In einer Markdown-Tabelle trennt er gewöhnlich zwei Spalten. Stellen Sie ihm einen umgekehrten Schrägstrich voran und öffnen Sie die Vorschau im vorgesehenen Editor. Prüfen Sie auch die Überschrift über der folgenden Spalte.",
  "yapisal-cikti-semasi-olusturucu": "Eine Anwendung erwartet die Anzahl der Plätze als ganze Zahl. Das Beispiel „3“ in Anführungszeichen wäre Text. Legen Sie zusätzlich fest, ob null Plätze zulässig sind. Prüfen Sie je einen Datensatz mit leerem Feld, mit dem Wert 0 und ohne das Feld. Jeder dieser Fälle kann eine andere Rückfrage erfordern.",
  "cumle-paragraf-bolucu": "Ein Zeilenumbruch am rechten Rand eines schmalen Displays erzeugt noch keinen neuen Absatz. Ziehen Sie das Fenster breiter und beobachten Sie, welche Umbrüche verschwinden. Bleibt nach dem Einfügen aus einer PDF jede Zeile separat stehen, vergleichen Sie die Stelle mit dem Original. Verbinden Sie keine Zeilen, die eine Aufzählung oder eine Anschrift bilden.",
  "srt-altyazi-zaman-kaydirici": "Setzen Sie eine Marke beim ersten gesprochenen Wort und eine weitere kurz vor dem Ende. Ist der Abstand zum Ton an beiden Stellen gleich, hilft eine feste Verschiebung. Wächst der Abstand im Verlauf des Films, würde dieselbe Verschiebung nur eine der beiden Stellen korrigieren.",
  "csv-sql-insert-olusturucu": "Eine Liste enthält den Familiennamen O’Neil einmal mit typografischem Zeichen und einmal mit geradem Apostroph. Prüfen Sie, ob das Zielsystem die Schreibweise beibehält. Bei einem geraden Apostroph in einer SQL-Zeichenkette sehen Sie im Entwurf oft zwei Zeichen hintereinander. Nach dem Einlesen muss im Feld wieder genau ein Apostroph stehen. Probieren Sie das mit erfundenen Daten in einer leeren Testtabelle.",
  "changelog-bicimlendirici": "Bei einer alphabetischen Sortierung kann Version 1.10 hinter 1.9 landen. Vergleichen Sie die einzelnen Zahlen der Versionsangaben und notieren Sie das Datum der Veröffentlichung getrennt. Eine später erschienene Korrektur einer älteren Version gehört in den Abschnitt dieser Version.",
  "e-posta-basligi-analizoru": "Der angezeigte Absender einer Nachricht und die Adresse für eine Antwort können voneinander abweichen. Das ist bei einem Kundendienst mit gemeinsamem Postfach durchaus üblich. Vergleichen Sie die vollständigen Adressen mit einem bereits bekannten Kontaktweg. Kopieren Sie für einen Test nur erfundene Kopfzeilen. Auch in unscheinbaren Feldern können persönliche Adressen enthalten sein.",
  "prompt-cikti-sozlesmesi-testi": "Ein leeres Feld kann mehrere Ursachen haben. Bei einer Terminabfrage könnte das Datum fehlen oder noch nicht feststehen. Lassen Sie den Grund getrennt vom Datum ausgeben und prüfen Sie, ob die Anwendung bei einer erneuten Anfrage zwischen beiden Fällen unterscheiden kann."
};

export function practiceNotes(slug: string, locale: Locale) {
  const notes = cases.filter(item=>item.tools.includes(slug)).flatMap(item=>item.copy[locale]);
  if (locale==="de" && germanExamples[slug]) notes.push(germanExamples[slug]);
  return notes;
}

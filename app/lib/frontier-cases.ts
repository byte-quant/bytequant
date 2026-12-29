import type { Locale } from "./site";

export const practicalCases: Record<string, Record<Exclude<Locale, "zh">, string>> = {
  "prompt-negatif-kisit-denetleyici": {
    "tr": "“En az üç cümle” ve “en fazla iki cümle” çelişir. Paragraf sayısıyla cümle sayısını ayrı değerlendirin.",
    "en": "Three sentences cannot fit a two-sentence limit. Check that both rules actually count sentences before dropping either.",
    "de": "Mindestens drei Sätze passen nicht in höchstens zwei Sätze. Prüfen Sie zuerst, ob beide Vorgaben dieselbe Einheit meinen."
  },
  "prompt-degisken-tip-denetleyici": {
    "tr": "“007” bir ürün koduysa metin olarak saklayın. Sayıya çevirince baştaki sıfırlar kaybolur. 007 ve 7 kodlarının ayrı ürünlere ait olabileceğini hesaba katın.",
    "en": "Keep product code “007” as text. A quantity of 7 has the same numerical value but loses both leading zeros.",
    "de": "Der Artikelcode „007“ braucht den Typ Text. Bei einer Menge von 7 verschwinden die führenden Nullen."
  },
  "prompt-cikti-belirlilik-denetleyici": {
    "tr": "“Kısa yaz” yerine uzunluk aralığını, zorunlu alanları ve sonuç yoksa dönecek değeri belirleyin.",
    "en": "Replace “keep it short” with a length range, required fields and a value for an empty result.",
    "de": "Präzisieren Sie „kurz fassen“ mit einer Längenspanne, Pflichtfeldern und einer Regel für leere Ergebnisse."
  },
  "prompt-ornek-denge-analizoru": {
    "tr": "Sekiz olumlu ve iki olumsuz örnekte hep “evet” diyen bir model bile %80 alır. Hataları sınıfa göre sayın.",
    "en": "With eight yes cases and two no cases, always answering yes scores 80%. Count misses in each class.",
    "de": "Bei acht Ja- und zwei Nein-Fällen erzielt ständiges Ja schon 80 %. Zählen Sie die Fehler je Klasse."
  },
  "prompt-yerellestirme-kontrol-listesi": {
    "tr": "Bir fiyatta 1.250 ifadesi iki dilde farklı tutarlar anlatabilir. Yer tutucular kadar sayı biçimini de denetleyin.",
    "en": "A price of 1.250 can mean one and a quarter or one thousand two hundred fifty. Compare locale and currency together.",
    "de": "Die Angabe 1.250 kann je nach Sprache 1,25 oder 1 250 bedeuten. Prüfen Sie Zahlenformat und Währung gemeinsam."
  },
  "prompt-bagimlilik-grafi-cikarici": {
    "tr": "Taslağın hazırlanması onaya, onayın verilmesi taslağa bağlıysa döngüyü kırmak için taslak ve yayını ayırın.",
    "en": "If drafting needs approval and approval needs a draft, move the approval requirement to publication.",
    "de": "Wenn der Entwurf eine Freigabe braucht und diese den Entwurf voraussetzt, verlegen Sie die Freigabe auf die Veröffentlichung."
  },
  "prompt-rubrik-puanlayici": {
    "tr": "İki yanıtın puanı eşitse doğruluğu ayrıca inceleyin. İyi üslup eksik bir bilgiyi toplam puanda gizleyebilir.",
    "en": "For tied scores, compare factual accuracy separately. Fluent phrasing can mask a missing fact in the total.",
    "de": "Bei Punktgleichheit lohnt ein Blick auf die sachliche Richtigkeit. Ein guter Stil kann fehlende Fakten im Gesamtwert verdecken."
  },
  "prompt-tutarlilik-senaryo-testi": {
    "tr": "İki istekte yalnızca şehri değiştirin. Yanıt biçimi de değişirse beklenmedik farkı aynı örnekle tekrar sınayın.",
    "en": "Change only the city in a pair of requests. If the response format changes too, rerun the pair to check consistency.",
    "de": "Ändern Sie nur den Ort. Ändert sich auch das Antwortformat, wiederholen Sie das Paar zur Kontrolle."
  },
  "cumle-uzunluk-dagilimi": {
    "tr": "Beş kısa cümle tek bir uzun talimatı ortalamada gizleyebilir. Önce en uzun cümleyi işlem sırasına göre bölün.",
    "en": "Five short sentences can hide one long instruction in the average. Split the longest sentence where the action changes.",
    "de": "Fünf kurze Sätze können eine lange Anweisung im Mittelwert verdecken. Teilen Sie den längsten Satz beim nächsten Arbeitsschritt."
  },
  "tekrar-eden-ifade-bulucu": {
    "tr": "Ürün adının tekrarı tutarlılık sağlayabilir. Her bölüm aynı girişle başlıyorsa ortak bilgiyi başlığın altına taşıyın.",
    "en": "Repeated product names can aid recognition. If whole opening lines recur, move the common context below the title.",
    "de": "Wiederholte Produktnamen helfen bei der Orientierung. Gleiche Einleitungssätze lassen sich unter der Überschrift bündeln."
  },
  "liste-tutarlilik-denetleyici": {
    "tr": "Liste 2’den 4’e atlıyorsa üçüncü maddenin yanlışlıkla alt düzeye girintilenip girintilenmediğine bakın.",
    "en": "When a list jumps from item 2 to 4, check whether indentation turned item 3 into a nested list.",
    "de": "Springt die Liste von 2 auf 4, prüfen Sie zuerst, ob Punkt 3 durch Einrücken zur Unterliste wurde."
  },
  "noktalama-tirnak-normalizasyonu": {
    "tr": "Metinde tipografik tırnak kullanabilirsiniz. JSON içindeki düz çift tırnakları değiştirmek söz dizimini bozar.",
    "en": "Curly quotes work in prose. Changing the straight double quotes around a JSON key will break parsing.",
    "de": "Typografische Anführungszeichen passen in Fließtext. Bei JSON-Schlüsseln sind gerade doppelte Anführungszeichen erforderlich."
  },
  "kisaltma-sozluk-cikarici": {
    "tr": "Bir kısaltma iki ekipte farklı anlamlara gelebilir. İlk geçtiği yerdeki açılımı sonraki kullanımlarla karşılaştırın.",
    "en": "Two teams can use the same initials for different concepts. Compare later uses with the first expanded form.",
    "de": "Dasselbe Kürzel kann in zwei Teams etwas anderes bedeuten. Vergleichen Sie spätere Fundstellen mit der ersten ausgeschriebenen Form."
  },
  "sade-dil-kontrolu": {
    "tr": "“Başvuru işleme alınır” cümlesinde sorumlu belirsiz. “Destek ekibi iki iş gününde yanıtlar” ifadesi süreyi de açıklar.",
    "en": "“Your request will be processed” leaves ownership open. “Support replies within two working days” gives a team and a deadline.",
    "de": "„Die Anfrage wird bearbeitet“ lässt die Zuständigkeit offen. „Der Support antwortet in zwei Werktagen“ nennt Team und Frist."
  },
  "baslik-hiyerarsisi-denetleyici": {
    "tr": "H1’den H3’e geçişte eksik bir ana bölüm arayın. Yalnızca yazıyı küçültmek istiyorsanız başlık düzeyini koruyun.",
    "en": "A jump from H1 to H3 may signal a missing section. Adjust text size in styles while preserving the outline.",
    "de": "Beim Sprung von H1 zu H3 fehlt eventuell ein Abschnitt. Die Schriftgröße lässt sich unabhängig von der Gliederung anpassen."
  },
  "terim-tutarlilik-denetleyici": {
    "tr": "Düğme “Dışa aktar” diyorsa kılavuzda da aynı ifadeyi kullanın. Ürün adlarının özgün yazımını koruyun.",
    "en": "Match instructions to the exact “Export” button label. Preserve the official spelling of quoted product names.",
    "de": "Übernehmen Sie „Exportieren“ genau vom Bedienelement in die Anleitung. Belassen Sie Produktnamen in ihrer Originalschreibweise."
  },
  "paragraf-gecis-analizoru": {
    "tr": "İki paragrafta da “bütçe” geçebilir. İkinci paragrafın önerdiği değişikliği ilk paragraftaki bulgu açıklıyor mu?",
    "en": "Both paragraphs may mention the budget. Does the finding in the first explain the proposed change in the second?",
    "de": "Beide Absätze nennen das Budget. Erklärt der Befund im ersten die vorgeschlagene Änderung im zweiten?"
  },
  "json-yol-degeri-cikarici": {
    "tr": "Dizi sıfırdan başlar. Bulduğunuz false, 0 veya boş metin geçerli bir değer olabilir.",
    "en": "Array positions start at zero. A returned false, 0 or empty string is a value at an existing path.",
    "de": "Array-Indizes beginnen bei null. Auch false, 0 und ein leerer Text können gültige Werte eines vorhandenen Pfads sein."
  },
  "json-ornek-veri-uretici": {
    "tr": "Aynı şemadan iki örnek üretip kimlik ve tutar alanlarının her çalıştırmada beklenen türde kaldığını kontrol edin.",
    "en": "Generate two samples from the same schema and check that the ID and amount keep their expected types.",
    "de": "Erzeugen Sie zwei Beispiele aus demselben Schema. Prüfen Sie, ob Kennung und Betrag ihre erwarteten Datentypen behalten."
  },
  "csv-sutun-yeniden-adlandirici": {
    "tr": "Sipariş ve müşteri sütunlarına aynı “id” adını vermek kaynağı belirsizleştirir. İki başlığı ayırt edilebilir tutun.",
    "en": "Renaming both customer and order columns to id loses their meaning. Keep distinct headers and check column order.",
    "de": "Zwei Spalten mit dem Namen id machen die Zuordnung unklar. Trennen Sie Kunden- und Bestellnummer auch nach der Umbenennung."
  },
  "csv-ayirac-tespit-araci": {
    "tr": "12,50 fiyatında virgül ondalık işareti olabilir. Tırnak içindeki ürün adıyla birlikte iki satırda sütunları sayın.",
    "en": "In a price like 12,50 the comma may be decimal. Check field counts on two rows including a quoted product name.",
    "de": "Bei 12,50 ist das Komma möglicherweise ein Dezimalzeichen. Zählen Sie die Felder zweier Zeilen mit einem Produktnamen in Anführungszeichen."
  },
  "ndjson-toplu-dogrulayici": {
    "tr": "Üçüncü satırın kapanış ayracı eksikse yalnız o satırı düzeltin. Tüm kayıtları diziye sarmak satır biçimini değiştirir.",
    "en": "If line three lacks a closing brace, repair that line alone. Wrapping all records in an array changes the format.",
    "de": "Fehlt in Zeile drei eine schließende Klammer, korrigieren Sie nur diese Zeile. Ein Array um alle Einträge ändert das Format."
  },
  "sql-parametre-listesi-olusturucu": {
    "tr": "Üç kimlik için üç parametre yeri bekleyin. Boş listeyi uygulamada ayrı ele alın ve değerleri sürücüyle bağlayın.",
    "en": "Three IDs need three parameter positions. Handle empty lists explicitly and bind values through the database driver.",
    "de": "Drei Kennungen brauchen drei Platzhalter. Behandeln Sie leere Listen gesondert und binden Sie Werte über den Datenbanktreiber."
  },
  "url-yol-segmenti-analizoru": {
    "tr": "Dosya adındaki %2F yolun parçası olabilir. Önce eğik çizgilerden ayırın, ardından her parçayı çözün.",
    "en": "A filename can contain %2F. Split on literal slashes before decoding each segment to preserve the original boundaries.",
    "de": "Ein Dateiname kann %2F enthalten. Trennen Sie den Pfad vor der Dekodierung an den tatsächlichen Schrägstrichen."
  },
  "accept-language-ayristirici": {
    "tr": "İlk dilin ağırlığı daha düşük olabilir. Tercih sırasını sitenin gerçekten sunduğu bölgesel sürümlerle karşılaştırın.",
    "en": "The first language may carry less weight. Compare the ranked preferences with the regional versions the site offers.",
    "de": "Die erste Sprache kann ein geringeres Gewicht haben. Vergleichen Sie die Rangfolge mit den verfügbaren regionalen Fassungen."
  },
  "etag-karsilastirici": {
    "tr": "Zayıf etiket içeriğin anlamca eşdeğer olmasına izin verir. Baytların aynı olması gerekiyorsa güçlü karşılaştırmayı seçin. W/ önekli iki etiketle farkı inceleyin.",
    "en": "A weak tag allows equivalent representations to differ in bytes. Use strong comparison for byte identity.",
    "de": "Eine schwache Kennung erlaubt abweichende Bytes bei gleicher Bedeutung. Für Bytegleichheit brauchen Sie den starken Vergleich."
  },
  "json-nesne-birlestirme-stratejisi": {
    "tr": "İki kayıtta da fiyat varsa para birimini ve ölçüm tarihini karşılaştırın. Son değeri seçmek kur farkını gizleyebilir.",
    "en": "When both objects contain a price, compare currency and timestamp before letting the last value win.",
    "de": "Bei zwei Preisfeldern sollten Sie Währung und Zeitpunkt prüfen, bevor der letzte Wert den früheren ersetzt."
  },
  "json-dizi-sayfalama-planlayici": {
    "tr": "Yedi kaydı üçerli bölerseniz son sayfaya bir kayıt kalır. Sıralamayı sabitleyip sayfa sınırındaki kimlikleri kontrol edin.",
    "en": "Seven records at three per page leave one on the last page. Use a stable sort and compare IDs across boundaries.",
    "de": "Bei sieben Einträgen und drei pro Seite bleibt auf der letzten Seite einer. Vergleichen Sie die Kennungen an den Seitengrenzen."
  },
  "graphql-islem-envanteri": {
    "tr": "Bir sorgu ile güncelleme aynı parçayı kullanabilir. Ortak alanların tanımını ayrı bir işlem olarak saymayın.",
    "en": "A query and a mutation can share a fragment. Count the named operations separately from the shared field definitions.",
    "de": "Abfrage und Mutation können ein Fragment teilen. Zählen Sie die Operationen getrennt von gemeinsamen Felddefinitionen."
  },
  "http-link-basligi-ayristirici": {
    "tr": "Önceki ve sonraki bağlantı aynı başlıkta bulunabilir. İleri gitmek için konumu yerine next ilişkisini kontrol edin.",
    "en": "A header can carry both previous and next links. Follow the next relation regardless of its position.",
    "de": "Ein Header kann Vorgänger und Nachfolger enthalten. Entscheidend für die nächste Seite ist die Relation next."
  },
  "toml-json-donusturucu": {
    "tr": "Noktalı bir anahtarı dönüştürürken tek alan adıyla iç içe nesneyi ayırt edin. Çıktıda oluşan düzeyleri sayın.",
    "en": "A dot can be part of a quoted key or mark a nested table. Count the object levels after conversion.",
    "de": "Ein Punkt kann zum zitierten Schlüssel gehören oder eine Unterebene markieren. Prüfen Sie die erzeugte Objekttiefe."
  },
  "base32-kodlayici": {
    "tr": "Sondaki eşittir işaretleri dolgudur. Tam diziyi kopyalayın ve geri çözdüğünüzde kaynak baytlarla karşılaştırın.",
    "en": "Trailing equals signs are padding. Copy the complete string and compare the decoded bytes with the source.",
    "de": "Gleichheitszeichen am Ende dienen als Füllzeichen. Kopieren Sie die ganze Folge und vergleichen Sie nach der Dekodierung die Bytes."
  },
  "hex-metin-donusturucu": {
    "tr": "UTF-8’de “ş” harfi iki bayt tutar. Yalnızca ilk iki onaltılık basamağı almak harfi yarıda keser.",
    "en": "In UTF-8, é takes two bytes. Keeping only the first two hexadecimal digits cuts the character in half.",
    "de": "Das Zeichen ä belegt in UTF-8 zwei Bytes. Die ersten zwei Hexadezimalstellen allein ergeben kein vollständiges ä."
  },
  "roma-rakami-donusturucu": {
    "tr": "Saat kadranında IIII görüyorsanız standart IV yazımını da deneyin. Özgün yazıtı ayrı kaydedin.",
    "en": "A clock face may show IIII for four. Try the standard IV form and preserve the inscription separately.",
    "de": "Auf Zifferblättern steht oft IIII für vier. Probieren Sie IV und halten Sie die ursprüngliche Inschrift getrennt fest."
  },
  "buyuk-tamsayi-taban-donusturucu": {
    "tr": "Uzun bir sayıyı kayan noktaya çevirmek son basamakları değiştirebilir. Kaynak tabana geri dönüp her basamağı karşılaştırın.",
    "en": "A floating-point step can change the last digits of a long integer. Convert back and compare each digit.",
    "de": "Bei langen Ganzzahlen kann ein Gleitkommaschritt Endziffern verändern. Vergleichen Sie nach der Rückumwandlung jede Stelle."
  },
  "ical-etkinlik-olusturucu": {
    "tr": "Gece yarısını aşan toplantının bitiş tarihini ertesi güne alın. İçe aktardıktan sonra yerel saati ve süreyi doğrulayın.",
    "en": "For a meeting across midnight, move the end date forward a day. Check local time and duration after import.",
    "de": "Bei Terminen über Mitternacht gehört das Ende auf den Folgetag. Prüfen Sie Ortszeit und Dauer nach dem Import."
  },
  "vcard-kisi-karti-olusturucu": {
    "tr": "Açık bir kartvizitte özel telefonu boş bırakın. Paylaşmadan önce dosyayı deneme rehberinde açıp görünen alanları denetleyin.",
    "en": "Leave private numbers out of public cards. Import the file into a test address book to review exactly what will be shared.",
    "de": "Lassen Sie die Privatnummer bei öffentlichen Karten weg. Kontrollieren Sie die freigegebenen Felder in einem Testadressbuch."
  },
  "cok-degerli-sorgu-json-donusturucu": {
    "tr": "İki renk filtresi aynı anahtarı kullanabilir. Dönüşten sonra iki değerin de dizide özgün sırayla kaldığını doğrulayın.",
    "en": "Two colour filters can use one key. Check that the resulting array keeps both values in their original order.",
    "de": "Zwei Farbfilter können denselben Schlüssel verwenden. Prüfen Sie, ob beide Werte in ursprünglicher Reihenfolge im Array stehen."
  },
  "csv-html-tablo-donusturucu": {
    "tr": "Ürün adındaki açılı ayraçların metin olarak göründüğünü kontrol edin. Başlık satırını ve veri hücrelerini ayrı sayın.",
    "en": "Angle brackets in a product name should display as text. Check the heading row and count the data cells separately.",
    "de": "Spitze Klammern im Produktnamen sollen als Text erscheinen. Prüfen Sie Kopfzeile und Anzahl der Datenzellen getrennt."
  },
  "gizlilik-risk-kaydi-olusturucu": {
    "tr": "Toplama, dışa aktarma ve paylaşma aşamalarında riskler değişir. Her aşamada işlemi durdurabilecek kişiyi kaydedin.",
    "en": "Collection, export and sharing expose different risks. Identify who can halt each step before assigning responsibility.",
    "de": "Erhebung, Export und Weitergabe bergen unterschiedliche Risiken. Halten Sie fest, wer den jeweiligen Vorgang stoppen kann."
  },
  "veri-minimizasyonu-karar-matrisi": {
    "tr": "Rapor yaş grubuna göre sayım istiyorsa tam doğum tarihini kaldırıp deneyin. Toplamlar değişmiyorsa ayrıntıyı neden tuttuğunuzu sorgulayın.",
    "en": "If a report counts age bands, try it without full birth dates. Matching totals can justify dropping the extra detail.",
    "de": "Probieren Sie den Bericht nach Altersgruppen ohne Geburtsdatum aus. Gleiche Summen sprechen für eine sparsamere Erhebung."
  },
  "riza-kaydi-sablonu": {
    "tr": "Tercih anında gösterilen metnin sürümünü saklayın. Daha sonraki değişiklikleri önceki seçimin üzerine yazmayın.",
    "en": "Record the notice version shown at the time of choice. Keep later preference changes separate from that event.",
    "de": "Erfassen Sie die beim Entscheid sichtbare Textversion. Dokumentieren Sie spätere Änderungen getrennt von der ersten Auswahl."
  },
  "dpia-on-eleme-sihirbazi": {
    "tr": "Etkilenen grubu, amacı ve ölçeği belirleyin. Henüz bilmediğiniz bir yanıtı düşük risk olarak işaretlemeyin.",
    "en": "Describe who is affected, why and at what scale. Mark unanswered questions for review instead of assigning zero risk.",
    "de": "Erfassen Sie betroffene Gruppen, Zweck und Umfang. Kennzeichnen Sie offene Fragen ausdrücklich als ungeklärt."
  },
  "saklama-suresi-son-tarih-hesaplayici": {
    "tr": "Süre hizmetin sonunda mı yoksa kayıt tarihinde mi başlıyor? Ay sonu ve artık yıl örneklerini doğru başlangıçla sınayın.",
    "en": "Does the period start at collection or when service ends? Check month ends and leap years against that event.",
    "de": "Beginnt die Frist bei Erhebung oder Vertragsende? Prüfen Sie Monatsenden und Schaltjahre ab dem richtigen Ereignis."
  },
  "redaksiyon-tutarlilik-denetleyici": {
    "tr": "Aynı ad tablo ve notlarda farklı maskelenebilir. İki çıktıyı yan yana okuyup gerekli bağlantının korunup korunmadığını sınayın.",
    "en": "One name may receive different labels in a table and a note. Compare both to see whether required links survive.",
    "de": "Ein Name kann in Tabelle und Notiz verschiedene Kürzel erhalten. Prüfen Sie, ob die notwendige Zuordnung erhalten bleibt."
  },
  "veri-siniflandirma-etiketleyici": {
    "tr": "Herkese açık bir raporun eklerinde kurum içi notlar kalabilir. Her eki ayrı sınıflandırıp paylaşım kapsamını kontrol edin.",
    "en": "A public report may include internal notes in an attachment. Classify each file before setting the sharing scope.",
    "de": "Ein öffentlicher Bericht kann interne Anmerkungen im Anhang enthalten. Prüfen Sie die Einstufung jeder Datei vor der Freigabe."
  },
  "ihlal-bildirim-zaman-cizelgesi": {
    "tr": "İlk tespit ve teyit zamanını ayrı kaydedin. Geçen süreyi hesaplarken kaynak saat dilimini ve hukuki değerlendirmeyi koruyun.",
    "en": "Record discovery and confirmation separately with their time zones. Elapsed time alone cannot establish a legal deadline.",
    "de": "Erfassen Sie Entdeckung und Bestätigung getrennt mit Zeitzone. Aus der Dauer allein folgt keine gesetzliche Frist."
  },
  "cerez-envanteri-risk-siniflandirici": {
    "tr": "Benzer isimleri alan adına, amaca ve süreye göre ayırın. Oturum bittikten sonra hangi kayıtların kaldığını doğrulayın.",
    "en": "Group similar names by domain, purpose and lifetime. Check which entries persist after the session ends.",
    "de": "Ordnen Sie ähnliche Namen nach Domain, Zweck und Laufzeit. Prüfen Sie, welche Einträge nach Sitzungsende bleiben."
  },
  "csp-kaynak-ifadesi-tester": {
    "tr": "Ana alan adını ve alt alanları ayrı sınayın. Alt alan jokeri tek başına kök alanı kapsamaz.",
    "en": "Test the main host and each subdomain separately. A wildcard for subdomains alone does not include the bare domain.",
    "de": "Prüfen Sie Hauptdomain und Subdomains getrennt. Ein Platzhalter für Subdomains allein schließt die Hauptdomain nicht ein."
  },
  "sri-degeri-dogrulayici": {
    "tr": "Yalnızca satır sonu değiştiğinde bile bütünlük değeri değişebilir. Yayımlanan dosyanın tam baytlarını aynı algoritmayla karşılaştırın. Kopyalanan metnin sonuna eklenen satır sonunu da denetleyin.",
    "en": "Even a line ending changes the digest. Compare the exact published bytes using the same algorithm.",
    "de": "Schon ein anderer Zeilenumbruch ändert den Prüfwert. Vergleichen Sie die ausgelieferten Bytes mit demselben Verfahren."
  },
  "paket-adi-benzerlik-tarayicisi": {
    "tr": "Tire, alt çizgi ve benzer harfler iki paket adını yakın gösterebilir. Tam adı ve yayıncıyı proje kaydından doğrulayın.",
    "en": "Hyphens and underscores can make two names look similar. Verify the exact spelling and publisher against the project record.",
    "de": "Bindestriche und Unterstriche sind leicht zu verwechseln. Prüfen Sie die genaue Schreibweise und den Herausgeber im Projektverzeichnis."
  },
  "punycode-domain-inceleyici": {
    "tr": "Benzer harfler farklı alfabelere ait olabilir. Görünen adla kodlanmış alan adını her etiket için karşılaştırın.",
    "en": "Similar letters can belong to different scripts. Compare the displayed domain and its encoded form label by label.",
    "de": "Ähnliche Zeichen können zu verschiedenen Schriften gehören. Vergleichen Sie die sichtbare und kodierte Domain Abschnitt für Abschnitt."
  },
  "jwt-claim-politikasi-denetleyici": {
    "tr": "Hedef kitleyi ve düzenleyeni ayrı kontrol edin. İddiaları okumak imzayı doğrulamaz. Yalnızca yapay örnek kullanın.",
    "en": "Check audience and issuer separately on synthetic samples. Reading claims cannot establish signature validity. Compare the sample audience with the service that will use it.",
    "de": "Prüfen Sie Empfänger und Aussteller an Testdaten getrennt. Das Lesen der Angaben bestätigt keine gültige Signatur."
  },
  "ssh-yetkili-anahtar-inceleyici": {
    "tr": "Yapay bir açık anahtar listesinde yinelenen kayıtları inceleyin. Yorum sahiplik kanıtı değildir. Özel anahtar girmeyin.",
    "en": "Check duplicates in a fictional list of public keys. Comments cannot establish ownership. Never enter private keys.",
    "de": "Prüfen Sie doppelte öffentliche Testschlüssel. Kommentare belegen keinen Besitz. Geben Sie keine privaten Schlüssel ein."
  },
  "pem-blok-inceleyici": {
    "tr": "Herkese açık bir örnekte başlangıç ve bitiş etiketlerini karşılaştırın. Etiket uyumu sertifika geçerliliğini kanıtlamaz.",
    "en": "Compare the opening and closing labels of a public example. Matching labels do not establish certificate validity.",
    "de": "Vergleichen Sie Anfang und Ende eines öffentlichen Beispiels. Passende Markierungen belegen keine Zertifikatsgültigkeit."
  },
  "git-diff-sir-tarayicisi": {
    "tr": "Yapay bir değişiklikte eklenen ve silinen satırları ayırın. Bir satırı silmek eski sürümlerdeki kopyaları kaldırmaz.",
    "en": "Compare added and removed lines in a synthetic change. Deleting a line leaves copies in earlier revisions.",
    "de": "Trennen Sie neue und entfernte Zeilen in einer fiktiven Änderung. Ältere Versionen können gelöschte Inhalte weiter enthalten."
  },
  "api-anahtari-format-on-kontrolu": {
    "tr": "Uzunluk ve ayraçları yalnızca uydurma değerlerle sınayın. Biçim eşleşmesi erişim kanıtı değildir. Gerçek anahtar girmeyin.",
    "en": "Use dummy values to check length and separators. A matching format proves nothing about access. Never paste live keys.",
    "de": "Prüfen Sie Länge und Trennzeichen nur an erfundenen Werten. Das Format belegt keinen Zugriff. Verwenden Sie keine echten Schlüssel."
  },
  "html-guvenli-atribut-denetleyici": {
    "tr": "Aynı öznitelik farklı öğelerde farklı işlev görebilir. İşaretlenen satırı ait olduğu öğeyle birlikte inceleyin.",
    "en": "The same attribute can serve different purposes on different elements. Review each marked line with its enclosing element.",
    "de": "Dasselbe Attribut kann je nach Element andere Aufgaben erfüllen. Prüfen Sie jede markierte Stelle im Zusammenhang."
  },
  "yuzde-dagilim-dengeleyici": {
    "tr": "Üç eşit payı %33,33 yazarsanız toplam %99,99 olur. Kalan 0,01 puanın kime gittiğini kaydedin.",
    "en": "Three shares of 33.33% total 99.99%. Record which share receives the remaining 0.01 percentage point.",
    "de": "Drei Anteile zu 33,33 % ergeben 99,99 %. Halten Sie fest, wer die verbleibenden 0,01 Prozentpunkte erhält."
  },
  "paket-birim-maliyet-karsilastirici": {
    "tr": "İki adet 500 g ile dört adet 250 g aynı toplam ağırlıktadır. Fiyatları bir kilogram üzerinden karşılaştırın.",
    "en": "Two 500 g packs and four 250 g packs both weigh a kilogram. Compare the full bundle prices on that basis.",
    "de": "Zweimal 500 g und viermal 250 g ergeben jeweils ein Kilogramm. Vergleichen Sie die Gesamtpreise beider Angebote."
  },
  "calisma-ucreti-esdegerlik-hesaplayici": {
    "tr": "Saatlik karşılığı hesaplarken hazırlık süresini de katın. İki teklifi de aynı brüt veya net tutar üzerinden değerlendirin.",
    "en": "Include preparation hours in the effective rate. Compare both offers using the same basis for gross or net pay.",
    "de": "Zählen Sie die Vorbereitung zur Arbeitszeit. Vergleichen Sie beide Angebote auf derselben Brutto- oder Nettobasis."
  },
  "nakit-pisti-hesaplayici": {
    "tr": "Düzenli giderlerden düzenli geliri çıkarın. Tek seferlik tahsilatı her ay gelir saymak kalan süreyi olduğundan uzun gösterir.",
    "en": "Subtract recurring income from monthly costs. Counting a one-off payment every month will overstate the remaining time.",
    "de": "Ziehen Sie laufende Einnahmen von monatlichen Kosten ab. Eine monatlich angesetzte Einmalzahlung verlängert die Prognose künstlich."
  },
  "stok-yeniden-siparis-hesaplayici": {
    "tr": "Günde sekiz satış ve beş gün teslim süresi 40 adet gerektirir. Güvenlik stokunu eklerken hafta sonunu da hesaba katın.",
    "en": "Eight sales a day over five days require 40 units before safety stock. Check whether weekends extend delivery time.",
    "de": "Acht Verkäufe täglich erfordern für fünf Tage 40 Stück vor der Reserve. Prüfen Sie, ob Wochenenden die Lieferzeit verlängern."
  },
  "oran-arastirmasi-orneklem-planlayici": {
    "tr": "Hata payını yarıya indirip gereken örneklemi tekrar hesaplayın. Karşılaştırmada evren büyüklüğünü ve güven düzeyini sabit tutun.",
    "en": "Halve the margin of error and recalculate the sample. Keep population size and confidence level fixed for comparison.",
    "de": "Halbieren Sie die Fehlerspanne. Lassen Sie für den Vergleich Grundgesamtheit und Konfidenzniveau unverändert."
  },
  "guven-araligi-hesaplayici": {
    "tr": "8/10 ve 80/100 aynı başarı oranını verir. Belirsizliği görmek için örneklem büyüklüğünü ve iki aralığın genişliğini karşılaştırın.",
    "en": "8 out of 10 and 80 out of 100 give the same proportion. Compare interval widths alongside the sample sizes.",
    "de": "8 von 10 und 80 von 100 ergeben denselben Anteil. Vergleichen Sie Stichprobengrößen und Intervallbreiten."
  },
  "toplanti-maliyeti-hesaplayici": {
    "tr": "Dört kişinin yarım saatlik toplantısı iki kişi-saat tutar. Son on dakikaya yalnız iki kişi kalırsa bu bölümü ayrı hesaplayın.",
    "en": "Four people meeting for half an hour use two person-hours. Price the last ten minutes separately if two people leave.",
    "de": "Eine halbe Stunde mit vier Personen ergibt zwei Personenstunden. Rechnen Sie bei früherem Gehen die Schlusszeit getrennt."
  },
  "vardiya-kapsama-hesaplayici": {
    "tr": "Gece yarısını aşan vardiyayı iki güne ayırın. Devir saatinde boşluk veya aynı kişinin iki kez sayılması toplamı değiştirebilir.",
    "en": "Split overnight shifts at midnight. Check handover periods for gaps or a person counted on both shifts.",
    "de": "Teilen Sie Nachtschichten um Mitternacht. Achten Sie bei der Übergabe auf Lücken und doppelt gezählte Personen."
  },
  "zaman-bloklama-plani": {
    "tr": "Ardışık işlerin arasına hazırlık payı koyun. Son iş mesai dışına taşıyorsa önce yarıda kesilebilen etkinliği kaydırın.",
    "en": "Leave setup time between tasks. If the last block runs past closing time, move an interruptible task first.",
    "de": "Planen Sie Rüstzeit zwischen Aufgaben ein. Verschieben Sie bei Überziehung zuerst eine unterbrechbare Tätigkeit."
  },
  "pomodoro-oturum-planlayici": {
    "tr": "Dört odak aralığının arasında üç kısa mola vardır. Son uzun molayı bitiş saatine dahil edip etmediğinizi kontrol edin.",
    "en": "Four focus periods have three gaps between them. Decide whether the finish time includes a longer break after the last period.",
    "de": "Vier Arbeitsblöcke haben drei Pausen dazwischen. Prüfen Sie, ob die lange Pause am Schluss zur Endzeit zählt."
  },
  "etkinlik-kontrol-listesi-olusturucu": {
    "tr": "Önceden yapılacak rezervasyonlarla etkinlik günü kontrollerini ayırın. Mekân değişirse katılımcılara haber verecek kişiyi belirleyin.",
    "en": "Separate advance bookings from event-day checks. Assign someone to notify attendees if the venue changes.",
    "de": "Trennen Sie Reservierungen von Kontrollen am Veranstaltungstag. Legen Sie fest, wer bei Ortswechsel die Gäste informiert."
  },
  "embedding-parca-ortusme-planlayici": {
    "tr": "Parça boyutundan örtüşmeyi çıkarın. Boyut 500, örtüşme 50 ise sonraki parça 450 birim ileriden başlar.",
    "en": "Subtract overlap from chunk size. With a size of 500 and overlap of 50, each new chunk starts 450 units later.",
    "de": "Ziehen Sie die Überlappung von der Blocklänge ab. Bei 500 Einheiten und 50 Überlappung verschiebt sich der Start um 450."
  },
  "arac-cagrisi-json-dogrulayici": {
    "tr": "Miktarı bir kez sayı, bir kez metin olarak deneyin. Alanın varlığı alıcı uygulamanın beklediği türü garanti etmez.",
    "en": "Try the quantity once as a number and once as text. A present field can still have the wrong type for the receiver.",
    "de": "Testen Sie die Menge als Zahl und als Text. Ein vorhandenes Feld kann trotzdem den falschen Typ für den Empfänger haben."
  },
  "doi-toplu-dogrulayici": {
    "tr": "Kaynağın sonundaki nokta cümleye ait olabilir. DOI biçimi geçerli görünse de yayının varlığını ayrıca doğrulayın.",
    "en": "A final period may belong to the citation sentence. Verify publication separately even when the DOI looks well formed.",
    "de": "Ein Punkt am Ende kann zum Satz gehören. Prüfen Sie die Veröffentlichung separat, auch wenn die DOI formal passt."
  },
  "literatur-eleme-karar-gunlugu": {
    "tr": "İki okur aynı makalede ayrışırsa dahil etme ve dışlama nedenlerini ayrı tutun. Yeniden incelemede tartışmalı ölçüte dönün.",
    "en": "When two readers disagree, retain both inclusion and exclusion reasons. Revisit the disputed criterion at the next review.",
    "de": "Bei Uneinigkeit bleiben beide Begründungen erhalten. Prüfen Sie das strittige Kriterium in der nächsten Runde erneut."
  },
  "kanit-tablosu-tekillestirici": {
    "tr": "Aynı çalışma farklı dizinlerde görünebilir. Önce kimlikleri, ardından sürümleri ve örneklemleri karşılaştırarak katılımcıları iki kez saymayın.",
    "en": "One study can appear in several indexes. Compare IDs, versions and samples before counting participants across reports.",
    "de": "Eine Studie kann in mehreren Datenbanken erscheinen. Vergleichen Sie Kennungen, Fassungen und Stichproben vor der Zählung."
  }
};

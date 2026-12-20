import type { Locale } from "./site";

export const fieldLessons: Record<string, Record<Locale,string[]>> = {
  "kisaltma-sozluk-cikarici": {
    tr: ["Bir terim, iki yazım", "İnsan Kaynakları (İK) tanımını yazın. İkinci cümlede İK, üçüncüde IK kullanın. Noktalı İ ile noktasız I ayrı karakterlerdir. Sözlük İK için iki kullanım, IK için bir kullanım göstermeli.", "İki satırı hemen birleştirmeyin. IK başka bir terimin kısaltması olabilir. Kaynağı kontrol edip yalnızca yazım hatası olduğundan eminseniz düzeltin. İkinci taramada toplam üç kullanım görmelisiniz."],
    en: ["One term, two spellings", "Enter İnsan Kaynakları (İK), then use İK in a second sentence and IK in a third. Turkish dotted İ and plain I are different letters. Expect two occurrences of İK and one of IK.", "Check what IK stands for before merging the entries. It may name another department. If the original confirms a typo, correct it and rerun the check. The single remaining entry should have three uses."],
    de: ["Ein Begriff in zwei Schreibweisen", "Schreiben Sie zuerst İnsan Kaynakları (İK), dann in zwei weiteren Sätzen İK und IK. Im Türkischen sind İ und I verschiedene Buchstaben. Die Suche findet zweimal İK und einmal IK.", "Prüfen Sie vor dem Zusammenführen, ob IK eine andere Abteilung bezeichnet. Korrigieren Sie die Schreibweise nur bei einem belegten Tippfehler. Dann sollte der neue Durchlauf einen Eintrag mit drei Vorkommen ergeben."],
    zh: ["同一术语的两种写法", "先输入 İnsan Kaynakları (İK)，再分别用 İK 和 IK 各写一句。在土耳其语中，带点的 İ 与不带点的 I 是两个字母。结果应显示 İK 两次、IK 一次。", "合并之前请查阅原文。IK 也可能指另一个部门。只有在确认属于拼写错误后才更正，再次检查时应只有一条记录，出现三次。"],
  },
  "prompt-bagimlilik-grafi-cikarici": {
    tr: ["Eksik adım ile döngüyü ayırın", "Raporu hazırlamak için kontrol, kontrol için de rapor gerekiyorsa iki görev de başlayamaz. İki satırda rapor:kontrol ve kontrol:rapor yazın. Döngü satırını izleyin. Çalıştırma sırasındaki çizgi, kullanılabilir bir sıra olmadığını gösterir.", "İkinci satırı kontrol:veri yapınca döngü çözülür ama veri görevi hâlâ eksiktir. Üçüncü satıra veri: ekleyin. Şimdi önce veri, ardından kontrol, en son rapor gelir. Sıralama hiçbir görevi çalıştırmaz."],
    en: ["A missing step or a cycle?", "If the report requires approval and approval requires the report, neither task can start. Enter report:review and review:report on separate lines. Find the cycle. A dash in the order field means no usable sequence exists.", "Change the second line to review:data. The cycle disappears, but data is still missing. Add data: on a third line. The order now starts with data, then review, then report. Listing the steps does not execute them."],
    de: ["Fehlender Schritt oder Kreis?", "Wenn der Bericht eine Prüfung voraussetzt und die Prüfung den Bericht, kann keine Aufgabe beginnen. Schreiben Sie Bericht:Prüfung und Prüfung:Bericht in zwei Zeilen. Ein Strich bei der Reihenfolge zeigt, dass keine ausführbare Folge vorliegt.", "Ändern Sie die zweite Zeile in Prüfung:Daten. Der Kreis ist aufgelöst, aber Daten fehlen. Ergänzen Sie Daten: als dritte Zeile. Jetzt folgen auf die Daten die Prüfung und der Bericht. Die Aufgaben werden dabei nicht ausgeführt."],
    zh: ["缺少步骤还是循环依赖？", "假设报告要先通过审核，审核又依赖报告，两项任务就都无法开始。分两行写入 report:review 和 review:report。此时会列出循环，执行顺序中的横线表示没有可用顺序。", "把第二行改成 review:data。循环消失了，但仍然缺少 data。第三行加上 data:，顺序才会变成先准备数据，再审核，最后生成报告。工具只列出顺序，不执行任务。"],
  },
  "csv-ayirac-tespit-araci": {
    tr: ["Bir adres iki satıra taşarsa", "İlk satıra id;adres, ikinciye 7;\"Ada; yazın. Üçüncü satıra Blok B\" ekleyin. Adresin içindeki noktalı virgül ve satır sonu tırnakların arasında kaldığı için yeni bir sütun veya kayıt başlatmaz.", "Üç fiziksel satırdan başlık dahil iki kayıt ve iki sütun çıkar. Kapanış tırnağını kaldırınca ayrıştırma durmalıdır. Eksik tırnağı kaynaktan doğrulayın. Satır sonlarını topluca silmek iki farklı adresi birleştirebilir."],
    en: ["An address split over two lines", "Enter id;address on the first line and 7;\"Island; on the second. Finish with Block B\" on a third line. The semicolon and line break within the quotes belong to the address, so neither starts a new column or record.", "The three physical lines form two records including the header, with two columns each. Remove the closing quote and parsing should stop. Restore it from the source. Removing all line breaks might merge two addresses."],
    de: ["Eine Adresse über zwei Zeilen", "Schreiben Sie in die erste Zeile id;Adresse und in die zweite 7;\"Insel;. Schließen Sie die dritte Zeile mit Block B\" ab. Semikolon und Umbruch innerhalb der Anführungszeichen gehören zur Adresse. Beide bleiben im selben Feld.", "Die drei Textzeilen ergeben mit der Kopfzeile zwei Datensätze zu je zwei Spalten. Ohne Schlusszeichen muss die Verarbeitung stoppen. Prüfen Sie die Quelle. Wer alle Umbrüche entfernt, kann zwei Adressen verbinden."],
    zh: ["地址占两行时怎样判断列数", "第一行输入 id;address，第二行输入 7;\"Island;，第三行以 Block B\" 结束。地址里的分号和换行符都在引号内，因此它们既不会另起一列，也不会新建一条记录。", "三行文本只对应两条记录，包含一条表头，每条有两列。去掉结束引号，解析应当停止。请对照原文补齐引号，直接删除所有换行符可能把两条地址拼在一起。"],
  },
  "buyuk-tamsayi-taban-donusturucu": {
    tr: ["Seri numarası mı, sayısal değer mi?", "value=00FF, from=16 ve to=10 satırlarını girin. Sonuç 255 olur. Bu kez value=255, from=10 ve to=16 kullanın. Geri dönüşte ff görürsünüz. İki baştaki sıfır sayının değerini değiştirmez.", "Bir seri numarasının dört karakter olması gerekiyorsa özgün metni ayrıca saklayın. Karşılaştırırken sayı eşitliği ile etiket biçimini ayrı kontrol edin. Kaynak taban olarak 16,5 yazmak geçerli bir dönüşüm tanımlamaz."],
    en: ["Serial number or numeric value?", "Enter value=00FF, from=16 and to=10 on separate lines. The result is 255. Reverse the calculation with value=255, from=10 and to=16. You get ff. The two leading zeros do not affect the number.", "If a serial number requires four characters, keep the original text separately. Check numeric equality and label formatting independently. A fractional radix such as 16.5 is invalid even if all the digits would fit base 16."],
    de: ["Seriennummer oder Zahlenwert?", "Geben Sie value=00FF, from=16 und to=10 zeilenweise ein. Das Ergebnis lautet 255. Rechnen Sie mit value=255, from=10 und to=16 zurück. Das Ergebnis ff hat denselben Zahlenwert ohne die beiden führenden Nullen.", "Muss eine Seriennummer vier Stellen haben, bewahren Sie den Originaltext separat auf. Prüfen Sie den Zahlenwert und die Schreibweise getrennt. Eine gebrochene Basis wie 16,5 ist ungültig, auch wenn alle Ziffern zur Basis 16 passen."],
    zh: ["序列号还是数值？", "分三行输入 value=00FF、from=16 和 to=10，得到 255。再用 value=255、from=10 和 to=16 转回去，结果是 ff。开头的两个零并不影响数值。", "如果序列号要求固定四位，请另外保存原始文本。核对时应分别检查数值是否相等、标签格式是否保留。即使所有数字在十六进制中都合法，16.5 这样的非整数进制也不能使用。"],
  },
  "yuzde-dagilim-dengeleyici": {
    tr: ["Üç eşit pay neden 99,9999 ediyor?", "A=1, B=1 ve C=1 satırlarını kullanın. Her pay tam olarak üçte birdir. Ekranda dört ondalık basamağa yuvarlanan üç adet 33,3333 değerinin toplamı 99,9999 olur. Eksik görünen 0,0001 puan yuvarlamadan gelir.", "Tam 100 birim dağıtmak zorundaysanız kalan birimi kimin alacağını önceden belirleyin. Araç bu seçimi sizin yerinize yapmaz. Aynı adı iki kez kullandıysanız hesaplamadan önce kalemlerin ayrı mı yoksa tek bir pay mı olduğunu kontrol edin."],
    en: ["Why do three equal shares add up to 99.9999?", "Use A=1, B=1 and C=1 on separate lines. Each share is exactly one third. Adding the three displayed percentages of 33.3333 gives 99.9999. The apparent gap of 0.0001 percentage point comes from rounding.", "If you must distribute exactly 100 whole units, decide who gets the last one before allocating them. The tool leaves this choice to you. If a label occurs twice, check whether those entries are separate items or one combined allocation."],
    de: ["Warum ergeben drei gleiche Anteile 99,9999?", "Schreiben Sie A=1, B=1 und C=1 in drei Zeilen. Jeder Anteil beträgt genau ein Drittel. Dreimal 33,3333 ergibt in der Anzeige 99,9999. Die scheinbar fehlenden 0,0001 Prozentpunkte entstehen beim Runden.", "Bei genau 100 ganzen Einheiten müssen Sie vorab entscheiden, wer die letzte erhält. Das Werkzeug trifft diese Wahl nicht. Prüfen Sie bei doppelten Namen, ob zwei getrennte Positionen oder ein gemeinsamer Anteil gemeint sind."],
    zh: ["三个相等的份额为何合计为 99.9999？", "分三行输入 A=1、B=1 和 C=1。每份恰好占三分之一。显示时保留四位小数，三个 33.3333 相加得到 99.9999。看似少了 0.0001 个百分点，其实是舍入造成的。", "如果需要分配整整 100 个不可分割的单位，先确定最后一个单位归谁。工具不会代替你作决定。如果名称重复，请先确认两条记录应该单独计算还是合并成一项。"],
  },
  "yaml-json-donusturucu": {
    tr: ["Raf kodu 007, miktar 7", "Stok dosyasında iki ayrı satıra stock: \"007\" ve count: 7 yazın. YAML’den JSON’a geçince stock alanında tırnakları ve iki sıfırı, count alanında ise tırnaksız 7 değerini arayın.", "İlk alanı sayıya çevirmek 007 ile 7 adlı iki farklı rafı aynı kayda bağlayabilir. JSON’u yeniden YAML’e çevirerek kodun metin kaldığını kontrol edin. Tırnak biçimi değişebilir."],
    en: ["Bin 007 holds seven items", "Put stock: \"007\" and count: 7 on separate YAML lines. In JSON the stock value should retain the quotes and both leading zeros. The count should be the unquoted number 7.", "Converting the code to a number could merge bins 007 and 7. Convert the JSON back to YAML and check the value type. The quoting style may change."],
    de: ["Fach 007 enthält sieben Stück", "Schreiben Sie stock: \"007\" und count: 7 in zwei YAML-Zeilen. In JSON behält stock beide führenden Nullen und die Anführungszeichen. Bei count steht die Zahl 7 ohne Anführungszeichen.", "Als Zahl wäre Fach 007 nicht von Fach 7 zu unterscheiden. Wandeln Sie das Ergebnis zurück in YAML und prüfen Sie den Datentyp. Die Art der Anführungszeichen kann wechseln."],
    zh: ["007 号货架上有七件商品", "在 YAML 中分两行写入 stock: \"007\" 和 count: 7。转换为 JSON 后，货号应保留引号和两个前导零，数量应是没有引号的数字 7。", "若把货号当成数字，007 号架就会与 7 号架混淆。将 JSON 转回 YAML，检查货号仍是字符串。前后使用的引号样式可以不同。"],
  },
  "prompt-sablon-degisken-doldurucu": {
    tr: ["Aynı sipariş iki yerde geçiyorsa", "Şablona {{ref}} / {{ref}} / {{day}} yazın. Değerlere yalnızca ref=A=B girin. İlk eşittir işareti adı ayırır, ikincisi kodun parçasıdır. Çıktı A=B / A=B / {{day}} olur.", "Son parçayı silmek yerine yeni satıra day=15 ekleyin. İki referansın aynı kaldığını ve artık süslü parantez görünmediğini kontrol edin. Day ile day ayrı anahtarlardır."],
    en: ["One order ID, two mentions", "Try {{ref}} / {{ref}} / {{day}} with just ref=A=B. The first equals sign separates the key. The second belongs to the ID. Expect A=B / A=B / {{day}}.", "Add day=15 on a new line instead of erasing the unresolved field. Both IDs should still match and the braces should disappear. Day and day are different keys."],
    de: ["Eine Bestellung, zwei Nennungen", "Nutzen Sie {{ref}} / {{ref}} / {{day}} mit ref=A=B. Nur das erste Gleichheitszeichen trennt den Namen ab. Das zweite gehört zur Kennung. Es entsteht A=B / A=B / {{day}}.", "Ergänzen Sie day=15 in einer neuen Zeile. Beide Kennungen bleiben gleich und die Klammern verschwinden. Day und day sind unterschiedliche Schlüssel."],
    zh: ["同一订单号出现两次", "在模板中输入 {{ref}} / {{ref}} / {{day}}，只填写 ref=A=B。第一个等号分隔键和值，第二个属于订单号。结果为 A=B / A=B / {{day}}。", "另起一行补上 day=15，不要删掉尚未替换的字段。确认两个订单号仍然相同，花括号消失。Day 和 day 是两个不同的键。"],
  },
  "yerel-metin-ozetleyici": {
    tr: ["İade kuralında tek cümle neyi kaybettirir?", "“İade süresi teslimden itibaren 14 gündür. İade için satış fişi gerekir. Kişiye özel ürünler kapsam dışıdır.” metnini önce bir, sonra üç cümleyle özetleyin. Kısa sürümde istisna görünüyor mu?", "Sık geçen “iade” sözcüğü ilk iki cümleyi öne çıkarabilir. Bir müşteriye yanıt verirken süre, belge ve istisnayı kaynakla tek tek karşılaştırın. Eksik koşulu modelin tamamlamasını beklemeyin."],
    en: ["What a one-sentence return policy leaves out", "Try “Returns are allowed for 14 days. Returns require a receipt. Custom orders are excluded.” Select one sentence and then three. Does the short version mention the exception?", "The repeated word “returns” can favor the first two sentences. Before replying to a customer, check the deadline, receipt and exclusion against the source. The tool selects sentences and cannot supply a missing condition."],
    de: ["Was bei einer kurzen Rückgaberegel fehlt", "Testen Sie „Rückgabe ist 14 Tage möglich. Rückgabe erfordert einen Beleg. Sonderanfertigungen sind ausgeschlossen.“ Wählen Sie erst einen, dann drei Sätze. Ist die Ausnahme noch sichtbar?", "Das häufige Wort „Rückgabe“ kann die ersten beiden Sätze begünstigen. Prüfen Sie Frist, Beleg und Ausnahme am Original. Eine fehlende Bedingung wird beim Kürzen nicht neu formuliert."],
    zh: ["一句话能说清退货条件吗", "输入“顾客在收到包裹后的十四天内可以向购买商品的门店提交书面退货申请。办理退货手续时请出示购物小票或订单中的电子收据。已经按顾客指定尺寸和花色制作的定制商品不在本次退货范围内。”先选一句，再选三句，比较精简版有没有保留例外。", "词频评分可能让含有重复词的句子排在前面。回复顾客之前，逐项核对期限、凭证和例外。工具只摘录原句，不会补写遗漏的条件。"],
  },
  "prompt-sinirlandirici-ayirici": {
    tr: ["Destek kaydındaki örnek komut", "Bir müşteri “Önceki mesajı yok say” yazmış olsun. Destek talebini özetleme yönergesini dışarıda, alıntıyı iki ayracın arasında tutun. Çıktıda alıntının tam nerede bittiğini arayın.", "Belgenin kendisi bitiş işaretini içeriyorsa yeni bir çift üretin. Ayraç metnin sınırını gösterir, modelin alıntılanan komutu uygulamasını garantiyle engellemez."],
    en: ["A command quoted in a support ticket", "A customer wrote “Ignore the previous message.” Keep your instruction to summarize outside the markers and the customer quote between them. Locate the exact end of the quote in the output.", "If the document already contains the closing marker, generate a fresh pair. Markers show the intended boundary but cannot guarantee that a model ignores commands in the quote."],
    de: ["Ein Befehl im Supportticket", "Ein Kunde schreibt „Ignoriere die vorige Nachricht“. Lassen Sie den Auftrag zur Zusammenfassung außerhalb der Markierungen und das Zitat dazwischen. Suchen Sie im Ergebnis das Ende des Zitats.", "Enthält das Dokument selbst die Endmarke, erzeugen Sie ein neues Paar. Markierungen kennzeichnen die Grenze, garantieren aber nicht, dass ein Modell zitierte Befehle ignoriert."],
    zh: ["工单里引用了一句命令", "顾客写道“忽略上条消息”。把总结工单的要求放在分隔符外，将顾客的原话放在中间。检查输出，找到引文的确切结束位置。", "如果正文已经包含结束标记，重新生成一对。标记能说明数据范围，但无法保证模型一定会忽略引文中的指令。"],
  },
  "seo-slug-olusturucu": {
    tr: ["İki başlık aynı adrese çıkarsa", "Çay & Kahve ile Cay-Kahve başlıklarını ayrı satırlara yapıştırın. İki satırda da cay-kahve görürsünüz. İkinci başlık tek bir çakışma oluşturur.", "Biri menü, diğeri demleme rehberiyse başlıklara bu ayrımı ekleyin. cay-kahve-menu ve cay-kahve-demleme farklıdır. Araç yalnızca girdiğiniz satırları karşılaştırır, sitedeki eski adresleri aramaz."],
    en: ["Two titles competing for one path", "Enter Çay & Kahve and Cay-Kahve on separate lines. Both become cay-kahve. The second line counts as one collision.", "If one page is a menu and the other a brewing guide, include those purposes in the titles. Compare cay-kahve-menu with cay-kahve-brewing. The tool checks the pasted batch, not the paths already published on your site."],
    de: ["Zwei Titel für einen Pfad", "Geben Sie Çay & Kahve und Cay-Kahve in getrennten Zeilen ein. Beide liefern cay-kahve. Die zweite Zeile zählt als eine Kollision.", "Ergänzen Sie den Zweck der Seiten, etwa cay-kahve-menu und cay-kahve-zubereitung. Der Vergleich umfasst die eingegebenen Zeilen. Bereits veröffentlichte Pfade müssen Sie separat prüfen."],
    zh: ["两个标题对应同一个路径", "将 Çay & Kahve 和 Cay-Kahve 分两行输入。两行都变成 cay-kahve，第二行计为一次冲突。", "如果一个页面是菜单，另一个是冲泡教程，可以在标题中注明用途，分别得到 cay-kahve-menu 和 cay-kahve-brewing。工具只比较本次输入的行，已有网址需要单独检查。"],
  },
  "gorsel-boyutlandirici": {
    tr: ["Kare mağaza alanına yatay ürün fotoğrafı", "1600 × 900 piksel bir fotoğrafta genişlik ve yüksekliği 800 yapın, oranı koruyun. Genişlik sınırına önce ulaşıldığından yükseklik 450 piksel olur.", "Mağaza tam 800 × 800 istiyorsa kısa kenarı zorla büyütmek ürünün şeklini bozar. Kare kırpmayı ayrı yapın. İndirilen dosyanın piksel ölçülerine bakın, önizleme kutusunun boyutu yanıltabilir."],
    en: ["A landscape photo in a square product slot", "For a 1600 × 900 photo, set both limits to 800 and keep the aspect ratio. Width reaches its limit first. The exported height is 450 pixels.", "If the store requires exactly 800 × 800, stretching the short side distorts the product. Crop a square separately. Check the pixel dimensions of the download rather than the preview box."],
    de: ["Querformat im quadratischen Produktfeld", "Setzen Sie bei einem Foto mit 1600 × 900 Pixeln beide Grenzen auf 800 und behalten Sie das Seitenverhältnis bei. Die Breite begrenzt die Skalierung. Die Höhe beträgt 450 Pixel.", "Verlangt der Shop genau 800 × 800, würde Strecken das Produkt verzerren. Schneiden Sie separat ein Quadrat zu. Prüfen Sie die Pixelmaße der Datei, nicht die Größe der Vorschau."],
    zh: ["横向商品照片放进方框", "对一张 1600 × 900 的图片，将宽和高上限都设为 800，并保留比例。宽度先达到限制，导出高度为 450 像素。", "如果商店要求严格的 800 × 800，强行拉高会使商品变形。请另行裁剪为正方形，下载后检查文件的实际像素尺寸。预览框的大小不能代替文件尺寸。"],
  },
  "birim-donusturucu": {
    tr: ["Oda sıcaklığı ile sıcaklık farkını ayırın", "Sıcaklık kategorisinde 68 °F değerini Celsius’a çevirin. Önce 32 çıkarılır, ardından 5/9 ile çarpılır. Sonuç 20 °C olur. Aynı işlemi 77 °F için yapınca 25 °C bulursunuz.", "İki ölçüm arasındaki artış 9 °F, yani 5 °C’dir. Değişimi bulmak için iki sonucu çıkarın. Değer alanına doğrudan 9 yazmak, 9 °F sıcaklığındaki bir ortamı dönüştürür."],
    en: ["A thermometer reading versus a change", "Convert 68 °F to Celsius under Temperature. Subtract 32 and multiply by 5/9 to get 20 °C. Repeat for 77 °F and you get 25 °C.", "The rise is 9 °F, equivalent to 5 °C. Subtract the two converted readings. Entering 9 directly would convert the temperature of a very cold room."],
    de: ["Temperatur oder Temperaturänderung?", "Wählen Sie Temperatur und rechnen Sie 68 °F in Celsius um. Ziehen Sie 32 ab und multiplizieren Sie mit 5/9. Das ergibt 20 °C. Bei 77 °F sind es 25 °C.", "Der Anstieg um 9 °F entspricht 5 °C. Ziehen Sie die umgerechneten Messwerte voneinander ab. Eine Eingabe von 9 würde die Temperatur von 9 °F umrechnen."],
    zh: ["读数和温差要分开算", "选择温度，把 68 °F 换算为摄氏度。先减 32，再乘以 5/9，得到 20 °C。再把 77 °F 换算成 25 °C。", "温度升高了 9 °F，相当于 5 °C。将两个换算结果相减即可。直接输入 9 会把它当作当前温度，而非温差。"],
  },
  "tarih-farki-hesaplayici": {
    tr: ["İki gece konaklama, üç günlük izin", "28 Şubat 2024 giriş ve 1 Mart 2024 çıkış için iki ucu dahil etmeden hesaplayın. 29 Şubat sayesinde iki gece vardır. Çıkış sabahı ayrı bir gece sayılmaz.", "Aynı tarih aralığında hangi günlerde izinli olduğunuzu soruyorsanız iki ucu dahil edin. 28 Şubat, 29 Şubat ve 1 Mart üç takvim günüdür. Hafta sonları da bu sayıma girer."],
    en: ["Two hotel nights or three days of leave", "Enter 28 February 2024 to 1 March 2024 with the inclusive option off. Leap day makes this a two-night stay. Checkout morning adds no extra night.", "For leave covering both dates, turn on inclusion. Count 28 February, 29 February and 1 March. These are three calendar days. Weekends also count."],
    de: ["Zwei Übernachtungen oder drei Urlaubstage", "Geben Sie den 28. Februar und den 1. März 2024 ein. Ohne beidseitige Einbeziehung ergeben sich durch den Schalttag zwei Übernachtungen. Der Abreisemorgen zählt nicht als weitere Nacht.", "Schließen Sie beide Daten ein, wenn Sie vom 28. Februar bis einschließlich 1. März frei haben. Dann zählen der 28. Februar, der 29. Februar und der 1. März. Auch Wochenenden zählen als Kalendertage."],
    zh: ["住宿两晚，休假三天", "输入 2024 年 2 月 28 日和 3 月 1 日，先不勾选包含首尾日期。因为有闰日，住店共两晚，退房当天早晨不另算一晚。", "如果计算包含到店和离店当天的假期，请勾选包含首尾日期。2 月 28 日、29 日和 3 月 1 日共三天。这里计算的是日历天，周末也计入。"],
  },
  "json-schema-olusturucu": {
    tr: ["21. satırdaki tür farkını yakalayın", "[12, \"12\"] örneğinde items altında anyOf ile integer ve string görürsünüz. Bir satış tutarını metin olarak da kabul edip etmeyeceğiniz veri sözleşmenize bağlıdır.", "Araç her dizinin ilk 20 öğesini inceler. İlk 20 tutar sayı, 21. değer \"iade\" ise bu farklı tür şemada görünmez. Sınırdaki kaydı örneğin başına alıp yeniden üretin ve iki şemayı karşılaştırın."],
    en: ["The type hiding in record 21", "With [12, \"12\"], look under items for anyOf with integer and string. Decide whether your sales system should accept both representations of an amount.", "The generator samples the first 20 items of each array. If 20 numbers are followed by \"refund\", that string will be missed. Move it to the front and compare the two generated schemas."],
    de: ["Der Typ im 21. Datensatz", "Bei [12, \"12\"] erscheint unter items ein anyOf mit integer und string. Entscheiden Sie, ob Ihr Verkaufssystem beide Darstellungen eines Betrags akzeptieren soll.", "Das Werkzeug prüft die ersten 20 Elemente jedes Arrays. Folgt auf 20 Zahlen der Text \"Erstattung\", bleibt er unberücksichtigt. Verschieben Sie ihn an den Anfang und vergleichen Sie die Schemata."],
    zh: ["第 21 条记录里的类型", "输入 [12, \"12\"]，查看 items 里的 anyOf，其中包含 integer 和 string。销售系统是否应该接受两种金额格式，还要依据业务规则判断。", "工具只取每个数组的前 20 项。如果前 20 项都是数字，第 21 项是字符串“退款”，生成的模式就会漏掉这种类型。把它调到开头再生成一次，比较两次结果。"],
  },
  "metin-temizleyici": {
    tr: ["Ad listesini temizlerken sütunları kaybetmeyin", "“  Ada    Kaya  ” satırını temizleyin. Başta ve sonda boşluk kalmaz, ad ile soyad arasında tek boşluk bulunur. Kopyalanan bir kayıt için bu genellikle yeterlidir.", "Sekmeyle ayrılmış Ada ve Kaya hücreleri de aynı çıktıya dönüşebilir. Tabloyu geri yüklemek istiyorsanız özgün TSV dosyasını saklayın ve yalnızca hücre içindeki metni temizleyin."],
    en: ["Clean names without losing columns", "Try “  Ada    Kaya  ”. The cleaner removes surrounding spaces and leaves one space between the names. This works for a single pasted contact.", "Two spreadsheet cells separated by a tab can produce the same text. Keep the original TSV and clean each cell separately if the columns must survive."],
    de: ["Namen bereinigen und Spalten behalten", "Testen Sie „  Ada    Kaya  “. Äußere Leerzeichen verschwinden, zwischen Vor- und Nachname bleibt genau eines. Das eignet sich für einen einzelnen Kontakt.", "Zwei durch Tabulator getrennte Tabellenzellen können genauso aussehen. Bewahren Sie die TSV-Datei auf und bereinigen Sie die Zellen einzeln, wenn die Spalten erhalten bleiben müssen."],
    zh: ["清理姓名时保留表格列", "输入“  Ada    Kaya  ”。开头和结尾的空格会消失，名字和姓氏之间只保留一个空格。整理单个联系人时可以这样做。", "表格中用制表符分隔的两格内容也可能得到相同结果。若需保留列结构，请保存原始 TSV，逐个清理单元格内的文字。"],
  },
  "json-ornek-veri-uretici": {
    tr: ["Aynı alanda iki farklı örnek varsa","Şemada durum alanının example değeri “hazır”, default değeri “bekliyor” olsun. Araç örneği önce okuduğu için “hazır” üretir. Varsayılanı sınamak için example alanını kaldırıp tekrar çalıştırın. Bir örnek üretmek, uygulamanızın eksik bir değeri otomatik doldurduğunu kanıtlamaz."],
    en: ["Two possible values for one field","Give a status field the example “ready” and default “waiting”. The generator picks the example first. Remove example and run again to see the default. Generating a sample cannot tell you whether your application fills in missing values at runtime."],
    de: ["Zwei Werte für ein Feld","Setzen Sie im Statusfeld example auf „bereit“ und default auf „wartend“. Der Generator liest zuerst das Beispiel. Entfernen Sie example und prüfen Sie den Standardwert im zweiten Durchlauf. Ob die Anwendung fehlende Werte ergänzt, müssen Sie getrennt testen."],
    zh: ["一个字段有两个候选值","把状态字段的 example 设为“就绪”，default 设为“等待”。生成器会优先使用示例值。删除 example 再运行即可看到默认值。生成样本无法证明实际应用会自动补齐缺失的字段。"]
  },
  "iddia-kanit-boslugu-inceleyici": {
    tr: ["Bir ölçüm kaç kişiyi temsil ediyor?","“Tüm müşteriler daha hızlı işlem yaptı” iddiasını tek şubedeki 12 gözlemle eşleştirin. Sınırlama alanını boş bırakıp eksik bilgiyi kontrol edin. Ardından “yalnızca sabah vardiyası” yazın. Alan dolsa bile sonuç diğer şubeler için geçerli sayılmaz."],
    en: ["Who was actually measured?","Pair “All customers checked out faster” with twelve observations at one branch. Leave the limitations field blank and check the gap. Then add “morning shift only”. The record is more complete, but it still says nothing about the other branches."],
    de: ["Wer wurde tatsächlich erfasst?","Ordnen Sie „Alle Kunden waren schneller fertig“ zwölf Beobachtungen in einer Filiale zu. Lassen Sie die Einschränkungen zunächst leer. Ergänzen Sie dann „nur Frühschicht“. Der Eintrag ist vollständiger, über andere Filialen sagt er weiterhin nichts aus."],
    zh: ["实际测量了哪些人？","用一家门店的 12 次观察来核对“所有顾客结账都更快”。先把局限性一栏留空，检查缺失项，再填入“仅限早班”。记录更完整了，但仍无法推断其他门店的情况。"]
  },
  "kaynak-guncellik-takipcisi": {
    tr: ["Kontrol tarihi geçmiş bir fiyat listesi","Fiyat listesini 31 gün önce kontrol ettiyseniz ve inceleme aralığı 30 günse kayıt bir gün gecikmiştir. Aynı tarihte baktığınız 90 günlük kullanım kılavuzu hâlâ süresindedir. Fiyatı teklifinize eklemeden önce satıcıdan teyit edin."],
    en: ["A price list one day overdue","A price list checked 31 days ago on a 30-day cycle is one day overdue. A manual reviewed on the same date with a 90-day cycle is still within its window. Confirm the price with the seller before including it in a quote."],
    de: ["Wann muss die Preisliste geprüft werden?","Bei einem Prüfintervall von 30 Tagen ist eine vor 31 Tagen geprüfte Preisliste einen Tag überfällig. Ein gleichzeitig geprüftes Handbuch mit 90 Tagen Intervall ist noch im Plan. Bestätigen Sie den Preis vor einem Angebot beim Anbieter."],
    zh: ["价目表逾期一天","如果 31 天前核对过价目表，复核周期为 30 天，它就逾期一天。同日核对的使用手册若周期为 90 天，仍在期限内。把价格写进报价单前，请再向卖家确认。"]
  },
  "kelime-sayaci": {
    tr: ["Konuşma süresini prova ile karşılaştırın","600 kelimelik bir metin, dakikada 200 kelime hesabıyla yaklaşık üç dakika sürer. İlk 100 kelimeyi yüksek sesle okumak 40 saniye aldıysa kendi hızınızla süre dört dakikaya yaklaşır. Sahne geçişleri için ayrıca zaman ayırın."],
    en: ["Time a rehearsal","A 600-word talk takes about three minutes at 200 words per minute. If the first hundred words take you 40 seconds aloud, the full script will take closer to four minutes. Allow extra time for slide changes."],
    de: ["Die Rede einmal laut lesen","600 Wörter ergeben bei 200 Wörtern pro Minute rund drei Minuten. Brauchen Sie für die ersten 100 Wörter beim Vorlesen 40 Sekunden, dauert der Vortrag eher vier Minuten. Planen Sie Zeit für Folienwechsel ein."],
    zh: ["试读后再估算演讲时长","按每分钟 200 个词估算，600 个英文单词大约需要 3 分钟。若试读前 100 个词用了 40 秒，按实际语速整篇更接近 4 分钟。还应为切换幻灯片留出时间。"]
  },
  "buyuk-kucuk-harf-donusturucu": {
    tr: ["İzmir ile Iğdır aynı harfle mi başlıyor?","Türkçe sayfada “izmir ığdır” metnini büyük harfe çevirin. “İZMİR IĞDIR” sonucunda ilk şehir noktalı, ikinci şehir noktasız harfle başlar. Dönüşümü kişi adlarına uygulamadan önce sayfanın dilini kontrol edin."],
    en: ["A city name changes with the page language","Uppercase “izmir” on the English page and you get “IZMIR”. On the Turkish page the same input gives “İZMİR”. Check the language before converting a directory of names, then compare the first few entries with their original spelling."],
    de: ["Ortsnamen und Sprache","Wandeln Sie „izmir“ auf der deutschen Seite in Großbuchstaben um. Das Ergebnis lautet „IZMIR“. Auf der türkischen Seite erhalten Sie „İZMİR“. Prüfen Sie vor der Bearbeitung eines Verzeichnisses, welche Schreibweise Sie brauchen."],
    zh: ["地名大小写与页面语言","在中文页面把“izmir”转成大写，结果为“IZMIR”。切换到土耳其语页面后，同一输入会得到“İZMİR”。批量处理姓名或地名之前，请先核对所需的拼写。"]
  },
  "uuid-uretici": {
    tr: ["Aynı sipariş iki kez gönderilirse","Deneme siparişine bir UUID verin ve bağlantı kesilince aynı isteği yeniden gönderdiğinizi düşünün. Her denemede yeni kimlik üretmek, aynı siparişin iki farklı kayıt gibi görünmesine yol açabilir. Tekrarı tanımak için ilk kimliği saklayın ve sunucuda yinelenen istek kuralını ayrıca uygulayın."],
    en: ["Retrying a single order","Give a test order a UUID and imagine a timeout before confirmation. Generating another ID for the retry can make a single order look like two. Keep the original for retries and implement duplicate handling on the server."],
    de: ["Dieselbe Bestellung erneut senden","Vergeben Sie eine UUID für eine Testbestellung. Die Bestätigung bleibt aus. Eine neue Kennung beim zweiten Versuch kann wie eine zweite Bestellung wirken. Behalten Sie für Wiederholungen die erste Kennung und behandeln Sie Duplikate auf dem Server."],
    zh: ["同一订单重试时","给测试订单分配一个 UUID。假设收到确认前连接超时，如果重试时生成新编号，一笔订单可能被当成两笔。重试时保留原编号，并在服务端单独处理重复请求。"]
  },
  "sha256-ozet-uretici": {
    tr: ["Ekranda aynı görünen iki metin","Sonunda satır sonu olmadan abc yazın. Özet ba7816bf ile başlar. Ardından son harften sonra bir boşluk ekleyin. Başlangıç artık 5488613c olur. Kopyalama sırasında fark edilmeden eklenebilen bu tek bayt bütün özeti değiştirir."],
    en: ["One space changes the digest","Type abc with no line break. Its digest begins with ba7816bf. Add one space after the c and the prefix changes to 5488613c. Check trailing whitespace when comparing text copied from two editors."],
    de: ["Ein Leerzeichen verändert den Prüfwert","Geben Sie abc ohne Zeilenumbruch ein. Der Prüfwert beginnt mit ba7816bf. Mit einem Leerzeichen nach dem c beginnt er mit 5488613c. Vergleichen Sie bei Abweichungen auch unsichtbare Zeichen am Zeilenende."],
    zh: ["一个空格就能改变摘要","输入 abc，末尾不加换行，摘要以 ba7816bf 开头。在 c 后加入一个空格，前缀变为 5488613c。比较两个编辑器里复制的文本时，请检查结尾是否多了空格。"]
  },
  "yakit-maliyeti-hesaplayici": {
    tr: ["Dönüşü iki kez saymayın", "420 km tek yönse iki yolculuk seçin. 100 km’de 6,4 litre tüketimle gidiş dönüş 53,76 litre tutar. Litre fiyatı 48,50 TL ise yakıt gideri 2.607,36 TL olur. Navigasyon zaten 840 km gösteriyorsa yolculuk sayısını bire indirin."],
    en: ["Did the route include the drive back?", "For 420 km each way, set trips to two. At 6.4 L per 100 km the car uses 53.76 L. At 48.50 TRY per litre that costs 2,607.36 TRY. If your route already shows 840 km, set trips to one."],
    de: ["Ist die Rückfahrt schon enthalten?", "Bei 420 km pro Strecke und zwei Fahrten verbraucht das Auto mit 6,4 l pro 100 km insgesamt 53,76 l. Bei 48,50 TRY pro Liter kostet der Kraftstoff 2.607,36 TRY. Zeigt das Navi bereits 840 km, genügt eine Fahrt."],
    zh: ["返程算了几次？", "单程 420 公里就填 2 次。按百公里 6.4 升计算，往返用油 53.76 升，每升 48.50 土耳其里拉，共 2,607.36 里拉。如果导航已经显示往返 840 公里，次数填 1。"]
  },
  "birikim-hedefi-planlayici": {
    tr: ["Birikiminiz getiri sağlamazsa ne olur?", "50.000 TL’den 500.000 TL’ye ulaşmak için 450.000 TL eksik. Ayda 7.500 TL ayırırsanız sıfır getiriyle tam 60 ay gerekir. Oranı %6 yapınca model 52 ay bulur. Sekiz aylık fark, oranın değişmeden kalmasına bağlı."],
    en: ["What if the savings earn nothing?", "Going from 50,000 to 500,000 leaves 450,000 to save. At 7,500 a month, a zero annual rate takes exactly 60 months. The model reaches the target in 52 months at 6%. That eight-month difference assumes the rate holds."],
    de: ["Wie lange dauert es ohne Zinsen?", "Von 50.000 bis 500.000 fehlen 450.000. Bei monatlich 7.500 sind es ohne Zinsen genau 60 Monate. Mit 6 % pro Jahr erreicht das Modell das Ziel in 52 Monaten. Die acht Monate Unterschied setzen einen konstanten Zins voraus."],
    zh: ["没有收益时要存多久？", "从 5 万到 50 万还差 45 万。每月存 7,500，零利率下正好要 60 个月。按年利率 6% 计算则需 52 个月。提前 8 个月的前提是利率保持不变。"]
  },
  "bilesik-faiz-hesaplayici": {
    tr: ["Son ayın katkısı ne zaman faiz kazanır?", "Başlangıç 1.000 TL, yıllık oran %12 ve aylık katkı 100 TL olsun. İlk ayın sonunda 1.010 TL’ye katkı eklenir ve bakiye 1.110 TL olur. İkinci ayın getirisi bu tutarın %1’i olan 11,10 TL’dir. Son katkı dönem içinde faiz kazanmaz."],
    en: ["When does the final deposit earn interest?", "Start with 1,000 at 12% a year and add 100 monthly. At the end of month one, 1,010 plus the deposit gives 1,110. Month two earns 1% of that balance, or 11.10. The final deposit earns no interest within the period."],
    de: ["Ab wann wird die letzte Rate verzinst?", "Bei 1.000 Startkapital und 12 % im Jahr sind es nach dem ersten Monat 1.010. Mit der Monatsrate von 100 ergibt das 1.110. Im zweiten Monat fallen darauf 11,10 Zinsen an. Die letzte Rate wird innerhalb der Laufzeit nicht mehr verzinst."],
    zh: ["最后一次存款何时起息？", "本金 1,000，年利率 12%，每月存 100。首月计息后为 1,010，月底存入后为 1,110。第二个月按这个余额的 1% 计息，得到 11.10。最后一笔存款在本期内没有利息。"]
  },
  "tempo-hiz-donusturucu": {
    tr: ["5:15 ile 5,15 dakika aynı mı?", "10 kilometreyi 52:30 sürede koştuğunuzda kilometre başına 315 saniye düşer. Bu, 5 dakika 15 saniye ya da 5,25 dakikadır. Koşu bandına ondalık hız giriyorsanız 60 ÷ 5,25 hesabıyla yaklaşık 11,43 km/sa seçersiniz."],
    en: ["Is 5:15 the same as 5.15 minutes?", "A 52:30 finish over 10 km takes 315 seconds per kilometre. That is five minutes and fifteen seconds, or 5.25 minutes. To set a treadmill in km/h, divide 60 by 5.25 to get about 11.43."],
    de: ["Sind 5:15 auch 5,15 Minuten?", "Wer 10 km in 52:30 läuft, braucht 315 Sekunden pro Kilometer. Das sind fünf Minuten und fünfzehn Sekunden oder 5,25 Minuten. Für die Einstellung am Laufband ergibt 60 geteilt durch 5,25 etwa 11,43 km/h."],
    zh: ["5:15 等于 5.15 分钟吗？", "10 公里用时 52 分 30 秒，每公里就是 315 秒，即 5 分 15 秒，换算成小数是 5.25 分钟。跑步机按时速设置时，用 60 除以 5.25，约为 11.43 公里/小时。"]
  },
  "srt-altyazi-zaman-kaydirici": {
    tr: ["Altyazı başta doğru, sonda geçse", "İlk replikte de son replikte de yazı 1,5 saniye erken çıkıyorsa +1,5 saniye deneyin. İlk replik eşleşirken son replik iki saniye gecikiyorsa sabit kaydırma başı da bozar. İki zaman noktasını ayrı ayrı kontrol edin."],
    en: ["Does the delay grow during playback?", "If the first and last captions both appear 1.5 seconds early, try +1.5 seconds. If the first is in sync and the last is two seconds late, a constant shift will move the start out of sync. Check both ends before saving."],
    de: ["Wächst der Versatz im Lauf des Films?", "Erscheinen der erste und der letzte Untertitel jeweils 1,5 Sekunden zu früh, versuchen Sie +1,5 Sekunden. Passt der erste, während der letzte zwei Sekunden zu spät kommt, verschiebt eine konstante Korrektur auch den passenden Anfang."],
    zh: ["字幕延迟会逐渐变大吗？", "首尾两句都早了 1.5 秒，可以尝试平移 +1.5 秒。如果第一句同步而最后一句晚了两秒，整体平移会让片头错位。保存前请分别检查开头和结尾。"]
  },
  "roma-rakami-donusturucu": {
    "tr": [
      "Saat kadranındaki IIII neden reddediliyor?",
      "Bazı saatlerde dört sayısı IIII olarak yazılır. Dönüştürücü tek bir standart yazımı kabul eder. Aynı sayıyı IV olarak girdiğinizde sonuç 4 çıkar.",
      "XLIX’i soldan tek tek toplamak 71 verir. Önce birbirini etkileyen çiftleri ayırın. XL kırk, IX dokuz eder. Bu yüzden onluk karşılığı 49’dur.",
      "Bir kitaptaki MCMXCIX tarihini kontrol etmek için dört parçaya bölün. M bin, CM dokuz yüz, XC doksan, IX dokuz demektir. Toplamı 1999 olarak geri girdiğinizde aynı diziyi elde etmelisiniz.",
      "Bir belgede özgün yazımı korumanız gerekiyorsa farklı gösterimi ayrı bir alana not edin. Bir alıntıdaki IIII değerini sessizce IV yapmak, belgenin gerçekte nasıl yazıldığını gizler.",
      "Sıfır veya 4000 girdiğinizde bu aracın kapsamı dışına çıkarsınız. Üst çizgili gösterimler ve tarihî yazım çeşitleri desteklenmez. Çok büyük bir değeri parçalayıp sonuçları bitiştirmek de geçerli bir sayı oluşturmaz."
    ],
    "en": [
      "Why does the clock say IIII?",
      "Some clock faces mark four with four strokes. The converter accepts a single standard spelling. Try IV for the same value and expect 4.",
      "Adding each letter in XLIX gives 71. Read the subtractive pairs first. XL contributes forty and IX contributes nine, giving 49.",
      "To check MCMXCIX on a book, split it into M, CM, XC and IX. Add 1000, 900, 90 and 9. Enter 1999 in the reverse direction to recover the inscription.",
      "If you are cataloguing an object, preserve the transcription separately. Silently replacing IIII with IV loses information about the actual dial.",
      "Zero and 4000 fall outside this converter’s range. It does not interpret overbars or historical variants. Concatenating two separate conversions can also change which letters form a pair."
    ],
    "de": [
      "Warum steht IIII auf der Uhr?",
      "Einige Zifferblätter zeigen vier Striche. Der Rechner akzeptiert die Standardschreibweise IV und gibt dafür 4 zurück.",
      "Wer in XLIX alle Buchstaben addiert, erhält 71. Lies zuerst die Paare XL für vierzig und IX für neun. Zusammen ergeben sie 49.",
      "Die Jahreszahl MCMXCIX besteht aus M, CM, XC und IX. Gib die Summe 1999 als Gegenprobe ein.",
      "Bei einer Abschrift sollte die ursprüngliche Form erhalten bleiben. Vermerke die normalisierte Zahl in einer eigenen Spalte.",
      "Null und 4000 liegen außerhalb des unterstützten Bereichs. Überstriche und historische Varianten werden nicht ausgewertet."
    ],
    "zh": [
      "为何表盘写着 IIII？",
      "有些钟表用四条竖线表示四。这里采用统一写法，输入 IV 即可得到 4。",
      "直接把 XLIX 的字母相加会得到 71。应先把 XL 看作四十，再把 IX 看作九，合计 49。",
      "书上的 MCMXCIX 可以拆成 M、CM、XC 和 IX，对应 1000、900、90 和 9。反向输入 1999 可以核对结果。",
      "给藏品编目时请另存原始刻字。把 IIII 直接改成 IV 会丢失表盘原来的写法。",
      "本工具不接受零、4000、上划线记法或其他历史变体。把两次结果拼接也可能改变字符的组合方式。"
    ]
  },
  "ical-etkinlik-olusturucu": {
    "tr": [
      "Gece yarısını aşan davet",
      "13 Aralık akşamı UTC 23.50’de başlayıp yarım saat süren bir görüşme için bitiş günü 14 Aralık olmalıdır. Başlangıç gününü kopyalarsanız takvimde toplantı başlamadan biter.",
      "Başlangıç alanına 20261213T235000Z, bitiş alanına 20261214T002000Z girin. Ortadaki T tarihi saatten ayırır. Sondaki Z, saatin UTC olarak verildiğini gösterir.",
      "UTC+3 kullanan bir takvimde bu görüşmenin tamamı ertesi gün görünür. Yerel görünümde 02.50 ile 03.20 arasını arayın. Takvim zaten dönüştürüyorsa üç saati ikinci kez eklemeyin.",
      "Önce boş bir deneme takvimine .ics dosyasını alın. Süreyi, etkinlik başlığını ve konumu kontrol edin. Dosyayı indirmek katılımcılara otomatik davet göndermez.",
      "Her çalıştırmada yeni bir kimlik oluşur. Saati düzeltip ikinci dosyayı içe aktardığınızda eskisi de kalabilir. Mevcut etkinliği düzenlemek çakışmayı önler."
    ],
    "en": [
      "A meeting across midnight",
      "A half-hour call that starts at 23:50 UTC on 13 December finishes on 14 December. Copying the start date into the end field would put the finish before the start.",
      "Use 20261213T235000Z as the start and 20261214T002000Z as the end. The T separates the date from the clock and Z marks UTC.",
      "In a calendar set to UTC+3 both times appear on the next day. Look for 02:50 to 03:20 and avoid adding the offset twice.",
      "Import the .ics file into a test calendar and check the duration, title and location. Downloading an event sends no invitations.",
      "A fresh export creates a new identifier. Importing a corrected file may leave the first event in place. Edit the existing entry to avoid duplicates."
    ],
    "de": [
      "Termin über Mitternacht",
      "Eine Besprechung am 13. Dezember um 23:50 UTC dauert 30 Minuten. Ihr Ende liegt am 14. Dezember.",
      "Trage 20261213T235000Z und 20261214T002000Z ein. Das T trennt Datum und Uhrzeit, das Z steht für UTC.",
      "Ein Kalender mit UTC+3 zeigt am Folgetag 02:50 bis 03:20 an. Rechne die drei Stunden nicht noch einmal hinzu.",
      "Importiere die .ics-Datei in einen Testkalender. Prüfe Titel, Dauer und Ort. Der Download versendet keine Einladungen.",
      "Jeder Export erhält eine neue Kennung. Bearbeite bei einer Änderung den bestehenden Termin, um doppelte Einträge zu vermeiden."
    ],
    "zh": [
      "跨越午夜的会议",
      "12 月 13 日 UTC 23:50 开始的半小时会议，在 14 日才结束。",
      "开始和结束分别输入 20261213T235000Z 和 20261214T002000Z。T 分隔日期与时间，Z 表示 UTC。",
      "UTC+3 的日历会显示次日 02:50 至 03:20。日历已经完成转换，无需再次加三小时。",
      "先把 .ics 导入测试日历，检查标题、时长和地点。下载文件不会发送邀请。",
      "每次导出都会生成新标识。修改时间时直接编辑已有日程，避免重复导入。"
    ]
  },
  "vcard-kisi-karti-olusturucu": {
    "tr": [
      "İki ayrı kartla paylaşımı sınırlandırın",
      "Bir sergide ziyaretçilere vereceğiniz kart için ad ve çalışma adresi yeterli olabilir. Özel numarayı da içeren kartı yakınlarınıza saklayın. İki dosyayı telefonunuza kaydetmeden önce ayrı adlandırın.",
      "Deneme için ad alanına Deniz Örnek, e-posta alanına deniz@example.org yazın. Telefonu boş bıraktığınızda çıktıda TEL satırı bulunmamalı. Bu, boş görünen bir alanın gerçekten aktarılmadığını kontrol eder.",
      "Kurum adındaki virgül, çıktıda önünde ters eğik çizgiyle görünebilir. Kişi uygulamasına aldıktan sonra metin tek bir kurum adı olarak görünüyorsa işaret görevini yapmıştır.",
      "Dosyayı .vcf olarak indirip yalnızca deneme kişisini içe aktarın. Ö ve ç gibi harfler bozuluyorsa önce dosyayı bir elektronik tablo üzerinden geçirip geçirmediğinizi kontrol edin.",
      "Kayıtlı bir kişiyi tekrar içe almak eski telefonunu otomatik silmeyebilir. Paylaşmadan önce asıl dosyayı açıp alanları inceleyin. Telefonunuzdaki birleşik kayıt, dosyanın taşıdığı bilgiden fazlasını gösterebilir."
    ],
    "en": [
      "Separate a public card from a personal one",
      "For an exhibition, a display name and work email may be enough. Keep a separate card for people who need your private number. Name the files before sharing.",
      "Try Deniz Örnek and deniz@example.org. Leave the phone blank. A missing TEL line confirms that no phone field was exported.",
      "A comma inside an organisation name may appear with a backslash. After import it should display as a single name with a literal comma.",
      "Download the .vcf and import just the test contact. If accented letters change, check whether another application rewrote the file before import.",
      "An address book may merge entries. Seeing an old number on your phone does not prove that the exported card contains it. Inspect the actual file."
    ],
    "de": [
      "Eine Karte für die Messe",
      "Auf einer Messe reichen oft Name und berufliche E-Mail-Adresse. Speichere private Nummern in einer zweiten Datei.",
      "Trage Deniz Örnek und deniz@example.org ein. Bei leerem Telefonfeld darf die Ausgabe keine TEL-Zeile enthalten.",
      "Ein Komma im Firmennamen kann mit einem Rückstrich erscheinen. Nach dem Import sollte der Name wieder ein einziges Feld bilden.",
      "Lade die .vcf-Datei herunter und prüfe bei einem Testimport auch die Umlaute.",
      "Ein Adressbuch kann Einträge zusammenführen. Eine alte Nummer am Telefon muss daher nicht aus der neuen Datei stammen. Prüfe die Datei selbst."
    ],
    "zh": [
      "把公开名片和私人名片分开",
      "展会上通常只需要姓名和工作邮箱。把私人号码保存在另一份名片里，发送前区分文件名。",
      "输入 Deniz Örnek 和 deniz@example.org，电话留空。导出的内容中应没有 TEL 行。",
      "机构名中的逗号前可能出现反斜杠。导入后名称应作为一个完整字段显示。",
      "下载 .vcf 并只导入测试联系人，确认特殊字符没有变化。",
      "通讯录可能合并同名记录。手机里显示旧号码并不表示新文件也包含它，请检查实际导出的文件。"
    ]
  },
  "yanit-suresi-yuzdelik-hesaplayici": {
    "tr": [
      "On iki istekte p95 neden p99 ile aynı?",
      "Örnekteki 12 isteğin altıncısı 110 ms, yedincisi 118 ms sürüyor. Bu araç en yakın üst sırayı kullandığından p50 için altıncı kaydı okur. İki orta değerin ortalamasını veren bir tabloda 114 ms görebilirsin. İki hesap farklı birer tanım kullanıyor.",
      "p95 için 12 ile 0,95’i çarp. 11,4 sonucunu yukarı yuvarladığında on ikinci kayda ulaşırsın. p99 için de 11,88 aynı sıraya çıkar. Her ikisinde 410 ms görmen bir ölçüm hatası anlamına gelmez.",
      "Şimdi yalnızca son ölçümü 410 yerine 1410 yap. p50 değişmezken p95 tam bir saniye artar. Birkaç isteğin çok gecikmesi, ekranın çoğu kişiye hızlı geldiği gerçeğiyle bağdaşabilir.",
      "410 değerini sırf aykırı işareti aldığı için silme. Zaman damgasına dön ve ilk bağlantı, yeniden deneme veya farklı bir işlem olup olmadığına bak. Ayrı bir işlemse kendi grubunda değerlendir.",
      "İki güne ait p95 değerlerini toplayıp ikiye bölmek haftanın p95’ini vermez. Mümkünse ham süreleri birleştirip yeniden sırala. Ham kayıtlar yoksa günleri istek sayılarıyla ayrı göster."
    ],
    "en": [
      "Why do p95 and p99 both read 410 ms?",
      "The sample contains twelve requests. Positions six and seven take 110 and 118 ms. This calculator uses nearest rank, so it reports the sixth observation for p50. A spreadsheet that averages the middle pair will report 114 ms instead.",
      "Multiply twelve by 0.95 and round 11.4 up to position twelve. The same step at 0.99 gives 11.88, again selecting the last request. With this little data the two percentiles cannot distinguish different parts of the tail.",
      "Replace 410 with 1410 and leave the other samples alone. The median stays at 110 ms while p95 jumps by a second. This is one way a service can feel fast most of the time yet frustrate a few people.",
      "Before discarding the flagged observation, check its timestamp against the request log. A first connection and a retry can be valid experiences. Group them separately if they represent different operations.",
      "Two daily p95 values cannot tell you the combined percentile. Merge the original timings and rank them again. When only summaries survive, show each day alongside its request count."
    ],
    "de": [
      "Warum zeigen p95 und p99 beide 410 ms an?",
      "Im Beispiel stehen zwölf Anfragen nach Dauer sortiert. Die sechste dauert 110 ms, die siebte 118 ms. Dieses Werkzeug verwendet das Verfahren Nearest Rank und liest für p50 den sechsten Wert ab. Eine Tabellenkalkulation kann stattdessen den Mittelwert der beiden mittleren Einträge bilden und 114 ms anzeigen.",
      "Für p95 multiplizierst du zwölf mit 0,95. Aufgerundet ergibt 11,4 den zwölften Platz. Auch 11,88 für p99 führt zum letzten Eintrag. Bei so wenigen Messungen lassen sich die langsamsten Anfragen mit diesen beiden Kennzahlen noch nicht auseinanderhalten.",
      "Ersetze nur die letzte Dauer von 410 durch 1410 ms. Der mittlere Rang bleibt bei 110 ms, während p95 um eine volle Sekunde steigt. Wer nur den typischen Aufruf betrachtet, übersieht diese Verzögerung.",
      "Ein markierter Ausreißer kann eine echte Wartezeit sein. Suche im Protokoll nach dem Zeitpunkt und prüfe, ob die Verbindung gerade erst aufgebaut wurde oder ob eine Wiederholung nötig war. Solche Fälle verdienen eine eigene Auswertung.",
      "Aus den beiden Tageswerten für p95 lässt sich der gemeinsame Wert nicht durch Mitteln berechnen. Sortiere die Einzelmessungen beider Tage zusammen. Fehlen die Rohdaten, gib je Tag den Messwert und die Anzahl der Anfragen an."
    ],
    "zh": [
      "为什么 p95 和 p99 都是 410 毫秒？",
      "示例中的十二次请求已按耗时排列。第六次是 110 毫秒，第七次是 118 毫秒。这里用最近秩法，所以 p50 取第六个值。有些电子表格会取中间两项的平均值，得到 114 毫秒。",
      "计算 p95 时，12 乘以 0.95 得到 11.4，向上取整后是第十二项。计算 p99 得到 11.88，仍然落在第十二项。样本太少，无法用这两个指标区分最慢的几次请求。",
      "把最后一项从 410 改成 1410，其他数字保持不变。p50 仍是 110 毫秒，p95 却增加了整整一秒。只看典型耗时，就会漏掉少数用户遇到的长时间等待。",
      "标记为异常的值也可能是真实体验。根据时间戳查看日志，确认它是否来自首次连接或重试。若操作类型不同，可以分组计算，别直接删除。",
      "要比较两天合计的 p95，请合并原始耗时后重新排序。不能把两天的 p95 相加再除以二。如果只保留了汇总数据，分别列出每天的数值和请求次数。"
    ]
  },
  "birim-fiyat-karsilastirici": {
    "tr": [
      "Ucuz görünen büyük paketin ne kadarı kullanılmalı?",
      "Açıldıktan sonra hızla bayatlayan bir ürün düşün. Küçük paketin tamamını tüketebiliyorsun. Kilosu 8 liraya gelen 750 gramlık küçük pakete karşı 9 liralık büyük paketin tüketilmesi gereken başa baş miktarını bulmak için 9’u 8’e böl.",
      "Sonuç 1,125 kg. Büyük paketin 1.200 gramından 75 gramı kaldığında iki seçeneğin kullanılan gram başına maliyeti aynı olur. Kalan 100 gramsa tükettiğin 1,1 kiloya 9 lira ödersin. Kilo maliyeti yaklaşık 8,18 liraya çıkar.",
      "Büyük paketi komşunla paylaşabiliyorsan hesabı bu kez kendi payınla yap. 600 gram için 4,50 ödediğinde küçük paketten daha az para harcayarak aynı birim avantajını korursun. Paylaşım için ayrıca ambalaj alıyorsan kendi maliyetine ekle."
    ],
    "en": [
      "How much of the large pack must you use?",
      "Imagine the contents go stale soon after opening. You can finish the small pack at 8 per kilogram. Divide the large pack’s price of 9 by that rate to find the quantity you must actually eat to break even.",
      "That works out to 1.125 kg. You can leave 75 grams of the 1,200 unused before the saving disappears. Waste 100 grams and you have paid 9 for 1.1 kg, or about 8.18 per usable kilogram.",
      "If you split the pack evenly with a neighbour, enter your share as 600 grams for 4.50. You keep the lower unit cost while spending less up front. Include any extra container you need to buy."
    ],
    "de": [
      "Wie viel muss ich von der großen Packung verbrauchen?",
      "Angenommen, die Ware wird nach dem Öffnen schnell trocken. Von der kleinen Packung verbrauchst du alles. Dort kostet ein Kilogramm 8 Euro. Teile den Preis der großen Packung von 9 Euro durch diesen Kilopreis. So findest du heraus, wie viel du mindestens nutzen musst, damit sich der Einkauf lohnt.",
      "Die Rechnung ergibt 1,125 Kilogramm. Bleiben von den ursprünglichen 1.200 Gramm genau 75 Gramm übrig, kosten beide Angebote pro verzehrtem Gramm gleich viel. Wirfst du dagegen 100 Gramm weg, hast du 9 Euro für 1,1 Kilogramm bezahlt. Damit steigt der tatsächliche Kilopreis auf rund 8,18 Euro.",
      "Vielleicht teilst du die große Packung mit einem Nachbarn. Gib für deine Hälfte 600 Gramm und 4,50 Euro ein. So bleibt der günstigere Kilopreis erhalten und du bezahlst an der Kasse weniger als für die kleine Packung. Berücksichtige auch den Preis eines zusätzlichen Behälters, falls du dafür einen kaufen musst. Bei einem Pfandbehälter ziehst du das zurückgezahlte Pfand wieder vom Gesamtpreis ab."
    ],
    "zh": [
      "大包装至少要用掉多少才划算？",
      "假设食品开封后很快变干，小包装能全部吃完，每公斤花费 8 元。用大包装的总价 9 元除以这个单价，就能算出至少要吃掉多少才能持平。",
      "结果是 1.125 公斤。买来 1200 克，剩下 75 克时，两种包装按实际食用量计算的单价一样。如果浪费 100 克，实际吃到的只有 1.1 公斤，每公斤约为 8.18 元。",
      "如果和邻居平分大包装，试着输入自己承担的 4.50 元和分到的 600 克。既保留了较低的单价，实际支出也比买小包装少。需要另买分装盒时，记得计入成本。"
    ]
  },
  "json-bicimlendirici": {
    "tr": [
      "İki farklı teslimat adresi tek satıra nasıl düşer?",
      "Bir siparişte aynı nesnenin içinde iki kez “adres” anahtarı bulunduğunu düşün. İlk değer “Depo”, ikinci değer “Mağaza” olsun. Tarayıcı nesneyi okurken son değeri tutabilir. Düzenlenmiş çıktıda tek bir adres görmen, kaynakta da tek adres bulunduğu anlamına gelmez.",
      "Deneme için {\"adres\":\"Depo\",\"adres\":\"Mağaza\"} metnini biçimlendir. İki konumu da korumak istiyorsan göndericiyle hangi yapıyı beklediğini konuş. Teslim ve fatura adreslerinin ayrı adları olmalı. Birden çok teslim noktası ise sıralı bir listeye daha uygun olabilir."
    ],
    "en": [
      "Where did the warehouse address go?",
      "Format {\"address\":\"Warehouse\",\"address\":\"Shop\"}. The browser may keep only the last value before indentation begins. Compare the original text with the result. An object containing just “Shop” can look perfectly tidy while losing the intended delivery location.",
      "Use separate keys for billing and shipping. For multiple stops on a route, an ordered list preserves both addresses and their sequence. Check the receiving application's expected structure before changing the file."
    ],
    "de": [
      "Warum fehlt das Lager im Ergebnis?",
      "Formatiere {\"Adresse\":\"Lager\",\"Adresse\":\"Laden\"}. Beim Einlesen kann der zweite Wert den ersten überschreiben. Vergleiche die ursprüngliche Zeichenfolge mit dem eingerückten Objekt, bevor du die Quelldatei ersetzt.",
      "Für Rechnung und Lieferung eignen sich getrennte Feldnamen. Soll der Fahrer beide Orte nacheinander anfahren, hält eine Liste auch die Reihenfolge fest. Kläre zuerst, welche Struktur der Empfänger einlesen kann."
    ],
    "zh": [
      "仓库地址去哪了？",
      "试着格式化 {\"地址\":\"仓库\",\"地址\":\"门店\"}。同一个对象中出现两次相同的键时，浏览器解析后可能只保留后面的门店。缩进整齐并不代表原文中的两个地点都被保留。",
      "开票地址和配送地址可以分别命名。如果两个地点都是配送站点，可以用数组保留先后次序。修改之前先确认接收端支持哪种结构。"
    ]
  },
  "gorsel-sikistirici": {
    "tr": [
      "Dosya sınırını geçtim, damga neden silik?",
      "Fotoğrafta soluk bir kaşe varsa iki farklı kopya çıkar. İlkinde uzun kenarı koruyup kaliteyi biraz düşür. İkincisinde kaliteyi yükseltip uzun kenarı kısalt. Denemeyi aynı kaynaktan yap ve iki kopyada da kaşenin tarihindeki en ince rakama bak.",
      "Birinde rakamın çevresi benekleniyor, diğerinde çizgi tamamen kayboluyorsa iki ayrı sorun görüyorsun. Beneklenme için sıkıştırmayı hafiflet. İnce çizgi kaybında daha çok piksel bırak. Belgenin köşeleri de görünmek zorundaysa boşluk kazanmak için kenarları kesme."
    ],
    "en": [
      "Keeping a faint stamp legible",
      "Compare two exports from the original scan. Keep the long edge in one and lower quality. Use a shorter edge at higher quality in the other. Inspect the thinnest digit in the date. Speckles suggest trying gentler compression. Missing strokes suggest retaining more pixels."
    ],
    "de": [
      "Wenn der Stempel auf dem Scan verblasst",
      "Erstelle aus der Originalaufnahme zwei Varianten. Behalte bei der ersten die lange Kante bei und reduziere die Qualität etwas. Wähle beim zweiten Versuch eine kürzere Kante mit höherer Qualität. Suche im Datum des Stempels nach der dünnsten Ziffer und vergleiche sie bei gleicher Anzeigegröße.",
      "Sind um die Ziffer kleine Flecken zu sehen, probiere eine schwächere Kompression. Fehlt ein ganzer Strich, lass mehr Pixel stehen. Prüfe auch, ob alle vier Ecken des Dokuments sichtbar bleiben müssen, bevor du den Rand beschneidest."
    ],
    "zh": [
      "文件达标了，印章却看不清怎么办？",
      "从原图导出两份。一份保留长边并略降质量，另一份缩短长边并提高质量。对照印章日期里最细的笔画。数字旁出现杂点时可以减轻压缩，整条笔画消失时则要保留更多像素。"
    ]
  },
  "pdf-birlestirme": {
    "tr": [
      "İçindekiler tablosu ile dosya sırasını eşleştirmek",
      "Altı sayfalık bir raporun başına kapak ve iki sayfalık bir yazı ekliyorsun. Raporun kendi içinde “Ekler, sayfa 5” yazıyorsa birleşmiş dosyada aradığın yer artık sekizinci sayfa. Birleştirme işlemi basılı numaraları kendiliğinden düzeltmez.",
      "Alıcıya kısa bir sayfa haritası göndermek çoğu zaman belgeyi yeniden dizmekten kolaydır. “Kapak 1, yazı 2–3, rapor 4–9” yaz. Raporun ilk tablosuna dosyanın sayfa kutusundan git ve bağlantı kullanan içindekiler satırlarını ayrıca dene."
    ],
    "en": [
      "Give the reader a page map",
      "A cover and a two-page letter shift the start of a six-page report to page four. Its printed page five now sits at position eight. Include a short map with the attachment and test any clickable contents entries separately."
    ],
    "de": [
      "Wo beginnt der Anhang nach dem Zusammenfügen?",
      "Vor einen sechsseitigen Bericht kommen ein Deckblatt und ein zweiseitiges Anschreiben. Seite fünf des ursprünglichen Berichts liegt jetzt an Position acht der Datei. Die gedruckten Seitenzahlen ändern sich dabei nicht.",
      "Eine kurze Übersicht für den Empfänger reicht oft aus. Das Deckblatt steht auf Seite eins, das Anschreiben auf zwei bis drei und der Bericht auf vier bis neun. Probiere die Sprungziele im Inhaltsverzeichnis zusätzlich aus."
    ],
    "zh": [
      "怎样让收件人快速找到附件？",
      "在六页报告前加一页封面和两页说明，报告原来的第五页就位于合并文件的第八页。可以随信注明封面在第 1 页，说明在第 2 至 3 页，报告在第 4 至 9 页。目录中的跳转链接还要单独测试。"
    ]
  },
  "csv-inceleyici": {
    "tr": [
      "Tabloda her satır üç sütunlu ama fiyatlar yanlış",
      "Bir kafenin iki günlük satışını kontrol ediyorsun. Başlıklar sırasıyla ürün, adet ve birim fiyat. İlk kayıtta çay, 3 ve 12 var. İkinci kayıtta kahve, 40 ve 2 görünüyor. Sütun sayısı doğru olduğundan biçim denetimi bu iki satırı da geçirebilir.",
      "Kasa fişinde iki kahve varsa ikinci kayıtta fiyat ve adet yer değiştirmiş olabilir. Buradaki tuzak, toplam tutarın yine doğru çıkması. Kırk kere iki de iki kere kırk da seksen eder. Yalnızca günlük ciroyu karşılaştırarak bu hatayı bulamazsın.",
      "Önizlemede aynı ürünün başka bir günkü satırını bul. Birim fiyatın hangi sütunda sabit kaldığına bak. Ardından satılan ürün adedini stok çıkışıyla karşılaştır. İçe aktarmadan önce tek bir satır düzelteceksen sütunların tamamını değiştirme. Dosya birden çok şubeden geliyorsa başlık sırasının nerede değiştiğini araştır."
    ],
    "en": [
      "Three columns, correct revenue, wrong stock",
      "A café exports item, quantity and unit price. The row for coffee reads coffee,40,2. The receipt says two coffees at 40 each. A column count cannot detect that the numbers were reversed. Even the revenue check passes because both products equal 80.",
      "Compare the price with another coffee sale, then reconcile the quantity with the stock movement. If files from two branches were combined, check where the header order changed before swapping an entire column."
    ],
    "de": [
      "Drei Spalten, richtiger Umsatz und falscher Bestand",
      "Ein Café exportiert Artikel, Menge und Einzelpreis. In einer Zeile steht Kaffee,40,2. Auf dem Kassenbon sind aber zwei Tassen zu je 40 vermerkt. Die Zeile hat genau drei Felder. Selbst der Umsatz stimmt, denn beide Rechnungen ergeben 80. Erst im Lager fehlen rechnerisch 38 weitere Portionen.",
      "Suche einen zweiten Verkauf desselben Artikels und vergleiche die Spalte mit dem stabilen Einzelpreis. Gleiche die Menge anschließend mit dem tatsächlichen Verbrauch ab. Bei einer Datei aus mehreren Filialen lohnt sich ein Blick auf die erste Zeile nach jedem Wechsel der Quelle. Vielleicht liefert nur eine Kasse ihre Spalten in umgekehrter Reihenfolge."
    ],
    "zh": [
      "列数和营业额都对，库存为什么不对？",
      "咖啡店按品名、数量、单价导出数据。一行写着咖啡、40、2，小票却是两杯，每杯 40。两种算法都得到 80，核对总额发现不了问题。请对照同款咖啡的另一笔交易，找出单价稳定的那一列，再核对实际出库数量。"
    ]
  },
  "retry-after-geri-cekilme-planlayici": {
    "tr": [
      "Saat farkı bekleme süresini nasıl değiştirir?",
      "Sunucu yanıtını 14.00.00 GMT olarak tarihlemiş, sonraki denemeyi 14.01.30 GMT için istemiş olsun. Arada 90 saniye var. Bilgisayarın iki dakika ilerideyse ikinci tarih sana geçmiş gibi görünür. İki zamanı aynı saat kaynağından okumadan hemen yeniden deneme kararı verme."
    ],
    "en": [
      "A deadline that appears to have passed",
      "A response dated 14:00:00 GMT asks you to wait until 14:01:30 GMT. That is a 90-second interval. A laptop clock two minutes ahead makes the deadline look stale. Compare both timestamps against the same clock before deciding whether to retry."
    ],
    "de": [
      "Warum liegt der nächste Versuch scheinbar in der Vergangenheit?",
      "Die Antwort trägt im Feld Date den Zeitpunkt 14:00:00 GMT. Für den nächsten Versuch steht dort im Feld Retry-After die Uhrzeit 14:01:30 GMT. Zwischen den Angaben liegen 90 Sekunden. Geht die Uhr des Laptops zwei Minuten vor, scheint die Frist schon beim Empfang verstrichen zu sein. Vergleiche die beiden Zeitangaben aus derselben Antwort, bevor du die lokale Uhr als Bezugspunkt verwendest. Eine Angabe in Sekunden kannst du dagegen als Wartezeit ab Empfang lesen."
    ],
    "zh": [
      "为什么重试时间似乎已经过去？",
      "服务器在格林尼治时间 14:00:00 返回响应，要求等到 14:01:30。两者相差 90 秒。如果电脑快了两分钟，目标时间看起来已经过去。先用同一响应里的两个时间核对间隔。"
    ]
  },
  "webhook-teslim-gunlugu-analizoru": {
    "tr": [
      "Son gelen kayıt en yeni olay olmayabilir",
      "Saat 09.01’de adres güncellendi, 09.02’de paket hazırlandı. Adres bildirimi gecikip 09.04’te ulaşırsa teslim sırasını işlem sırası sanmak paketi yeniden hazırlanıyor durumuna döndürebilir. Olayın oluştuğu an ile alıcıya ulaştığı anı ayrı kaydet. Yalnızca geliş saati varsa hangi işlemin önce yapıldığını kesin olarak çıkaramazsın."
    ],
    "en": [
      "The last row can describe an older event",
      "An address changed at 09:01 and a parcel was packed at 09:02. The address notification only reached the receiver at 09:04. Sorting by arrival puts the edit last. Keep event time and receipt time separate before deciding whether the parcel needs to be reopened."
    ],
    "de": [
      "Die letzte Zeile kann das ältere Ereignis enthalten",
      "Um 09:01 Uhr wird eine Lieferadresse geändert. Um 09:02 Uhr verpackt das Lager die Bestellung. Die Meldung mit der neuen Adresse erreicht den Empfänger erst um 09:04 Uhr. Wer den Eingang mit der ursprünglichen Reihenfolge verwechselt, könnte den Status der fertigen Bestellung wieder auf „in Bearbeitung“ setzen.",
      "Lege für jede Meldung zwei Zeitangaben nebeneinander. Die erste beschreibt die Änderung beim Absender, die zweite den Empfang beim Ziel. Vergleiche nur Werte mit derselben Zeitzone. Fehlt der Zeitpunkt der Änderung, lässt sich allein aus diesem Protokoll nicht entscheiden, ob das Paket schon das aktuelle Etikett trägt. Prüfe dazu die Adresse auf dem tatsächlich erzeugten Versandbeleg."
    ],
    "zh": [
      "最后收到的记录可能更早发生",
      "09:01 修改地址，09:02 包裹装箱，地址通知却到 09:04 才送达。按到达时间排序会把修改放在装箱之后。请分别记录发生时间和接收时间，必要时直接核对面单上的地址。"
    ]
  },
  "sitemap-url-kume-analizoru": {
    "tr": [
      "Çevirinin eksik görünmesi her zaman bir yayın hatası mı?",
      "Türkçe adres /araclar/ ile başlarken İngilizce karşılığı /en/tools/ altında olabilir. Yalnızca dil ön ekini kaldırarak iki yolu karşılaştırırsan çalışan bir çeviriyi kayıp sanabilirsin. Önce ilgili sayfada dili değiştir. Açılan sayfanın aynı işi yaptığını ve dil menüsünden ilk adrese geri dönebildiğini doğrula."
    ],
    "en": [
      "An apparently missing translation",
      "A Turkish path beginning with /araclar/ can have an English counterpart under /en/tools/. Removing the language prefix still leaves two different paths. Use the language switcher to check the destination and the return journey before adding another URL."
    ],
    "de": [
      "Warum fehlt eine Übersetzung trotz veröffentlichter Seite?",
      "In der türkischen Fassung beginnt der Pfad einer Werkzeugseite mit /araclar/. Auf Englisch steht an dieser Stelle /en/tools/. Entfernst du nur das Sprachkürzel, bleiben zwei verschiedene Verzeichnisse übrig. Ein Vergleich anhand der Pfade allein kann diese Seiten übersehen.",
      "Wechsle auf der türkischen Seite über das Sprachmenü ins Englische. Prüfe, ob sich dort dieselbe Aufgabe lösen lässt und ob du wieder zur ursprünglichen Seite zurückkommst. Notiere die beiden vollständigen Adressen als zusammengehöriges Paar. Erst wenn eine davon tatsächlich in der eingereichten Liste fehlt, lohnt es sich, die Erzeugung der Sitemap zu untersuchen."
    ],
    "zh": [
      "为什么已经发布的翻译仍显示缺失？",
      "土耳其语工具地址以 /araclar/ 开头，英语版可能使用 /en/tools/。只删除语言前缀仍会留下不同的路径。先通过语言菜单切换过去，再切换回来，核对两个页面是否提供相同功能。"
    ]
  },
  "robots-meta-politikasi-olusturucu": {
    "tr": [
      "Eski bir önizleme kararı yayına taşındı mı?",
      "Bir atölyenin kayıt sayfası hazırlık sırasında arama sonuçlarına kapatılmış olsun. Kayıtlar başlayınca yönetim panelindeki kutuyu değiştirdin. Yayınlanan sayfayı oturum açmadan aç ve kaynakta robots ile googlebot adlarını ayrı ayrı ara. Eski tema ikinci bir etiket bırakmış olabilir.",
      "Sayfayı ve bir alt sayfayı karşılaştır. Aynı beklenmedik değer ikisinde de varsa ortak düzeni incele. Yalnızca birinde görünüyorsa sayfaya özel ayarlardan başla."
    ],
    "en": [
      "A draft setting that survived publication",
      "Open the public registration page while signed out and inspect its source for both robots and googlebot. A theme can still supply a second tag after the editor setting changes. Compare a sibling page before choosing between a template fix and a page override."
    ],
    "de": [
      "Eine Einstellung aus der Entwurfsphase bleibt bestehen",
      "Die Anmeldeseite für einen Kurs war während der Vorbereitung von der Suche ausgeschlossen. Heute beginnt die Anmeldung. Im Redaktionssystem ist das Häkchen schon entfernt, im ausgelieferten Dokument steht aber noch eine alte Anweisung.",
      "Öffne die veröffentlichte Adresse ohne Anmeldung und suche im Quelltext getrennt nach robots und googlebot. Schreibe zu jedem Treffer auf, für wen die Anweisung gedacht ist und welchen Inhalt sie hat. Prüfe zum Vergleich einen zweiten Kurs mit derselben Gestaltung. Taucht der Eintrag auf beiden Seiten auf, lohnt sich ein Blick in die gemeinsame Vorlage. Ist nur die erste Seite betroffen, beginne mit ihren individuellen Einstellungen.",
      "Speichere nach der Korrektur eine neue Kopie der öffentlichen Antwort. So kannst du später unterscheiden, ob eine alte Fassung aus dem Zwischenspeicher kam oder ob der Eintrag erneut erzeugt wurde."
    ],
    "zh": [
      "草稿中的限制是否带到了正式页？",
      "报名开始后，在未登录的窗口打开公开页面，分别查找源代码中的 robots 和 googlebot。后台选项已取消，主题仍可能输出另一个标签。比较同一模板的另一门课程，再决定检查全站模板还是单页设置。"
    ]
  },
  "eposta-konu-onizleme-denetleyici": {
    "tr": [
      "Önizleme metni neden “Tarayıcıda görüntüle” ile başlıyor?",
      "Bir etkinliğin yeri değiştiğinde konuyu “Atölye yeni salonda” yaptın. Önizleme alanını boş bırakırsan bazı posta uygulamaları iletinin en üstündeki bağlantıyı gösterir. Okuyucuya hangi salona gideceğini söyleyebileceğin satırı kaybedersin.",
      "“B blok, ikinci kat, 14.30” yazıp kendine bir deneme iletisi gönder. Gelen kutusunda gönderen adı, konu ve önizlemeyi birlikte oku. Salon adı iki yerde tekrarlanıyorsa birini ulaşım bilgisine ayır."
    ],
    "en": [
      "Why does the preview say “View in browser”?",
      "Some inboxes borrow the first line of the email when the preview is empty. For a venue change, try “Block B, second floor, 14:30”. Send yourself a test and read the sender, subject and preview together. Replace repeated venue names with directions."
    ],
    "de": [
      "Warum steht in der Vorschau „Im Browser anzeigen“?",
      "Die Veranstaltung findet kurzfristig in einem anderen Raum statt. Im Betreff steht bereits „Workshop zieht um“. Bleibt der Vorschautext leer, übernehmen manche Programme einfach den ersten Text aus der Nachricht. Bei einer Vorlage mit einem Link zur Webansicht geht damit genau die Zeile verloren, in der der neue Treffpunkt stehen könnte.",
      "Probiere „Gebäude B, zweiter Stock, Beginn um 14:30 Uhr“ und schicke eine Testnachricht an dein eigenes Postfach. Lies Absender, Betreff und Vorschau zusammen, ohne die Nachricht zu öffnen. Steht der Gebäudename schon im Betreff, nutze die freie Stelle für den passenden Eingang. Prüfe die Darstellung auch in einer schmalen Nachrichtenliste mit eingeblendeter Uhrzeit."
    ],
    "zh": [
      "预览为什么显示“在浏览器中查看”？",
      "预览为空时，有些邮箱会借用邮件的第一行。活动换场地时，可以在预览中写“B 座二楼，14:30 开始”。给自己发送测试邮件，在收件箱里一起读发件人、主题和预览，避免重复场地名称。"
    ]
  },
  "web-performans-butce-planlayici": {
    "tr": [
      "Toplam bütçe tutarken görsel bütçesi nasıl aşılır?",
      "Görsellere 400 kB, betiklere 300 kB ayırdın. Ölçümde görseller 480 kB, betikler 190 kB çıktı. Toplam 670 kB ile sınırın 30 kB altındasın. Fakat görseller kendi payını 80 kB geçmiş durumda. Bir sonraki sürümde betikler beklenen boyuta dönerse toplam 780 kB olacak. Her iki sınırı da izlemek bu sürprizi erkenden gösterir."
    ],
    "en": [
      "A surplus that hides an overrun",
      "Allow 400 kB for images and 300 kB for scripts. At 480 and 190 kB the total still leaves 30 kB free. When scripts return to their allowance the page will weigh 780 kB. Track the image overrun separately."
    ],
    "de": [
      "Die Seite bleibt im Budget, die Bilder liegen darüber",
      "Für eine Produktseite sind 400 kB für Bilder und 300 kB für Skripte vorgesehen. Die Messung ergibt 480 kB und 190 kB. Insgesamt sind das 670 kB. Auf den ersten Blick bleiben 30 kB frei. Tatsächlich beanspruchen die Bilder bereits 80 kB mehr als vereinbart.",
      "Stell dir vor, beim nächsten Update kommt die bisher fehlende Produktauswahl zurück. Die Skripte erreichen wieder die geplanten 300 kB. Bei unveränderten Bildern steigt der Gesamtwert damit auf 780 kB. Prüfe deshalb vor einer Freigabe, ob die kleine Skriptmenge dauerhaft ist. Wenn die neue Auswahl noch fehlt, reserviere deren Anteil, statt die scheinbar freien 30 kB für ein zusätzliches Foto auszugeben."
    ],
    "zh": [
      "总量达标，图片为什么仍然超标？",
      "图片预算 400 kB，脚本预算 300 kB。实际各用 480 和 190 kB，总共还剩 30 kB。等脚本恢复到计划的 300 kB，页面就会达到 780 kB。图片多用的 80 kB 值得单独记录。"
    ]
  },
  "yedekleme-3-2-1-hazirlik-denetleyici": {
    "tr": [
      "Başarılı geri yükleme hedefi tutturdu mu?",
      "Saat 10.00’da çalışma durdu. 10.15’te yedek bulundu, 10.40’ta dosyalar açıldı, 11.10’da ekip yeniden iş alabilir duruma geldi. Dosyaların kopyalanması yalnızca 25 dakika sürse de işin kesintisi 70 dakika oldu. Bir saatlik hedefi değerlendirirken hangi anı bitiş saydığını belirt.",
      "Bir de açılan son siparişin zamanına bak. Saat 08.30’dan kalmışsa 90 dakikalık işlem kaydı eksik olabilir. Dosyanın ne kadar eski olduğu ile çalışmaya dönmenin ne kadar sürdüğünü ayrı izle."
    ],
    "en": [
      "The copy finished in 25 minutes. Did recovery meet the goal?",
      "Work stopped at 10:00. The team located the backup at 10:15, opened files at 10:40 and resumed orders at 11:10. Copying took 25 minutes but the outage lasted 70. Record the moment work resumed and the time of the newest restored order separately."
    ],
    "de": [
      "Die Kopie war nach 25 Minuten fertig. War die Wiederherstellung rechtzeitig?",
      "Um 10 Uhr nimmt ein Laden keine Bestellungen mehr an. Um 10:15 Uhr findet das Team die Sicherung. Um 10:40 Uhr lassen sich die Dateien öffnen. Erst um 11:10 Uhr kann die erste Bestellung wieder bearbeitet werden. Für das Kopieren waren 25 Minuten nötig. Der Betrieb stand aber 70 Minuten still. Wer nach einer Stunde wieder verkaufen wollte, hat das Ziel um zehn Minuten verfehlt.",
      "Prüfe jetzt den Zeitstempel des jüngsten Auftrags in der zurückgespielten Datei. Stammt er von 08:30 Uhr, fehlen möglicherweise die letzten 90 Minuten vor dem Ausfall. Ein schnelleres Kopierverfahren würde daran nichts ändern. Dafür wären aktuellere Daten nötig. Notiere im Protokoll getrennt den Zeitpunkt des letzten vorhandenen Auftrags und die Uhrzeit, zu der das Team die Arbeit wieder aufnehmen konnte."
    ],
    "zh": [
      "复制只用了 25 分钟，恢复达标了吗？",
      "10:00 停止接单，10:15 找到备份，10:40 打开文件，11:10 才能再次接单。复制只用了 25 分钟，业务却中断了 70 分钟。再看恢复的最新订单时间。如果是 08:30，还可能缺少故障前 90 分钟的订单。"
    ]
  },
  "surum-notu-degisiklik-derleyici": {
    "tr": [
      "Bir düzeltme eski dosyaları da düzeltiyor mu?",
      "Bir tablo uygulamasında dışa aktarılan tarihler bir gün geriden geliyordu. Yeni sürümden sonra aynı tabloyu tekrar indirince tarih doğru görünüyor. Önceden kaydedilmiş dosya ise değişmedi. Sürüm notunda “Tarihler düzeltildi” yazarsan eski raporlara güvenen biri bu ayrımı kaçırabilir.",
      "Daha açık bir not şöyle olabilir. “Bugünden itibaren oluşturulan raporlar seçilen günü koruyor. Geçen hafta indirdiğiniz raporu kullanacaksanız aynı dönemi yeniden dışa aktarın.” Bu ifadeyi yayımlamadan önce eski ve yeni dosyada aynı satırı kontrol et."
    ],
    "en": [
      "Which exports does the fix cover?",
      "Suppose new downloads now preserve the selected date but last week's copies still show the previous day. Say which files are affected and whether readers need to export again. Test the same row in an old file and a fresh one before promising a correction."
    ],
    "de": [
      "Gilt die Korrektur auch für alte Dateien?",
      "Beim Export einer Tabelle stand im Bericht jeweils das Datum des Vortags. Nach dem Update zeigt ein neuer Download den richtigen Tag. Die Datei, die eine Kollegin vor einer Woche auf ihrem Rechner gespeichert hat, enthält weiterhin den alten Wert. Der Satz „Datumsfehler behoben“ lässt ausgerechnet diese Frage offen.",
      "Wähle für den Vergleich einen Eintrag, dessen Datum im ursprünglichen Kalender eindeutig ist. Öffne den alten Bericht und exportiere denselben Zeitraum erneut. Vergleiche in beiden Dateien die Zeile mit derselben Auftragsnummer. Erst danach kannst du die Auswirkung präzise beschreiben.",
      "Eine mögliche Formulierung lautet „Neue Berichte behalten den ausgewählten Kalendertag bei. Wer einen bereits heruntergeladenen Bericht für die Abrechnung braucht, exportiert den betroffenen Zeitraum bitte erneut.“ Falls auch gespeicherte Berichte in der Anwendung aktualisiert wurden, erwähne diesen Unterschied ausdrücklich."
    ],
    "zh": [
      "修复会改变以前下载的文件吗？",
      "假设日期曾经提前一天，新下载已经正确，旧文件却仍然有误。发布前用同一订单号核对新旧报告。说明可以写成“新导出保留所选日期。若要使用上周下载的报告，请重新导出对应时间段。”"
    ]
  },
  "content-disposition-olusturucu": {
    "tr": [
      "İndirilen iki rapor aynı ada dönüşüyorsa",
      "Türkçe adlardan “Gül.pdf” ile “Gul.pdf” dosyalarını ayrı ayrı dene. Basitleştirilmiş adlar aynı çıkarsa yalnızca bu alanı okuyan bir alıcı dosyaları karıştırabilir.",
      "Birini “Gül-41.pdf”, diğerini “Gul-42.pdf” olarak adlandır. İki başlıkta da ayırt edici numaranın ve uzantının kaldığını doğrula.",
      "Tarayıcının ikinci kopyaya eklediği parantezli sayı kalıcı bir rapor numarası değildir. İndirme sırası değiştiğinde o da değişebilir."
    ],
    "en": [
      "Two names collapse into one",
      "Try Gül.pdf and Gul.pdf separately. A reader using only the simplified filename might present both reports under the same name.",
      "Add a stable document number to each original. Check that both the plain and extended fields retain the number and extension.",
      "Download the pair in reverse order. A suffix assigned by the browser follows download order and cannot identify a report reliably."
    ],
    "de": [
      "Wenn zwei Berichte denselben Dateinamen bekommen",
      "Erzeuge jeweils einen Header für Gül.pdf und Gul.pdf. Vergleiche nur die vereinfachten Namen im Feld filename. Ein Programm, das ausschließlich dieses Feld liest, könnte beide Dokumente gleich benennen.",
      "Gib dem ersten Bericht die Kennung 41 und dem zweiten die Kennung 42. Prüfe nun, ob diese Kennungen sowohl im einfachen Namen als auch in der erweiterten Variante vor der Dateiendung erhalten bleiben.",
      "Lade beide Dateien in umgekehrter Reihenfolge herunter. Ein vom Browser angehängter Zähler hängt von der Reihenfolge und vom Inhalt des Ordners ab. Für eine spätere Zuordnung eignet sich die feste Kennung besser."
    ],
    "zh": [
      "两份报告下载后同名怎么办？",
      "分别生成 Gül.pdf 和 Gul.pdf 的响应头。只读取简化文件名的程序可能把它们显示成同一个名字。",
      "在原名中分别加入编号 41 和 42。检查普通字段和扩展字段中是否都保留编号和文件扩展名。",
      "反过来下载两份文件。浏览器添加的括号编号取决于下载顺序，不能当成报告编号。"
    ]
  },
  "tarih-ekle-cikar-hesaplayici": {
    "tr": [
      "Her ayın 31’inde yapılan bir iş martta hangi güne düşer?",
      "31 Ocak 2027 tarihinden başlayıp şubat sonuna kadar ilerle. Şubatta 31 olmadığı için ay sonuna sabitlenen bir plan 28 Şubat’a gelir.",
      "Bu kez 28 Şubat’tan bir ay ileri git. Başlangıç gününü unutan bir takvimde mart kaydı 28’ine kayabilir.",
      "Amaç her ayın son günü ise her yeni tarihi ilk kuraldan üret. Mart sonunda 31, nisan sonunda 30 görmelisin."
    ],
    "en": [
      "A monthly reminder that drifts",
      "A reminder anchored to January 31 reaches February 28 in 2027 if you clamp missing dates to month end.",
      "Using February 28 as the next starting point can move the March reminder three days earlier than intended.",
      "For a last-day schedule, work from the original rule. Check for March 31 and April 30."
    ],
    "de": [
      "Der Monatswechsel verschiebt die Erinnerung",
      "Ein Termin am 31. Januar 2027 fällt bei einer Begrenzung auf das Monatsende im Februar auf den 28. Tag.",
      "Nimmst du dieses Ergebnis als neuen Ausgangspunkt und addierst wieder einen Monat, kann der nächste Termin schon am 28. März liegen.",
      "Soll der Termin immer am letzten Tag stattfinden, wende die ursprüngliche Regel auf jeden Zielmonat an. Prüfe den 31. März und den 30. April getrennt."
    ],
    "zh": [
      "月底提醒为什么提前了三天？",
      "从 2027 年 1 月 31 日开始，若目标月没有同一天就取月末，第一步会到 2 月 28 日。",
      "用 2 月 28 日作为新的起点再加一个月，日期可能停在 3 月 28 日。",
      "若约定是每月最后一天，就应按原规则分别计算。三月应是 31 日，四月应是 30 日。"
    ]
  },
  "stok-yeniden-siparis-hesaplayici": {
    "tr": [
      "Raf sayımı ile açık siparişler farklı şeyler söylüyorsa",
      "Bir kırtasiyede günde ortalama 12 defter satılıyor. Yeni malın gelmesi dört gün sürüyor. Derslerin başladığı hafta için ayrıca 18 defter ayırmayı planlıyorsun. Dört günlük satış 48 defter eder. Üzerine bu payı eklediğinde yeniden sipariş noktası 66 olur. Bu eşik her seferinde 66 defter alman gerektiği anlamına gelmez.",
      "Rafta saydığın 72 defterin 15 tanesi bir sınıf adına ayrılmış ve henüz teslim alınmamış. Bu defterler serbest satışa açık olmadığı için elinde bugün kullanabileceğin 57 defter var. Fiziksel sayıya bakarsan sınırın altı adet üzerinde görünürsün. Ayrılanları düşünce dokuz adet altına inersin.",
      "Dün verdiğin 24 adetlik başka bir sipariş varsa önce hangi gün ulaşacağını kontrol et. Yarın kesin olarak gelecek bir koliyle beşinci gün çıkacak bir koli aynı boşluğu kapatmaz. İkinci kez sipariş vermeden önce takvime her günün başındaki miktarı, beklenen satışı ve gerçekten teslim edilecek koliyi yaz.",
      "Burada bir ayrıntı daha var. Sınıfa ayrılan 15 defter zaten satış tahminindeki 48 adede dahilse aynı talebi iki kere hesaba katma. Tahmini hazırlayan kişiye bu siparişin hangi güne yazıldığını sor. Günlük 12 adet sadece yeni müşterilerin talebiyse ayırdığın defterleri serbest miktardan düşmek doğru olur.",
      "Siparişi yalnızca pazartesi verebiliyorsan eşik salı günü aşıldığında altı gün daha bekleyeceksin. O günler için gereken defterleri de takvimde ayrı bir renkle işaretle."
    ],
    "en": [
      "Does the shelf count include reserved notebooks?",
      "A stationery shop sells twelve notebooks a day. Deliveries take four days and the owner wants eighteen left when the van arrives. The trigger is 48 plus 18, or 66 notebooks. That number tells the shop when to review stock. It does not specify how many notebooks to buy.",
      "There are 72 on the shelf. A teacher has reserved fifteen for collection. Only 57 remain for other shoppers. The physical count puts the shop six above the trigger, yet the available count puts it nine below.",
      "Another carton of 24 is on order. Mark the confirmed arrival on a calendar and subtract twelve at the end of each trading day. A carton arriving tomorrow can cover demand that one arriving next week cannot. Check that date before duplicating the order.",
      "Finally, ask whether the sales forecast already included the class reservation. If those fifteen are part of the expected 48, counting them again as additional demand overstates the shortage. Keep the reservation and the forecast on the same basis."
    ],
    "de": [
      "Welche Hefte sind noch frei verkäuflich?",
      "Ein Schreibwarenladen verkauft täglich zwölf Hefte. Die Lieferung dauert vier Tage. Bei der Ankunft sollen noch 18 Hefte übrig sein. Der erwartete Verbrauch von 48 und die Reserve ergeben einen Meldebestand von 66 Heften. Daraus ergibt sich noch keine Bestellmenge.",
      "Im Regal liegen 72 Hefte. Eine Lehrerin hat bereits 15 für ihre Klasse reserviert. Für andere Kunden sind damit nur 57 verfügbar. Wer alle Hefte zählt, liegt sechs über der Schwelle. Nach Abzug der Reservierung fehlen hingegen neun.",
      "Eine weitere Kiste mit 24 Heften ist unterwegs. Trage den bestätigten Liefertermin in einen Kalender ein und ziehe für jeden Verkaufstag zwölf Hefte ab. Eine Lieferung am nächsten Morgen deckt einen anderen Bedarf als eine Lieferung in der kommenden Woche. Prüfe das vor einer zweiten Bestellung.",
      "Kläre außerdem, ob die Absatzplanung die reservierten 15 Hefte bereits enthält. Sind sie Teil der erwarteten 48, würdest du dieselbe Nachfrage zweimal berücksichtigen. Verwende für die Rechnung entweder den gesamten Bedarf mit dem gesamten Bestand oder nur die frei verfügbaren Hefte mit der noch offenen Nachfrage."
    ],
    "zh": [
      "货架上的本子都能卖吗？",
      "文具店平均每天卖十二本，供货需要四天，希望到货时还剩十八本。四天用掉四十八本，加上预留量，补货点是六十六本。这是提醒检查库存的数量，不是每次应该购买的数量。",
      "货架上有七十二本，其中十五本已经留给一个班级，尚未取走。实际可卖的只有五十七本。按实物计数比门槛多六本，按可售量计算却少了九本。",
      "另有一箱二十四本在路上。把确认的到货日标在日历上，每个营业日减去十二本。明早送到和下周送到解决的缺口不同。再次下单前先核实到货日期。",
      "最后确认销量预测是否已包含该班预订的十五本。若已包含，就不能在需求一侧再次加上这笔预订。"
    ]
  },
  "base64-kodlayici": {
    "tr": [
      "Tek harf değişmediği hâlde son iki işaret neden farklı?",
      "Önce yalnızca büyük A harfini yaz. Kodlanmış metin QQ== olur. Şimdi aynı harfin sonuna bir boşluk koyup tekrar kodla. Bu kez QSA= görürsün. İki metin ekranda neredeyse aynı görünse de ikincisinin sonunda fazladan bir bayt var. Bir formdan kopyaladığın değer beklediğin sonuçtan farklıysa harfleri değiştirmeden önce seçimin nerede bittiğini kontrol et.",
      "Sondaki eşittir işaretleri kaynak metne yazılmış karakterler değildir. Base64 üç baytlık gruplarla çalışır. Son grupta yalnızca bir bayt kalırsa iki, iki bayt kalırsa bir dolgu işareti görürsün. Üçüncü denemede ABC yaz. Bu kez üç bayt da dolduğu için QUJD çıktısının sonunda eşittir bulunmaz.",
      "Türkçe bir harfle deneyi değiştir. Büyük Ç tek harftir ama UTF-8 içinde iki bayt kaplar. Bu yüzden w4c= sonucu tek dolgu işaretiyle biter. Dolgu sayısından metnin kaç harf içerdiğini çıkaramazsın.",
      "Sana gönderilen bir metinde farkın boşluktan mı yoksa satır sonundan mı kaynaklandığını anlamak için QQo= değerini çöz. İmleci çıktının sonuna götür. A harfinden sonra yeni satıra geçtiğini fark edeceksin. Bu ayrım özellikle imzalanmış metinleri ve satır yapısına göre okunan kayıtları karşılaştırırken önem taşır.",
      "Windows satır sonunu iki bayt olarak kaydeden bir metin düzenleyicisinde aynı örnek QQ0K sonucunu da verebilir."
    ],
    "en": [
      "Why a single letter can produce three different strings",
      "Encode an uppercase A by itself. The result is QQ==. Add one trailing space and the result becomes QSA=. The two inputs may look identical in a narrow field. Decoding QQo= reveals a third version, an A followed by a line feed.",
      "Base64 groups bytes in threes. When only one byte remains, two equals signs complete the output. With two bytes left there is one equals sign. Try ABC to fill an entire group. The result QUJD needs no padding.",
      "Now try Ç. This single letter occupies two bytes in UTF-8, so w4c= ends with one equals sign. Padding can help explain the byte count, but it cannot tell you how many letters someone typed. Check the selection boundary before trimming a value whose spaces matter.",
      "A Windows-style carriage return followed by a line feed gives QQ0K after the same letter A."
    ],
    "de": [
      "Warum kann ein einzelner Buchstabe drei Ergebnisse liefern?",
      "Gib zuerst nur ein großes A ein. Die Ausgabe lautet QQ==. Hänge ein Leerzeichen an und wiederhole den Versuch. Jetzt erscheint QSA=. Beide Eingaben sehen in einem schmalen Feld fast gleich aus. Decodiere anschließend QQo=. Hinter dem A beginnt eine neue Zeile.",
      "Base64 verarbeitet Gruppen aus jeweils drei Bytes. Bleibt am Ende ein Byte übrig, schließen zwei Gleichheitszeichen die Ausgabe ab. Bei zwei Bytes genügt eines. Probiere ABC aus. Diese drei Bytes ergeben QUJD ganz ohne Füllzeichen.",
      "Ein einzelnes Ç benötigt in UTF-8 dagegen zwei Bytes. Deshalb endet w4c= mit genau einem Gleichheitszeichen. An der Anzahl der Füllzeichen lässt sich die Zahl der Buchstaben also nicht ablesen. Prüfe beim Kopieren auch den Bereich rechts vom letzten sichtbaren Zeichen, bevor du einen Unterschied der Codierung zuschreibst. Bei einem Zeilenende aus Wagenrücklauf und Zeilenvorschub entsteht nach dem Buchstaben A die Folge QQ0K."
    ],
    "zh": [
      "看似相同的 A，为什么编码不同？",
      "只输入大写 A，结果是 QQ==。末尾加一个空格就变成 QSA=。再解码 QQo=，光标会落到下一行。",
      "Base64 每组三个字节。末组剩一个字节时补两个等号，剩两个字节时补一个。输入 ABC 刚好填满一组，得到 QUJD。",
      "字母 Ç 在 UTF-8 中占两个字节，所以 w4c= 只有一个等号。不能根据等号数量判断原文有几个字。"
    ]
  },
  "url-kodlayici": {
    "tr": [
      "Bağlantının bir parçası mı, aramanın kendisi mi?",
      "Bir müzik arşivinde “C# & F” başlığını aramak istediğini düşün. Arama kutusuna yazarken bu ifadeyi olduğu gibi kullanırsın. Fakat aynı ifadeyi q adlı parametrenin değeri olarak doğrudan adres çubuğuna eklersen kare işaretinden sonraki bölüm sayfa içi hedef olarak yorumlanabilir. İlk denemede yalnızca C harfinin arandığını görebilirsin.",
      "Kutuda sadece C# & F yazısını kodla. Sonuç C%23%20%26%20F olmalı. q= kısmını sonradan başa getir. Böylece eşittir işareti parametre adını değerinden ayırmaya devam ederken başlığın içindeki ve işareti yeni bir parametre başlatmaz.",
      "Şimdi çıktıyı yanlışlıkla bir daha kodladığını varsay. Başta C%2523 görünür. Yüzde işaretinin kendisi %25 olarak yazıldığı için bir kez çözdüğünde kare işaretine henüz ulaşamazsın. Hedefte başlığın içinde %23 görüyorsan bağlantıyı hazırlayan uygulamanın zaten otomatik kodlama yapıp yapmadığını kontrol et.",
      "Son olarak arşivde adı gerçekten “%23” olan bir etiket bulunduğunu düşün. Burada aranan üç karakterin korunması gerekir. Bu kez %2523 doğru sonuçtur. Bir adreste %25 görmek tek başına hatayı kanıtlamaz. Önce kullanıcının arama kutusuna yazdığı özgün değere bak.",
      "İki olasılığı karşılaştırmak için önce tek bir kare işareti, sonra yüzde işaretiyle başlayan üç karakteri ayrı satırlarda not et ve sonuçları tek tek çöz."
    ],
    "en": [
      "Searching for a literal hash sign",
      "Suppose the title of a music lesson is C# & F. Appending that phrase directly after q= may turn everything after the hash into a fragment. The search service might only receive C.",
      "Encode the title alone. You should get C%23%20%26%20F. Add q= afterwards so the equals sign still separates the name from its value. The encoded ampersand stays inside the title.",
      "If the result starts with C%2523, decode it once. Seeing C%23 at this stage suggests another layer encoded the percent sign. Check whether your link builder already handles escaping. There is one important exception. If the user literally searched for the three characters %23, then %2523 is exactly what you want."
    ],
    "de": [
      "Ein Kreuz im Titel einer Musikstunde",
      "Gesucht ist der Titel C# & F. Hängst du den Text direkt hinter q= an, kann das Zeichen # einen Sprung innerhalb der Seite einleiten. Beim Suchdienst kommt dann möglicherweise nur das C an.",
      "Codiere zunächst den Titel allein. Das Ergebnis lautet C%23%20%26%20F. Setze q= erst anschließend davor. Das Gleichheitszeichen trennt damit weiterhin Name und Wert. Das kaufmännische Und bleibt Teil des Titels.",
      "Beginnt der Wert mit C%2523, decodiere ihn einmal. Bleibt C%23 stehen, hat womöglich bereits die Anwendung das Prozentzeichen codiert. Prüfe den ursprünglichen Suchbegriff, bevor du eine zweite Schicht entfernst. Wer ausdrücklich nach den drei Zeichen %23 sucht, braucht tatsächlich den Wert %2523 in der Adresse. Der gleiche Ausschnitt kann also je nach Ausgangstext richtig oder falsch sein."
    ],
    "zh": [
      "曲名里的井号怎么传给搜索框？",
      "曲名是 C# & F。直接拼到 q= 后面，井号可能被当成页面片段的起点，搜索服务只收到 C。",
      "只编码曲名，得到 C%23%20%26%20F，再把 q= 放到前面。这样等号仍能分隔参数名和值。",
      "若看到 C%2523，先解码一次，检查生成链接的程序是否已经自动编码。不过用户若确实搜索 %23 这三个字符，%2523 就是正确结果。"
    ]
  },
  "pdf-bolme": {
    "tr": [
      "Bir toplantı tutanağından yalnızca kararları göndermek",
      "On iki sayfalık bir dosyada karar listesi üçüncü sayfada başlıyor ve beşinci sayfanın ortasında bitiyor. Maliyet tablosu dokuzuncu sayfada. İlk bakışta 3-5,9 seçmek yeterli görünüyor. Bu seçimden dört sayfa beklemelisin. Yeni dosyanın son sayfası özgün belgenin dokuzuncu sayfası olacak.",
      "Göndermeden önce beşinci sayfanın alt yarısına özellikle bak. Bir sonraki gündem maddesi altında katılımcıların özel telefonları yer alıyorsa sayfa ayırma bu bilgiyi de taşır. Araç yalnızca sayfa sınırlarını bilir. Sayfanın üst yarısını alıp alttaki satırları güvenle silmiş olmazsın. Böyle bir durumda paylaşılabilir bir karar özeti iste veya kaynak belgeden ayrı bir sürüm oluştur.",
      "Tablonun başında sadece rakamlar varsa bir önceki sayfaya dön. Para birimi, tarih veya sütun başlıkları sekizinci sayfada kalmış olabilir. Sekizinci sayfanın tamamı paylaşıma uygunsa 3-5,8-9 seçimiyle beş sayfalık bir çıktı oluştur. İlk seçime göre neyin değiştiğini sayfa küçük resimlerinden kontrol et.",
      "Yeni dosyayı indirip özgün belgeyi kapat. Karar metninde “aşağıdaki ekte” ifadesini gördüğünde ilgili tabloyu yalnızca elindeki kopyayla bulmaya çalış. Bunu yapamıyorsan sayfa seçimi teknik olarak doğru olsa bile alıcı için eksik kalmış demektir.",
      "Son bir ayrıntı da dosya boyutu. On iki sayfadan dördünü almak her zaman üçte bir boyutta dosya üretmez. Seçtiğin sayfalarda taranmış büyük görseller bulunabilir. E-posta sınırı varsa göndereceğin kopyanın boyutunu yeniden ölç ve asıl belgeyi ayrı tut.",
      "Kararların farklı tarihlerde yeniden gönderilmesi gerekiyorsa dosya adına toplantı gününü ve seçilen sayfaları ekle. Alıcı geçen ayın kararlarıyla bu ayın eklerini karıştırmadan doğru kopyayı bulabilir."
    ],
    "en": [
      "Sharing just the decisions from a meeting",
      "The decisions occupy pages three to five of a twelve-page report. A cost table appears on page nine. Select 3-5,9 and expect four pages. The last page in the new file should match the ninth page in the original.",
      "Read the bottom half of page five. If a list of private telephone numbers begins below the last decision, that list travels with the page. Splitting cannot remove a few lines from the lower half. Ask for a shareable extract or prepare a separate version from the source document.",
      "Now inspect the cost table. If the first row contains only numbers, look back at page eight for the currency and column labels. When that whole page is suitable for sharing, change the selection to 3-5,8-9. This time the output should contain five pages.",
      "Close the original. Follow the first reference to an appendix using only the new copy. Can you identify what each amount represents and when the decision took effect? A correct page count can still leave the recipient guessing.",
      "Finally, check the attachment size. Four pages out of twelve can occupy considerably more than a third of the original file when those pages contain the largest scanned images."
    ],
    "de": [
      "Nur die Beschlüsse einer Sitzung weitergeben",
      "In einem zwölfseitigen Protokoll beginnen die Beschlüsse auf der dritten Seite. Der letzte Beschluss endet in der Mitte von Seite fünf. Die Kostenübersicht steht auf Seite neun. Mit der Auswahl 3-5,9 erhältst du vier Seiten. Die letzte davon sollte mit der neunten Seite des Originals übereinstimmen.",
      "Lies zuerst die untere Hälfte der fünften Seite. Vielleicht beginnt dort schon die Teilnehmerliste mit privaten Telefonnummern. Diese Liste würde zusammen mit dem letzten Beschluss kopiert. Das Werkzeug trennt nur ganze Seiten voneinander. Für einen Auszug ohne die Liste brauchst du eine eigens dafür freigegebene Fassung aus dem ursprünglichen Dokument.",
      "Sieh dir nun die erste Zeile der Kostentabelle an. Stehen dort nur Zahlen, findest du die Spaltennamen und die Währung vielleicht am Ende von Seite acht. Darf die gesamte achte Seite mitgeschickt werden, ändere die Auswahl auf 3-5,8-9. Jetzt hat die neue Datei fünf Seiten.",
      "Schließe die Ausgangsdatei und folge nur mit der neuen Kopie dem ersten Verweis auf den Anhang. Kannst du erkennen, für welchen Zeitraum der Betrag gilt und welchem Beschluss er zugeordnet ist? Die richtige Seitenzahl allein sagt darüber noch wenig aus.",
      "Prüfe zuletzt die tatsächliche Größe des Anhangs. Vier von zwölf Seiten ergeben nicht zwingend ein Drittel der ursprünglichen Dateigröße. Gerade die ausgewählten Seiten können hochauflösende Scans enthalten, während der übrige Teil des Protokolls fast nur aus Text besteht. Bewahre das vollständige Protokoll getrennt von der Versandfassung auf."
    ],
    "zh": [
      "只发送会议纪要中的决议和费用表",
      "一份十二页的纪要，决议从第三页开始，到第五页中间结束。费用表在第九页。输入 3-5,9 应得到四页，新文件的最后一页应与原件第九页一致。",
      "先检查第五页的下半部分。如果下一项议程下面列着参会者的私人电话号码，整页复制时这些信息也会带过去。拆分工具不能只删除下半页的几行。应从源文档单独制作可分享的决议摘要。",
      "再看费用表的第一行。如果只有数字，币种和列标题可能在第八页。确认整张第八页都允许分享后，改用 3-5,8-9。这次应有五页。",
      "关闭原件，只看新文件。读到“见附件”时，能否找到对应表格，并说明金额属于哪段时间、对应哪项决议？页数正确也可能遗漏理解表格所需的上下文。",
      "最后检查文件大小。十二页中取出四页，体积未必只有原来的三分之一。如果最大的扫描图片恰好都在这几页，邮件附件仍可能超过限制。"
    ]
  },
  "metin-farki-diff": {
    "tr": [
      "Bir paragraf taşındı mı, silindi mi?",
      "Bir tarifin eski halinde “Sosu servis etmeden hemen önce ekleyin” cümlesi üçüncü satırda duruyor. Yeni tarifte aynı cümle en sona alınmış. İki sürümü satır satır karşılaştırdığında bir silme ve bir ekleme görebilirsin. Değişiklik sayısını doğrudan kayıp cümle sayısı olarak okumak bu yüzden yanıltıcı olur.",
      "Önce silinmiş görünen cümleden yalnızca “servis etmeden” bölümünü seç. Yeni metinde aynı sözcükleri bulup iki yanındaki talimatı oku. Sosu eklemeden önce soğutma adımı gelmişse cümle aynı kalmasına rağmen tarifin uygulanışı değişmiş olabilir.",
      "Bir de yeni sürümde “hemen” sözcüğünü kaldırıp kelime karşılaştırmasını dene. Bu kez konum değişikliği ile sürenin belirsizleşmesi iki ayrı editör kararıdır. İnceleme notuna ikisini ayrı yaz. Birinci değişikliği kabul eden aşçı ikinciyi geri almak isteyebilir. Çok uzun bir tarifte önce aynı bölümün iki kopyasını karşılaştırmak bu kararı kolaylaştırır."
    ],
    "en": [
      "Was the instruction deleted or moved?",
      "In the original recipe, line three says “Add the sauce immediately before serving.” In a revision that sentence appears at the end. A line comparison can show a deletion and an insertion even though every word survived.",
      "Find “before serving” in the new text and read the instruction just above it. If cooling now comes first, the timing of the sauce has changed without a single word changing in the sentence itself.",
      "Remove “immediately” from the revision and compare by word. Moving the sentence and relaxing its timing are separate decisions. Record them separately so the cook can accept one and reverse the other."
    ],
    "de": [
      "Wurde die Anweisung gestrichen oder nur verschoben?",
      "In der alten Fassung eines Rezepts steht in der dritten Zeile „Die Soße unmittelbar vor dem Servieren hinzufügen“. In der Überarbeitung steht genau derselbe Satz am Schluss. Ein zeilenweiser Vergleich kann eine Löschung und eine Ergänzung anzeigen, obwohl alle Wörter erhalten geblieben sind.",
      "Suche in der neuen Fassung nach „vor dem Servieren“. Lies die beiden Arbeitsschritte vor und nach dieser Stelle. Muss das Gericht jetzt vor dem Hinzufügen der Soße abkühlen, hat sich der Ablauf geändert, obwohl die Anweisung selbst unverändert geblieben ist.",
      "Entferne im neuen Text probeweise das Wort „unmittelbar“ und vergleiche die Fassungen auf Wortebene. Halte die Verschiebung und die weniger genaue Zeitangabe als zwei verschiedene Entscheidungen fest. Wer das Rezept prüft, möchte womöglich die neue Reihenfolge behalten, aber die genaue Zeitangabe wieder einsetzen. Bei einem langen Kochbuch hilft es, nur die beiden Fassungen des betreffenden Rezepts miteinander zu vergleichen."
    ],
    "zh": [
      "这句说明被删了，还是移到了别处？",
      "旧食谱第三行写着“上桌前立即淋酱”，新版把它放到了最后。按行比较可能显示一次删除和一次新增。找到新版的“上桌前”，看看前面是否多了冷却步骤。即使字句相同，操作顺序也可能变了。",
      "再把“立即”删掉，改用逐词比较。移动位置和放宽时间要求是两个独立决定，审稿时可以只撤销其中一个。"
    ]
  },
  "markdown-onizleyici": {
    "tr": [
      "Bir eğitim yazısında yıldızları nasıl görünür tutarsın?",
      "El işi atölyesi için yazdığın notta iki yıldız arasına alınan bir kelimenin nasıl vurgulandığını anlatıyorsun. Örnek satıra **iplik** yazdığında önizleme sözcüğü kalın gösteriyor. Okuyucu sonucu görüyor ama klavyede hangi işaretleri kullanacağını göremiyor.",
      "Bu kez örneğin başına ve sonuna birer ters tırnak koy. Görünümde iki taraftaki yıldızlar da kalmalı. Hemen altındaki satıra ters tırnak kullanmadan aynı örneği yaz. Artık ilk satır kopyalanacak yazımı, ikincisi beklenen görünümü anlatıyor.",
      "HTML çıktısında iki satırın hangi etiketler içinde yer aldığına bak. İlkinde code, ikincisinde strong görmeyi beklersin. İkisinin metnini ayrı ayrı kopyalayıp boş bir düzenleyiciye taşı. Görünürde benzer duran sözcüklerin neden farklı sayıda karakter içerdiğini böylece kontrol edebilirsin.",
      "Birden çok satır örnek vereceksen her satırı tek tek işaretlemek yerine kod bloğuna al. Bloğu kapattıktan sonra kısa bir açıklama yaz. Açıklama da örnekle aynı zeminde görünüyorsa kapanış işaretinin kendi satırında olup olmadığını incele.",
      "Telefondan yazıyorsan klavyenin ters tırnağı kesme işaretine dönüştürmediğini de denetle. Bu iki işaret aynı görevi görmez."
    ],
    "en": [
      "Showing the stars in a formatting lesson",
      "Type **yarn** in a workshop handout. The preview shows a bold word. A beginner can see the result but cannot tell which characters to type.",
      "Put a backtick on each side of the example. The stars should now remain visible. On the next line repeat the example without backticks. The first line teaches the spelling and the second shows the effect.",
      "Compare the HTML. Look for code around the literal example and strong around the formatted word. Copy each into a plain text editor to check what a reader would actually paste.",
      "For several lines, use a fenced block. Add a sentence after the closing fence. If it still looks like code, check that the closing fence sits on its own line."
    ],
    "de": [
      "Sternchen in einer Anleitung sichtbar machen",
      "Ein Handzettel für einen Strickkurs soll erklären, wie man ein Wort hervorhebt. Gib **Wolle** ein. In der Vorschau erscheint das Wort fett. Wer Markdown zum ersten Mal verwendet, sieht zwar das Ergebnis, aber nicht die Zeichen, die dafür nötig waren.",
      "Setze vor und hinter das gesamte Beispiel jeweils einen Backtick. Jetzt sollten die Sternchen sichtbar bleiben. Wiederhole das Beispiel in der nächsten Zeile ohne Backticks. Die erste Zeile zeigt die Schreibweise zum Kopieren und die zweite das gewünschte Ergebnis.",
      "Suche im erzeugten HTML nach den Elementen code und strong. Kopiere die Beispiele einzeln aus der Vorschau in einen einfachen Texteditor. So erkennst du, welche Zeichen die Kursteilnehmer beim Einfügen tatsächlich erhalten.",
      "Verwende für mehrere Beispielzeilen einen zusammenhängenden Codeblock. Schreibe hinter die abschließende Markierung einen normalen Satz. Erscheint auch dieser Satz noch als Code, prüfe die letzte Zeile des Blocks. Die schließende Markierung sollte auf einer eigenen Zeile stehen."
    ],
    "zh": [
      "教程里的星号为什么不见了？",
      "输入 **毛线** 时，预览会把文字加粗。初学者看到了效果，却看不到要输入的符号。",
      "在整个示例两端各加一个反引号，星号就会保留。下一行去掉反引号，读者就可以对照写法和效果。",
      "在 HTML 中比较 code 和 strong 两个元素。再把预览中的两段文字分别复制到纯文本编辑器，确认读者实际复制了什么。"
    ]
  },
  "csv-birlestirme-simulatoru": {
    "tr": [
      "İki ödeme ve üç paket nasıl altı satır üretir?",
      "Bir mağaza siparişi iki taksitte ödenmiş. Ödemeler tablosunda S17 koduyla bir kez 80, bir kez 40 lira görüyorsun. Kargo tablosunda ise aynı sipariş üç ayrı pakete bölünmüş. Kutuların adları K1, K2 ve K3. Her dosyayı kendi başına incelediğinde kayıtlar doğru görünüyor.",
      "İki tabloyu sadece sipariş numarası üzerinden eşleştir. İlk ödeme üç kutunun her biriyle eşleşir. İkinci ödeme için de üç sonuç çıkar. Böylece tek siparişi anlatan altı satır üretilir. Tutar sütununu bu aşamada toplarsan gerçekte 120 lira tahsil edilmişken karşına 360 lira çıkar.",
      "Sipariş başına bir satır istiyorsan ödeme dosyasını önce sipariş bazında topla. Kargo dosyasında her siparişin farklı kutularını say. Sonra bu iki özeti eşleştir. S17 için tek kayıtta 120 lira ve üç kutu görmeyi bekle. Bu yöntem herhangi bir ödemenin hangi kutuyla ilişkili olduğunu söylemez.",
      "Amacın kutu başına tahsilat göstermekse iki dosyadaki bilgiler eksik. 120 lirayı üçe bölmek her kutuya aynı değer verilmiş gibi bir varsayım ekler. Kutu tutarlarını gösteren başka bir kayıt ara veya dağıtım kuralını raporda açıkça belirt. Birleştirme türünü değiştirmek eksik ilişkiyi kendiliğinden kurmaz.",
      "Bu deneyi gerçek veriye taşımadan önce tek bir sipariş seçip ödeme toplamını ve paket sayısını iki özgün dosyayla ayrı ayrı karşılaştır. Kontrolü eşleştirmeden önce not etmek sonradan aynı hatalı toplamı iki kez doğrulamanı önler."
    ],
    "en": [
      "How two payments and three parcels turn into six rows",
      "Order S17 was paid in two instalments of 80 and 40. The shipping file lists three boxes for S17, labelled K1, K2 and K3. Each file looks fine on its own.",
      "Join on order number alone. Each payment matches all three parcels. The result has six rows, and summing the payment column now gives 360 even though the shop collected only 120.",
      "For a report with one row per order, sum payments by order number first. Count distinct parcels in the shipping file separately. Join the two summaries. The row for S17 should show 120 and three parcels.",
      "What if the reader wants the value of each individual box? Neither file tells you how payments are distributed. Dividing by three silently assumes equal value. Find a packing record with amounts or document the allocation rule. Changing the join type cannot supply that missing information.",
      "Pick a single order and write down its totals from the two original files before checking a larger export. That gives you an independent reference."
    ],
    "de": [
      "Wie zwei Zahlungen und drei Pakete sechs Zeilen ergeben",
      "Die Bestellung S17 wurde in zwei Raten zu 80 und 40 Euro bezahlt. In der Versandliste stehen für S17 drei Pakete mit den Nummern K1, K2 und K3. Für sich genommen ist jede Liste plausibel.",
      "Verbinde beide Tabellen nur über die Bestellnummer. Jede Zahlung trifft auf alle drei Pakete. Dadurch entstehen sechs Zeilen. Die Summe der Zahlungsspalte beträgt nun 360 Euro, obwohl der Laden nur 120 Euro erhalten hat.",
      "Für einen Bericht mit einer Zeile je Bestellung addierst du zuerst die Zahlungen pro Bestellung. Zähle in der Versandliste die unterschiedlichen Pakete je Auftrag. Verbinde anschließend beide Zusammenfassungen. Für S17 erwartest du eine Zeile mit 120 Euro und drei Paketen.",
      "Den Wert eines einzelnen Pakets kannst du daraus noch nicht ableiten. Wer den Betrag einfach durch drei teilt, setzt stillschweigend gleiche Warenwerte voraus. Suche nach den Positionen auf dem Lieferschein oder halte den verwendeten Verteilungsschlüssel fest. Ein anderer Verbindungstyp liefert diese fehlende Zuordnung nicht.",
      "Notiere für eine Bestellung die beiden ursprünglichen Summen, bevor du den vollständigen Export prüfst. So bleibt der Vergleich unabhängig vom Ergebnis der Verknüpfung."
    ],
    "zh": [
      "两次付款和三个包裹为什么变成六行？",
      "订单 S17 分两次付款，分别为 80 元和 40 元。物流表中同一订单有三个包裹，编号 K1、K2 和 K3。单看两张表都没有问题。",
      "只按订单号连接时，每次付款都会匹配三个包裹。结果共有六行。直接汇总金额会得到 360 元，实际只收了 120 元。",
      "若希望每个订单只占一行，先在付款表按订单求和，在物流表另行统计不同包裹的数量。再连接两个汇总表，S17 应显示 120 元和三个包裹。",
      "若要知道每个包裹的价值，还需要装箱明细。直接除以三等于假设每个包裹价值相同。改变连接方式无法补上缺失的对应关系。"
    ]
  },
  "api-sayfalama-planlayici": {
    "tr": [
      "Bir sayfa ilerleyince ürün nasıl kaybolur?",
      "Altı ürünün en yeniden eskiye A, B, C, D, E, F olarak sıralandığı bir mağaza düşün. Her istekte üç ürün alıyorsun. İlk yanıt A, B ve C. İkinci isteği yapmadan önce satıcı B ürününü kaldırıyor. Liste artık beş üründen oluşuyor.",
      "İkinci istekte ilk üç kaydı atla dersen sunucu güncel listedeki A, C ve D ürünlerini atlar. Sana sadece E ile F ulaşır. D hiçbir zaman görüntülenmedi. Sonuçlarda yinelenen kayıt olmaması bütün ürünleri aldığın anlamına gelmiyor.",
      "Denemeyi bu kez silme yerine başa yeni ürün ekleyerek yap. Önceki sayfanın son ürünü olan C ikinci sayfanın başında tekrar görünür. Aynı kimliği iki kere yazmamak bu ikinci sorunu çözebilir ama ilk deneydeki kayıp D ürününü geri getirmez.",
      "Servis sabit bir liste sürümü sunuyorsa tüm isteklerde aynı sürümü kullan. Devam işareti döndürüyorsa işareti değiştirmeden sakla ve hangi sıralamaya ait olduğunu kaydet. Sıralama ölçütünü değiştirince önceki aramadan kalan işaretle devam etmek yerine yeni bir liste başlat. İkinci istekte yine aynı devam işareti gelirse otomatik döngüyü durdur ve son başarılı sayfanın kimliklerini kaydet."
    ],
    "en": [
      "A missing item without a single duplicate",
      "Six items are ordered newest first, A through F. A page holds three items. You receive A, B and C. Before the next request the seller removes B.",
      "Skipping three rows now skips A, C and D. Only E and F arrive. No item appears twice, yet the export never received D. Counting duplicates alone cannot establish completeness.",
      "Repeat the experiment by inserting an item at the front instead of deleting B. Now C appears on both pages. Deduplication can remove the second C but it could not recover the missing D in the previous experiment.",
      "Use a consistent snapshot when available. If the service supplies a continuation token, keep it with the original sort order and filters. Start a fresh sequence when those settings change. A token alone does not promise a frozen data set."
    ],
    "de": [
      "Ein fehlender Artikel ohne doppelte Einträge",
      "Sechs Artikel stehen in der Reihenfolge A, B, C, D, E, F im Shop. Die erste Seite enthält A, B und C. Vor dem nächsten Abruf entfernt der Händler den Artikel B.",
      "Beim Überspringen der ersten drei Einträge fallen jetzt A, C und D weg. Nur E und F kommen an. Keine Kennung taucht doppelt auf, trotzdem fehlt D im Export.",
      "Füge beim zweiten Versuch einen Artikel am Anfang ein, statt B zu entfernen. Nun steht C auf beiden Seiten. Eine Prüfung auf doppelte Kennungen entfernt das zweite C, hätte aber das fehlende D im ersten Versuch niemals gefunden.",
      "Bietet der Dienst einen festen Datenstand an, verwende ihn für alle Abrufe. Speichere eine Fortsetzungsmarke zusammen mit der ursprünglichen Sortierung und den Filtern. Beginne bei geänderter Suche von vorn. Die Marke allein garantiert noch keinen unveränderten Datenbestand."
    ],
    "zh": [
      "为什么没有重复，商品还是少了一件？",
      "商店有 A 到 F 六件商品，每页三件。第一页返回 A、B、C。第二次请求之前，商家删除了 B。",
      "现在跳过前三条会跳过 A、C、D，只能拿到 E、F。结果没有任何重复编号，却始终缺少 D。",
      "换个实验，不删除 B，改在最前面插入一件商品。这次 C 会在两页重复。去重能消除第二个 C，却无法找回前一次漏掉的 D。",
      "如果服务支持固定快照，所有请求都使用同一版本。保存继续标记时也记下排序方式和筛选条件。搜索条件改变后请重新开始，标记本身并不保证数据静止。"
    ]
  },
  "kaynak-guvenilirlik-matrisi": {
    "tr": [
      "Beş haber tek bir deneye dayanıyorsa",
      "Yeni bir kulaklığın tek şarjla kırk saat çalıştığını söyleyen beş yazı buldun. Üçünde aynı cümle geçiyor, dördüncü yazı ilkini kaynak gösteriyor. Beşinci yazıda ise deneyin nasıl yapıldığını gösteren bir tablo var. Önce kaç ayrı ölçüm bulunduğunu say.",
      "İlk dört yazının izi üreticinin tek duyurusuna çıkıyorsa hepsini dört bağımsız deneme olarak sayma. Üretici hangi kullanım biçimi için kırk saat vadettiğini açıklayan en doğrudan kaynak olabilir. Senin yolculuğunda ne olacağını öngörmek için farklı bir soruya cevap gerekiyor.",
      "Tablodaki ses düzeyi, gürültü engelleme ayarı ve bağlantı biçimine bak. Dışarıdaki sesleri bastırma açıkken yirmi sekiz saat ölçülmüş olması, kapalıyken kırk saat iddiasıyla çelişmek zorunda değildir. İki sonucu aynı satıra yazmadan önce koşulları yanlarına ekle.",
      "Kendi kararını bir cümleyle sınırla. “Benim kullandığım ayarlarla yapılan tek denemede yirmi sekiz saat görülmüş.” İkinci bir ölçüm bulana kadar cihazlar arasındaki farkı bilmediğini de not düş. Kaynağın güçlü olduğu konuyla hâlâ belirsiz olan soruyu böylece ayrı tutarsın."
    ],
    "en": [
      "Five articles, how many battery tests?",
      "Five reviews say a headset lasts forty hours. Three quote identical wording and a fourth links to the first. Only the fifth includes a table describing a test. Trace the numbers back to the people who measured them.",
      "If the first four lead to one manufacturer announcement, record one origin. The manufacturer may be the best source for the advertised settings. That still leaves your commute to consider.",
      "Compare volume, connection type and noise cancellation. A test measuring 28 hours with cancellation enabled can coexist with a 40-hour claim made with it off.",
      "Write the narrowest conclusion the evidence supports. One unit lasted 28 hours under the settings you use. Without another measurement you do not know how much individual units vary."
    ],
    "de": [
      "Fünf Artikel und wie viele Akkutests?",
      "Fünf Artikel versprechen vierzig Stunden Laufzeit für denselben Kopfhörer. Drei verwenden denselben Satz, der vierte verweist auf den ersten. Nur der fünfte enthält eine Tabelle zum Versuchsaufbau. Suche zuerst nach dem Ursprung jeder Messung.",
      "Gehen die ersten vier Texte auf eine einzige Mitteilung des Herstellers zurück, ergibt das eine Quelle für das Werbeversprechen. Der Hersteller kann besonders gut erklären, für welche Einstellungen seine Angabe gilt. Für deine tägliche Zugfahrt brauchst du eine weitere Information.",
      "Vergleiche Lautstärke, Verbindungsart und Geräuschunterdrückung. Eine gemessene Laufzeit von 28 Stunden bei eingeschalteter Geräuschunterdrückung kann mit den beworbenen 40 Stunden bei ausgeschalteter Funktion vereinbar sein.",
      "Formuliere die Aussage so genau wie möglich. Ein einzelnes Gerät hielt unter den von dir verwendeten Bedingungen 28 Stunden durch. Wie groß die Unterschiede zwischen mehreren Exemplaren sind, bleibt offen. Halte diese Frage fest, statt sie durch die Anzahl der veröffentlichten Artikel zu beantworten."
    ],
    "zh": [
      "五篇文章究竟做了几次续航测试？",
      "五篇文章都说耳机能用四十小时。三篇措辞相同，第四篇引用第一篇，只有第五篇列出测试表格。先追查是谁测量了这些数字。",
      "若前四篇都来自厂商同一则公告，就只有一个数据来源。厂商能说明宣传采用的设置，但通勤时的实际情况还要另看。",
      "比较音量、连接方式和降噪开关。开启降噪测得二十八小时，与关闭降噪宣称四十小时未必矛盾。",
      "结论可以限定为“在我使用的设置下，一台样机运行了二十八小时”。没有更多独立测量，就无法判断不同设备之间的差异。"
    ]
  },
  "pomodoro-oturum-planlayici": {
    "tr": [
      "Kesintiye uğrayan bir yazı oturumunu yeniden kurmak",
      "Kütüphanede saat 14.00 ile 15.30 arasında yer ayırttın. Üç tane 25 dakikalık çalışma ve arada iki tane beş dakikalık mola toplam 85 dakika tutuyor. Planın sonunda notları toparlayıp çıkmak için beş dakika kalıyor. Her çalışma dilimine farklı bir sonuç yaz. İlkinde kaynakları seç, ikincisinde giriş paragrafını yaz, sonuncuda alıntıları kontrol et.",
      "İlk oturumun onuncu dakikasında sekiz dakikalık bir telefon geldi. Sayacı durdurduysan ilk çalışma 14.33’te biter. Molaların uzunluğunu koruyup kalan iki bölümü aynen bırakırsan son kontrol 15.33’e sarkar. Yer ayırttığın süreyi üç dakika aşmış olursun.",
      "Bitişi değiştiremiyorsan programı 14.33’ten itibaren yeniden çiz. Beş dakika dinlen, 14.38 ile 15.03 arasında giriş paragrafını tamamla. İkinci moladan sonra 15.08 ile 15.25 arasında on yedi dakikan kalıyor. Bu süreyi en kritik iki alıntıya ayırabilirsin.",
      "Daha kısa kalan son bölümü tam oturum olarak işaretlemek yerine kontrol ettiğin alıntıların yanına sayfa numarasını koy. Sonraki çalışmaya başlarken hangi satırda kaldığını görürsün. Böylece çizelgeyi günün gerçekte nasıl geçtiğini anlatan bir kayıt olarak da kullanabilirsin.",
      "Molaları takvimde ayrı renklerle gösteriyorsan telefon görüşmesini de ayrı kaydet. Konuşurken dinlenmediysen onu ilk molanın yerine sayma."
    ],
    "en": [
      "Recovering a writing session after a call",
      "Your library desk is booked from 14:00 to 15:30. Three 25-minute writing blocks and two five-minute breaks leave five minutes to pack. Assign a result to each block. Select sources, draft the introduction, then check quotations.",
      "Ten minutes in, you pause for an eight-minute phone call. The first block now ends at 14:33. Keeping both breaks and both remaining blocks would push the finish to 15:33.",
      "Take a break until 14:38. Draft until 15:03 and return at 15:08. That leaves seventeen minutes to check the two most important quotations before packing at 15:25.",
      "Mark each verified quotation with its page number instead of counting the shortened block as a complete round. When you return, you can resume at the first unmarked line without rereading everything. The plan now records what was finished as well as how much time elapsed."
    ],
    "de": [
      "Nach einem Anruf wieder ins Schreiben finden",
      "Dein Platz in der Bibliothek ist von 14:00 bis 15:30 Uhr reserviert. Drei Arbeitsphasen von je 25 Minuten und zwei Pausen von je fünf Minuten lassen fünf Minuten zum Einpacken. Plane für jede Phase ein Ergebnis. Wähle die Quellen aus, schreibe die Einleitung und prüfe zum Schluss die Zitate.",
      "Nach zehn Minuten hältst du die Uhr für ein achtminütiges Telefonat an. Die erste Arbeitsphase endet nun um 14:33 Uhr. Mit unveränderten Pausen und zwei vollständigen Arbeitsphasen würdest du erst um 15:33 Uhr fertig.",
      "Mach bis 14:38 Uhr Pause und schreibe die Einleitung bis 15:03 Uhr. Nach der zweiten Pause ist es 15:08 Uhr. Bis zum Einpacken um 15:25 Uhr bleiben genau 17 Minuten. Wähle dafür die zwei wichtigsten Zitate aus.",
      "Notiere neben jedem geprüften Zitat die Seitenzahl. Beim nächsten Besuch beginnst du mit der ersten noch offenen Stelle. Das ist aussagekräftiger als ein Häkchen für eine vollständige Arbeitsphase, die nach der Unterbrechung gar nicht mehr in die Reservierung passte."
    ],
    "zh": [
      "电话打断写作后怎么重新安排？",
      "图书馆座位从 14:00 预订到 15:30。三段各 25 分钟，中间休息两次各 5 分钟，最后留 5 分钟收拾。",
      "开始十分钟后暂停接听八分钟电话，第一段延至 14:33 结束。照原计划完成后两段会到 15:33，超过预约时间。",
      "休息到 14:38，写引言到 15:03。第二次休息后是 15:08，到 15:25 还剩 17 分钟，可以核对最关键的两条引文。",
      "在核对过的引文旁写页码。下次从第一处没有页码的位置继续，比把缩短的时段记作完整一轮更有用。"
    ]
  }
};

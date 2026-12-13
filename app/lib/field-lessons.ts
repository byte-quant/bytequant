import type { Locale } from "./site";

export const fieldLessons: Record<string, Record<Locale,string[]>> = {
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
      "Vielleicht teilst du die große Packung mit einem Nachbarn. Gib für deine Hälfte 600 Gramm und 4,50 Euro ein. So bleibt der günstigere Kilopreis erhalten und du bezahlst an der Kasse weniger als für die kleine Packung. Berücksichtige auch den Preis eines zusätzlichen Behälters, falls du dafür einen kaufen musst."
    ],
    "zh": [
      "大包装至少要用掉多少才划算？",
      "假设食品开封后很快变干，小包装能全部吃完，每公斤花费 8 元。用大包装的总价 9 元除以这个单价，就能算出至少要吃掉多少才能持平。",
      "结果是 1.125 公斤。买来 1200 克，剩下 75 克时，两种包装按实际食用量计算的单价一样。如果浪费 100 克，实际吃到的只有 1.1 公斤，每公斤约为 8.18 元。",
      "如果和邻居平分大包装，试着输入自己承担的 4.50 元和分到的 600 克。既保留了较低的单价，实际支出也比买小包装少。需要另买分装盒时，记得计入成本。"
    ]
  }
};

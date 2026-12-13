import type { Locale } from "./site";

export const exportNotes: Record<string, Record<Locale,string>> = {
  "pdf-birlestirme": {
    "tr": "Katlanır belgeyi çift taraflı yazdıracaksanız ilk dosyanın kaç sayfa olduğunu sayın. Üç sayfalık metne eklenen kapak dördüncü sayfaya, yani ikinci yaprağın arkasına gelir. Her ekin yeni bir yaprakta başlaması gerekiyorsa ilk metnin sonuna bilinçli olarak boş sayfa koyun. Ekranda gereksiz görünen bu boşluk kâğıt düzenini korur. Çıktıdan önce yazıcının boş sayfaları atlama ayarını da kontrol edin.",
    "en": "For duplex printing, a three-page introduction puts the next cover on the back of sheet two. Insert a blank page in the source if each attachment should start on a fresh sheet. Check whether the printer skips blank pages.",
    "de": "Beim beidseitigen Druck landet das Deckblatt des zweiten Dokuments nach drei Seiten auf der Rückseite des zweiten Blatts. Soll jeder Anhang vorne beginnen, füge im Quelldokument eine leere Seite ein. Prüfe auch, ob der Drucker leere Seiten überspringt.",
    "zh": "双面打印时，如果第一份文件有三页，第二份文件的封面会印在第二张纸的背面。若每份附件都要从新纸的正面开始，请在第一份源文件末尾补一张空白页，并检查打印机是否开启了跳过空白页的选项。"
  },
  "gorsel-sikistirici": {
    "tr": "Aynı görüntünün JPG ve WebP kopyalarını doğrudan özgün dosyadan oluşturun. Birinden diğerine geçerek sıkıştırırsanız ikinci dosyada ilk kaydın bıraktığı bozulmaları da ölçersiniz. İki dosyanın piksel boyutları farklıysa küçük olanın avantajı biçimden kaynaklanmayabilir. Karşılaştırma için gökyüzündeki renk geçişine, ince yazıların çevresine ve yüzlerdeki ayrıntıya aynı yakınlaştırma oranında bakın. Son olarak yükleme formunun kabul ettiği uzantıyı doğrulayın.",
    "en": "Compare JPG and WebP by starting both exports from the original. Recompressing the first export carries its artifacts into the second. Compare a smooth sky and sharp letters at the same zoom and pixel dimensions before choosing the smaller copy.",
    "de": "Erzeuge JPG und WebP jeweils aus dem Original. Wer zuerst eine JPG-Datei speichert und daraus WebP erstellt, übernimmt die Fehler der ersten Komprimierung. Vergleiche zuerst die Pixelmaße. Eine kleinere Datei kann schlicht weniger Bildpunkte enthalten. Betrachte dann bei gleicher Vergrößerung einen gleichmäßigen Himmel, feine Schrift und die Ränder kontrastreicher Flächen. Kontrolliere zuletzt, ob das Formular die gewählte Dateiendung akzeptiert und die Vorschau korrekt anzeigt.",
    "zh": "从同一张原图分别导出 JPG 和 WebP。若先压成 JPG 再转为 WebP，第二份文件也会带上第一次压缩造成的损失。先比较像素尺寸，再用相同缩放比例查看文字边缘和天空的平滑渐变。"
  },
  "json-bicimlendirici": {
    "tr": "Fiyatı 12.50 olarak yazıp biçimlendirdiğinizde 12.5 görmeniz mümkündür. Sayı aynı kaldığı hâlde etikette göstermek istediğiniz iki basamak kaybolur. Hesaplamada sayıyı koruyup basamak sayısını gösterim katmanında belirleyin. Müşteri numarasındaki baştaki sıfırlar ise gösterim tercihi değil, kimliğin parçasıdır.",
    "en": "Formatting can turn 12.50 into 12.5. Preserve the number for calculations and apply the two-decimal display rule when presenting a price. Leading zeros on a customer identifier have a different purpose. Store the identifier as text so that the zeros remain part of its value.",
    "de": "Aus 12.50 kann nach dem Formatieren 12.5 werden. Lege bei einem Preis die zwei Nachkommastellen in der Anzeige fest. Bei einer Kundennummer dagegen gehören führende Nullen zur Kennung und müssen im Text erhalten bleiben.",
    "zh": "格式化后，价格 12.50 可能显示为 12.5。计算时保留数值，在展示层指定两位小数即可。客户编号开头的零却是标识的一部分，因此应使用字符串保存。"
  },
  "json-csv-donusturucu": {
    "tr": "Bir nesnede telefon alanı hiç yok, ikincisinde boş metin, üçüncüsünde null olsun. CSV’de üçü de boş görünürse geri dönüşte hangi kaydın bilerek silindiğini bilemezsiniz. Aktarımdan önce ayrı bir durum sütunu kullanın. Yeniden okuduğunuzda üç ayrı durumu sayabiliyor olmanız gerekir.",
    "en": "Try three contacts with a missing phone property, an empty string and a null value. If the spreadsheet displays three blanks, a round trip cannot distinguish them. Add a status column before export and check that all three cases survive import.",
    "de": "Bei drei Kontakten fehlt die Telefonnummer, ist leer oder ausdrücklich null. Erscheinen nach dem Export drei leere Zellen, lässt sich der Unterschied nicht mehr rekonstruieren. Eine Statusspalte vor der Umwandlung bewahrt die drei Fälle.",
    "zh": "三条记录的电话字段分别是缺失、空字符串和空值。若导出的表格里都显示为空白，重新导入时就无法区分。请在导出前增加状态列，再检查三种情况是否都保留下来。"
  },
  "regex-test-araci": {
    "tr": "Bir sipariş kodunu satırın tamamında ararken A12, XA12 ve A12B örneklerini ayrı ayrı deneyin. Desen yalnızca ilkini kabul etmeli. Üçünü de kabul ediyorsa eşleşen bölümü vurgulayın. Metnin içinde kod bulmak ile tüm hücrenin bir kod olduğunu doğrulamak farklı işlerdir.",
    "en": "Try A12, XA12 and A12B as separate order codes. A full-field validator should accept only the first. If all three pass, inspect the highlight. A match inside a longer string is useful for extraction but insufficient for checking the whole field.",
    "de": "Teste A12, XA12 und A12B einzeln als Bestellcodes. Nur der erste Wert darf als vollständiger Code durchgehen. Zeigt die Markierung bei allen drei Werten nur A12, findet das Muster Teilstücke statt das ganze Feld zu prüfen.",
    "zh": "分别测试订单号 A12、XA12 和 A12B。若规则要求整格都是订单号，只应接受第一项。如果三项都匹配，请检查高亮部分是否仅为 A12。提取片段与验证整格需要不同的匹配范围。"
  },
  "csv-inceleyici": {
    "tr": "Bir teslimat notunun içinde satır sonu varsa fiziksel satır sayısı sipariş sayısını aşabilir. Tırnak içinde iki satıra yayılan bir açıklama ve altında ikinci sipariş bulunan küçük bir dosya açın. Başlığı hariç tuttuğunuzda iki kayıt beklenir. Üç görürseniz ayrıştırmayı kontrol etmeden satır silmeyin.",
    "en": "A quoted delivery note can span two lines of a file. Try one multiline note followed by a second order. Expect two records after the header. If you see three, investigate quoting before deleting what appears to be a stray row.",
    "de": "Eine Lieferanweisung in Anführungszeichen kann zwei Textzeilen belegen. Folgt darauf eine zweite Bestellung, müssen nach dem Kopf zwei Datensätze erscheinen. Bei drei Einträgen prüfe zuerst die Anführungszeichen und lösche keine vermeintlich überzählige Zeile.",
    "zh": "用一条带引号且内部换行的送货备注，再加一条普通订单进行测试。去掉表头后应有两条记录。如果显示三条，请先检查引号配对，不要直接删除看似多余的行。"
  },
  "metin-farki-diff": {
    "tr": "İki duyuruyu karşılaştırırken tarihe dokunulmamış olması yanıltıcı olabilir. “Cuma gününe kadar başvurabilirsiniz” cümlesi “Cuma gününden sonra başvurabilirsiniz” hâline geldiyse tek değişen birkaç harf gibi görünür. Farkı gördükten sonra değişen satırı önceki ve sonraki cümleyle birlikte okuyun.",
    "en": "Compare “Applications close on Friday” with “Applications open on Friday”. The date remains unchanged while the action reverses. Read one sentence on either side of a highlighted change before deciding whether it is merely stylistic.",
    "de": "Vergleiche „Anmeldung bis Freitag“ mit „Anmeldung ab Freitag“. Das Datum bleibt gleich, obwohl sich die Bedeutung umkehrt. Lies bei jeder markierten Änderung auch den Satz davor und danach, bevor du sie als reine Stilkorrektur einordnest.",
    "zh": "比较“周五截止报名”和“周五开始报名”。日期完全没变，操作时间却正好相反。查看高亮差异后，请连同前后句一起阅读，再判断修改是否只涉及措辞。"
  },
  "markdown-onizleyici": {
    "tr": "Bir liste maddesinin altına kod örneği koyduğunuzda ardından gelen madde yeniden birden başlıyorsa örneğin girintisini kontrol edin. Önizlemede kodun hangi maddenin altında kaldığına bakın. Aynı metni yayımlayacağınız ortam farklı bir Markdown yorumlayıcısı kullanıyorsa listeyi orada da açın.",
    "en": "If a numbered list restarts after a code sample, inspect how the sample is indented under its parent item. Check the rendered hierarchy again in the publishing system, where a different Markdown parser may interpret the spacing differently.",
    "de": "Beginnt die Nummerierung nach einem Codebeispiel erneut, prüfe dessen Einrückung unter dem Listenpunkt. Vergleiche die Vorschau mit dem Zielsystem. Unterschiedliche Markdown-Varianten können denselben Abstand verschieden interpretieren.",
    "zh": "若插入代码示例后列表重新从一开始编号，请查看示例相对于上级列表项的缩进。在最终发布平台再预览一次，确认不同的 Markdown 解析器没有改变层级。"
  },
  "unix-zaman-damgasi-donusturucu": {
    "tr": "1704067200 saniye ile 1704067200000 milisaniye aynı anı belirtir. Dönüştürme sonucu beklemediğiniz bir 1970 tarihi ise önce birimi kontrol edin. Saat dilimi değişikliği yüzlerce aylık fark yaratamaz. Gün değişimine yakın kayıtlarda ise UTC ve yerel tarih farklı görünse bile an aynı kalabilir.",
    "en": "The values 1704067200 seconds and 1704067200000 milliseconds represent the same instant. An unexpected date in 1970 suggests checking the unit first. A timezone adjustment cannot explain a difference of decades, although it can move an event across midnight.",
    "de": "1704067200 Sekunden und 1704067200000 Millisekunden bezeichnen denselben Zeitpunkt. Erscheint unerwartet das Jahr 1970, prüfe zuerst die Einheit. Eine andere Zeitzone verschiebt einen Eintrag über Mitternacht, aber nicht um Jahrzehnte.",
    "zh": "1704067200 秒与 1704067200000 毫秒表示同一时刻。若结果意外落在 1970 年，请先核对单位。时区变化可以让记录跨过午夜，却不会产生数十年的差距。"
  },
  "qr-kod-olusturucu": {
    "tr": "Etkinlik afişindeki kodu basmadan önce bir kopyayı gerçek boyutunda yazdırın. Kodu hazırladığınız bilgisayarda açık olan bir hesap, bağlantının giriş gerektirdiğini gizleyebilir. Başka bir cihazdan oturum açmadan deneyin. İlk ekranda ziyaretçinin gerçekten ulaşmasını istediğiniz etkinlik adı ve tarihinin göründüğünü kontrol edin.",
    "en": "Print one copy at the intended size and scan it on a device where you are signed out. A signed-in preview can conceal a permission screen. Verify that the first page a visitor sees contains the right event name and date.",
    "de": "Drucke ein Exemplar in Originalgröße und scanne es auf einem Gerät ohne Anmeldung. Ein bereits geöffnetes Konto kann eine Zugangssperre verdecken. Prüfe auf der ersten sichtbaren Seite den Namen und das Datum der Veranstaltung.",
    "zh": "按海报实际尺寸打印一份，用未登录的设备扫码。已登录的预览可能掩盖权限要求。请检查访客打开的第一个页面是否显示正确的活动名称和日期。"
  },
  "cron-ifadesi-aciklayici": {
    "tr": "Her ayın 31’ine kurulu bir iş şubat ayında çalışmaz. Ayın son gününü hedefliyorsanız takvimde şubat ve nisan örneklerini ayrıca doğrulayın. Çalıştırıcınızın desteklediği ifade türüne göre son gün seçeneği değişebilir. Bir sonraki çalışmayı yalnızca ocak ayına bakarak onaylamayın.",
    "en": "A job scheduled for the 31st skips February entirely. Check February and April when you intend the last day of every month. Support for last-day expressions varies across schedulers, so a successful January run settles only one case.",
    "de": "Ein Auftrag für den 31. fällt im Februar aus. Prüfe für einen Monatsabschluss auch den April. Je nach Zeitplaner unterscheidet sich die Schreibweise für den letzten Tag. Ein erfolgreicher Lauf im Januar reicht als Nachweis nicht aus.",
    "zh": "指定每月 31 日运行的任务会跳过二月。若实际需要月末执行，请额外核对二月和四月。不同调度器支持的月末语法并不相同，一月运行成功无法证明其余月份正确。"
  },
  "exif-meta-veri-temizleyici": {
    "tr": "Konum alanı boş bir fotoğraf hâlâ çekildiği yeri gösterebilir. Arka plandaki tabelayı, camdaki yansımayı ve kargo paketinin üstündeki etiketi inceleyin. Dosyanın adı da okul veya sokak adını içeriyorsa paylaşacağınız kopyayı yeniden adlandırın. Son kontrolü özgün fotoğrafta değil, gönderilecek dosyada yapın.",
    "en": "A photo without coordinates can still reveal a location through a street sign, reflection or parcel label. Check the filename for a school or street name too. Inspect the exported copy that will actually be shared.",
    "de": "Auch ohne Koordinaten können Straßenschilder, Spiegelungen oder Paketaufkleber den Ort zeigen. Prüfe den Dateinamen auf Ortsangaben und öffne anschließend genau die exportierte Kopie, die du verschicken möchtest.",
    "zh": "即使坐标已删除，路牌、玻璃反光和快递标签仍可能暴露地点。也请检查文件名是否包含学校或街道名称。最后打开实际要发送的导出副本核对。"
  },
  "sifre-gucu-testi": {
    "tr": "Denemeyi gerçek hesap parolanızla yapmayın. Uydurma bir sözcüğün sonuna sırayla bir rakam ve aynı rakamdan beş tane ekleyin. Görünen uzunluk artarken örüntünün hâlâ kolay tarif edilebildiğine dikkat edin. Puan tablosu bu değerin başka bir hizmette kullanılıp kullanılmadığını göstermez.",
    "en": "Use invented text for the exercise. Append one digit and then five copies of it to a fictional word. Notice how length increases while the pattern remains easy to describe. The score cannot tell whether a value has already been used elsewhere.",
    "de": "Verwende einen erfundenen Testwert. Ergänze erst eine Ziffer und dann fünf Wiederholungen derselben Ziffer. Die Länge steigt, das Muster bleibt einfach. Die Anzeige kann nicht erkennen, ob ein Wert schon bei einem anderen Dienst genutzt wurde.",
    "zh": "请使用虚构内容做练习。先在虚构词后加一个数字，再把该数字重复五次。长度虽然增加，模式仍很容易描述。分数无法反映同一内容是否在其他服务中使用过。"
  },
  "curl-kod-donusturucu": {
    "tr": "Bir örneği başka bir dile çevirirken sorgu parametresinin adını ve değerini ayrı kontrol edin. “A ve B” adında tek bir arama terimiyle iki ayrı parametre aynı sorgu değildir. Dönüşümden önce adresi example.org ile değiştirin ve oturum bilgilerini kaldırın. Karşılaştırmayı ağ isteği göndermeden metin üzerinden yapabilirsiniz.",
    "en": "When translating an example, compare the names and values of query parameters separately. One search term containing an ampersand differs from two parameters. Use example.org and remove session values before comparing the two representations as plain text.",
    "de": "Vergleiche beim Übertragen eines Beispiels die Parameternamen und Werte getrennt. Ein Suchbegriff mit einem kaufmännischen Und unterscheidet sich von zwei Parametern. Nutze example.org ohne Sitzungsdaten und vergleiche die Texte ohne Netzwerkanfrage.",
    "zh": "转换示例时分别比较参数名称和参数值。含有连接符的单个搜索词与两个参数并不相同。请改用 example.org 并去除会话信息，直接对照文本即可，无需发送请求。"
  }
};

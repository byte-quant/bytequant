import type {Locale} from "./site";
import type {QuickResult} from "./agent-scenarios";

function advice(t:string,locale:Locale){
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  if(/(?:haber|bilgi|kaynak|makale|article|news|quelle|nachricht|消息|报道)/u.test(t) && /guvenilir|dogrulu|teyit|fact.check|verify|reliable|glaubwurdig|prufen|核实|可信/u.test(t) && /nasil|ne yap|how|wie |如何|怎么/u.test(t))
    return l("Önce kontrol edilebilir tek iddiayı ayır. Örneğin “fiyatlar ikiye katlandı” deniyorsa hangi ürün, hangi dönem ve hangi ölçü birimi kullanılmış?\n\n1. Haberin tarihini ve varsa düzeltme notunu oku.\n2. Bağlantıdan asıl tabloya, rapora veya tam açıklamaya git. Başlığı o metinle karşılaştır.\n3. Başka bir yayın aynı ajans metnini kopyalamış olabilir. Bağımsız veri ara. İlk kaynağa ulaşamazsan iddiayı doğrulanmış sayma.",
      "Isolate a checkable claim. If prices supposedly doubled, which product, dates and units?\n1. Check the date and corrections.\n2. Follow the link to the full report and compare its figures with the headline.\n3. Look for independent evidence. Several copies of one wire story count as one source. Mark the claim unverified if evidence is missing.",
      "Grenze eine überprüfbare Behauptung ein. Haben sich Preise verdoppelt? Für welches Produkt und welchen Zeitraum?\n1. Prüfe Datum und Korrekturen.\n2. Vergleiche die Überschrift mit der Originaltabelle.\n3. Suche unabhängige Belege. Kopien derselben Agenturmeldung sind eine Quelle. Ohne Beleg bleibt die Aussage offen.",
      "先提取能核实的主张。例如价格翻倍了，是哪件商品、哪个时间段、用的什么单位？\n1. 查看日期和更正记录。\n2. 找到原始报告，核对标题与表格。\n3. 寻找独立证据。多家转载同一稿件只能算一个来源。证据不足时保留判断。");
  if(/toplanti|randevu|meeting|appointment|termin|besprechung|会议|预约/u.test(t) && /ertelem|saatini degistir|baska bir saat|reschedul|verschieb|改期/u.test(t) && /mesaj|mail|yaz|message|write|nachricht|schreib|消息|写/u.test(t) && !/\d|yarin|bugun|tomorrow|morgen|明天/u.test(t))
    return l("Merhaba, planladığımız görüşmenin saatini değiştirmemiz mümkün mü? Size uyan iki alternatif paylaşırsanız takvimimi ona göre düzenleyebilirim. Anlayışınız için teşekkür ederim.",
      "Hello, could we move our meeting to another time? If you send two options that suit you, I can adjust my calendar. Thank you for your flexibility.",
      "Guten Tag, könnten wir unseren Termin verschieben? Wenn Sie mir zwei passende Zeiten nennen, richte ich mich gern danach. Vielen Dank für Ihr Verständnis.",
      "您好，我们可以调整一下见面时间吗？您可以发两个方便的时间，我来协调日程。谢谢您的理解。");
  if(/sohbet|konusma|conversation|gesprach|聊天/u.test(t)&&/baslat|acmak|tanistigim|start|anfang|beginnen|开场|破冰/u.test(t)&&/oner|zorlan|nasil|how|tip|wie|如何|怎么/u.test(t))
    return l("İkinizin de gördüğü bir şeyden başlamak işe yarayabilir. Örneğin bir etkinlikte “Bugün en çok hangi bölüm ilgini çekti?” diye sor. Yanıtından bir ayrıntı seç, onunla ilgili kendi fikrini de kısaca paylaş. Karşındaki kısa yanıtlar veriyorsa konuşmayı sürdürmek zorunda değilsin.",
      "Start with something you share. At an event, try “Which part interested you most?” Follow up on one detail and offer your own take. If replies stay brief, let the conversation end naturally.",
      "Knüpfe an die gemeinsame Situation an, etwa „Welcher Teil hat dich besonders interessiert?“ Greife ein Detail auf und teile deinen eigenen Eindruck. Bei knappen Antworten darf das Gespräch ausklingen.",
      "从共同经历入手，例如在活动中问“今天哪一部分最吸引你？”顺着回答中的细节，分享一点自己的看法。如果对方一直简短回应，就让谈话自然结束。");
  if(/sarj|pilim|battery|akku|电池|耗电/u.test(t) && /bitiyor|tuken|cabuk|drain|runs? out|schnell|很快|耗电快/u.test(t))
    return l("Ayarlar → Pil bölümünde son 24 saate bak. Bir uygulama çok pil harcamışsa onu ne kadar kullandığınla karşılaştır.\n\n• Ekran kapalıyken tüketim fazlaysa gereksiz arka plan etkinliğini tek tek sınırla.\n• Tüketim ekran açıkken artıyorsa parlaklığı ve ekran zaman aşımını azalt.\n• Ertesi gün benzer kullanımda tekrar ölç. Şişme veya olağandışı ısınma varsa cihazı kullanmayı ve şarj etmeyi bırakıp servise başvur.",
      "Open Settings → Battery. Compare the last 24 hours with actual screen time. For idle drain, limit one unnecessary background app at a time. For screen-on drain, reduce brightness and timeout. Compare tomorrow under similar use. Stop using and charging a swollen or unusually hot device and seek service.",
      "Prüfe unter Einstellungen → Akku den Verbrauch der letzten 24 Stunden. Bei hohem Standby-Verbrauch begrenze eine Hintergrund-App nach der anderen. Bei aktiver Nutzung senke Helligkeit und Bildschirmzeitlimit. Vergleiche morgen erneut. Bei Aufblähung oder ungewöhnlicher Hitze Nutzung und Laden stoppen und Service kontaktieren.",
      "在设置 → 电池查看过去 24 小时的用量。待机耗电就逐个限制不必要的后台应用，亮屏耗电就调低亮度并缩短息屏时间。明天在类似使用条件下对比。设备鼓包或异常发热时停止使用和充电，联系维修人员。");
  if(/aliskanli|habit|gewohnheit|习惯/u.test(t)&&/zor|surdur|devam|koru|stick|hard|maintain|schwer|beibehalt|坚持|难/u.test(t))
    return l("Yeni bir davranışın ne zaman başlayacağı belirsizse her gün yeniden karar vermen gerekir. Büyük hedef de ilk adımı gözünde büyütebilir.\n\nBir hafta boyunca kahvaltıdan sonra bir sayfa oku. Kitabı akşamdan masaya koy. Sonunda kaç sayfa okuduğundan önce kaç gün başlayabildiğine bak. En çok hangi gün aksadı ve o gün ne farklıydı?",
      "Without a clear cue you decide all over again each day. A large target can make starting costly. For a week, read one page after breakfast and leave the book on the table overnight. Count starts. What was different on the days you missed?",
      "Ohne festen Auslöser entscheidest du jeden Tag neu. Große Ziele erschweren den Anfang. Lies eine Woche lang nach dem Frühstück eine Seite und lege das Buch abends bereit. Zähle die Tage, an denen du angefangen hast. Was war an den anderen Tagen anders?",
      "缺少明确触发点，就得每天重新做决定。目标太大也会让人难以开始。试一周，每天早饭后读一页，前一晚把书放在桌上。先统计开始阅读的次数，再看看漏掉的日子有何不同。");
  if(/bitki|cicek|plant|pflanz|植物/u.test(t)&&/sula|watering|giessen|浇水/u.test(t)&&/isik|gunes|light|licht|光照/u.test(t))
    return l("Tek başına sarı yaprak teşhis için yeterli olmaz. Önce toprağı ve yeni büyümeyi karşılaştır.\n\n• Toprak günlerce ıslak, yapraklar yumuşaksa drenajı kontrol et.\n• Toprak kuru ve saksı hafifse türün su ihtiyacını kontrol et.\n• Yeni sürgünler ince, yaprak araları uzun ve gövde pencereye eğiliyorsa ışık az olabilir.\n\nBir seferde tek koşulu değiştir ve yeni çıkan yaprakları izle. Bitkinin türü ne?",
      "Yellow leaves alone are inconclusive. Check drainage if the soil stays wet for days. Dry soil and a light pot suggest checking water needs. Long, thin growth leaning toward a window suggests low light. Change one condition at a time and watch new growth. What species is it?",
      "Gelbe Blätter allein reichen nicht. Bleibt die Erde lange nass, prüfe den Wasserabzug. Bei trockener Erde und leichtem Topf prüfe den Wasserbedarf. Lange dünne Triebe Richtung Fenster deuten auf Lichtmangel. Ändere nur eine Bedingung und beobachte neue Blätter. Welche Art ist es?",
      "黄叶本身不足以判断。土壤多日潮湿要看排水，盆轻土干要核对需水量。新枝细长、节间变长且向窗倾斜可能是光照不足。每次只改变一个条件，观察新叶。是什么植物？");
  if(/sabah|morning|morgens|早晨/u.test(t)&&/kontrol listesi|checklist|checkliste|清单/u.test(t))
    return l("Akşamdan\n□ Hava durumuna göre kıyafet seç.\n□ Anahtar, kart ve çantayı kapıya bırak.\n□ Çıkış saatinden 5 dakika öncesine alarm kur.\n\nSabah\n□ Hazırlan, kahvaltı et ve su al.\n□ Telefon, anahtar ve çantanı kontrol et.",
      "Tonight\n□ Check the weather and lay out clothes.\n□ Put keys, wallet and bag by the door.\n□ Set a five-minute departure reminder.\n\nTomorrow\n□ Get ready, eat and refill your bottle.\n□ Check phone, keys and bag.",
      "Am Vorabend\n□ Wetter prüfen und Kleidung auswählen.\n□ Schlüssel, Karte und Tasche bereitlegen.\n□ Erinnerung fünf Minuten vor dem Aufbruch stellen.\n\nMorgens\n□ Fertig machen, frühstücken und Wasser mitnehmen.\n□ Handy, Schlüssel und Tasche prüfen.",
      "前一晚\n□ 看天气，备好衣服。\n□ 把钥匙、卡和包放在门边。\n□ 提前五分钟设出门提醒。\n\n早晨\n□ 洗漱、吃早饭、装水。\n□ 检查手机、钥匙和包。");
  if(/dogum gun|birthday|geburtstag|生日/u.test(t)&&/arkadas|dost|friend|freund|朋友/u.test(t)&&/mesaj|yaz|message|write|schreib|祝福|写/u.test(t)&& !/resmi|formal|komik|funny|siir|poem|lustig|幽默/u.test(t))
    return l("İyi ki doğdun! Seninle en sıradan günün bile anlatacak güzel bir hikâyesi oluyor. Bu yıl bol bol buluşalım, gülelim ve yeni anılar biriktirelim. İyi ki varsın.",
      "Happy birthday! Even an ordinary day with you turns into a story worth telling. Here’s to more long talks, terrible jokes and time together this year.",
      "Alles Gute zum Geburtstag! Mit dir wird selbst ein ganz normaler Tag zu einer Geschichte, die ich gern erzähle. Auf viele gemeinsame Stunden und noch mehr Gründe zum Lachen!",
      "生日快乐！和你在一起，连平常的一天都能变成值得回味的故事。愿新的一岁我们常见面，多欢笑，攒下更多好回忆。");
  if(/^(?:hangi (?:urunu|modeli|markayi) (?:almaliyim|secmeliyim)|what (?:product )?should i buy|was soll ich kaufen|我该买什么)$/u.test(t))
    return l("Ne satın almak istiyorsun ve yaklaşık bütçen ne kadar? İki seçenek arasında kaldıysan model adlarını ve senin için en önemli özelliği yaz.",
      "What are you buying and what is your budget? If you have a shortlist, send the models and the feature you care about most.",
      "Was möchtest du kaufen und wie hoch ist dein Budget? Nenne gern die Modelle und dein wichtigstes Kriterium.",
      "你想买什么，预算是多少？如果有候选型号，也请说说最看重的功能。");
  if(/(?:adimi|ismimi|my name|meinen namen|我的名字)/u.test(t)&&/soylemedi|vermedi|never told|haven.t told|nicht gesagt|没告诉/u.test(t))
    return l("Hayır. Bu sohbette paylaşmadığın adını güvenilir biçimde bilemem. Adını vermeden de devam edebiliriz.",
      "No. I can’t reliably know a name you haven’t shared here. We can continue without it.",
      "Nein. Einen hier nicht genannten Namen kann ich nicht zuverlässig kennen. Wir können ohne Namen fortfahren.",
      "不能。我无法可靠地知道你没有在这里提供的姓名。我们可以不使用姓名继续聊。");
}

export function practicalTips(t:string,locale:Locale):QuickResult|undefined{
  if(t.length>145 || /https|pdf|json|csv|dosya|tablo|grafik|cevir|translate|code|kodla|bugun|today|heute|今天/u.test(t))return;
  const answer=advice(t,locale);
  if(answer)return {answer};
}

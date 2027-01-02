import type {Locale} from "./site";
import type {QuickResult} from "./agent-scenarios";

function advice(t:string,locale:Locale){
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  if(/makine ogrenme|machine learning|maschinelles lernen|机器学习/u.test(t)&&/yapay zeka|artificial intelligence|\bai\b|kunstliche intelligenz|\bki\b|人工智能/u.test(t)&&/ayni|fark|karsilastir|difference|same|compare|unterschied|gleich|区别|一样/u.test(t))
    return l("Yapay zekâ, akıl yürütme ve tahmin gibi işleri yapan sistemlerin genel adı. Makine öğrenmesi bunun içinde, örneklerden örüntü öğrenen yöntemlerdir. Bir satranç programı önceden yazılmış kurallarla hamle arayabilir. Geçmiş oyunlardan hangi konumların avantajlı olduğunu öğrenirse makine öğrenmesi de kullanır.",
      "Artificial intelligence covers systems for tasks such as reasoning and prediction. Machine learning is a subset that learns patterns from examples. A chess program can search moves using rules alone or also learn how to evaluate positions from past games.",
      "KI umfasst unter anderem Schlussfolgern und Vorhersagen. Maschinelles Lernen ist ein Teil davon und lernt Muster aus Beispielen. Ein Schachprogramm kann Züge anhand fester Regeln suchen und zusätzlich die Bewertung von Stellungen aus Partien lernen.",
      "人工智能涵盖推理、预测等任务。机器学习是其中从样本学习规律的分支。棋类程序可按规则搜索走法，也可以通过以往棋局学习评估局面。");
  if(/sunum|presentation|vortrag|演讲/u.test(t)&&/stres|heyecan|gergin|nerv|kaygi|angst|紧张/u.test(t))
    return l("Sunumdan önce sadece ilk iki cümleyi yüksek sesle prova et. Her slayda bir anahtar sözcük yaz. Başlarken bir kişiye bakıp ilk cümleden sonra nefes alacak kadar dur. Takılırsan anahtar sözcüğe dön ve son fikri bir örnekle anlat.",
      "Rehearse your first two sentences aloud. Keep one cue per slide. Look at one person and pause after the opening line. If you lose your place, return to the cue and explain the last point with an example.",
      "Die ersten zwei Sätze laut üben. Pro Folie ein Stichwort behalten, eine Person ansehen und nach dem ersten Satz kurz pausieren. Falls du stockst, kehre zum Stichwort zurück und gib ein Beispiel.",
      "大声练习开头两句。每页只留一个提示词。先看着一位听众，第一句说完停一下。忘词时根据提示词举例说明上一点。");
  if(/gorsel studyo|design studio|bildstudio|视觉工作室/u.test(t)&&/nerede|nasil ac|where|how (?:to|do)|wo |wie |在哪|怎么打开/u.test(t))return l(
    "Yeni sohbette yazı alanının altındaki Görsel Stüdyo’ya dokun. Sohbetin açıksa menüden de açabilirsin. Bir afiş taslağı için mesaj alanına başlığı ve istediğin ölçüyü yaz.",
    "Select Design Studio below the composer in a new chat, or open it from the menu during a chat. For a poster draft, describe the title and size in the composer.",
    "Öffne das Bildstudio unter dem Eingabefeld eines neuen Chats oder über das Menü. Für einen Plakatentwurf gib Titel und Größe im Chat an.",
    "在新对话输入框下方选择视觉工作室，也可以在对话中通过菜单打开。要生成海报草稿，请输入标题和尺寸。");
  if(/tesekkur|thank.you|dankes|感谢/u.test(t)&&/mesaj|mektup|notu|message|note|brief|nachricht|信|短信/u.test(t)&&/ogretmen|hoca|teacher|lehrer|老师/u.test(t))
    return l("Sevgili öğretmenim, takıldığım yerlerde cevabı hemen söylemek yerine bana doğru soruları sormayı öğrettiniz. Artık zor bir şeyle karşılaştığımda nereden başlayacağımı biliyorum. Sabrınız ve emeğiniz için teşekkür ederim.",
    "Dear teacher, you helped me find a place to start even when a problem felt impossible. Thank you for giving me the time and confidence to work through it myself.",
    "Vielen Dank, dass Sie mir gezeigt haben, wie ich auch bei schwierigen Aufgaben einen Anfang finde. Ihre Geduld hat mir das Vertrauen gegeben, selbst nach Lösungen zu suchen.",
    "老师，谢谢您总在我遇到困难时耐心引导我思考。现在面对难题，我也知道从哪里开始了。感谢您的耐心和鼓励！");
  if(locale==="tr"){
    if(/^her ?sey (?:nasil yazilir|ayri mi|bitisik mi)/u.test(t))return "“Her şey” ayrı yazılır. Örneğin “Yolculuk için her şey hazır.” Aynı şekilde “bir şey” ve “çok şey” de ayrı yazılır.";
    if(/baglac.*\bde\b.*yaz|de baglaci/u.test(t))return "Bağlaç olan “de” veya “da” ayrı yazılır. “Ben de geldim” cümlesinde “de”yi çıkarınca “Ben geldim” kalır. Yer bildiren ekte ise kelimeye bitişir. “Evde kaldım” örneğinde “evde” tek kelimedir.";
    if(/(?:ilk yaz[iy]|yazi(?:yi)? ilk).*(?:kim|uygarlik)/u.test(t))return "Bilinen en eski yazı örnekleri arasında MÖ 4. binyılın sonlarında Güney Mezopotamya’da, Uruk çevresinde kullanılan işaretler var. Sümerlerle ilişkilendirilen bu kayıtlar çivi yazısına dönüştü. Yazıyı tek bir kişinin bulduğuna dair kanıt yok.";
    if(/tasini(?:rken|yorum)|tasinma|yeni eve (?:gec|tas)/u.test(t)&&/liste|sirala|yap|plan|hazir/u.test(t))return "1. Tarihi ve nakliyeyi kesinleştir. Asansör ve park erişimini kontrol et.\n2. Abonelikleri ve adres bildirimini planla. Kolileri oda ve önceliğe göre işaretle.\n3. Anahtar, evrak, şarj aleti ve ilk gece eşyalarını ayrı çantaya koy.\n4. Çıkarken sayaçları ve evin durumunu fotoğraflayıp anahtar teslimini kayda al.";
    if(/is basvuru|is ilani/u.test(t)&&/on ?yazi/u.test(t))return "Merhaba,\n\n[Pozisyon] ilanınızda yer alan [sorumluluk] için başvuruyorum. [Proje] sırasında [yaptığın iş] sayesinde [ölçülebilir sonuç] elde ettim. Bu deneyimi ekibinizin [somut hedef] çalışmasına nasıl taşıyabileceğimi görüşmek isterim.\n\nZaman ayırdığınız için teşekkür ederim.\n[Adın]";
  }
  if(/yazi yaz|hikaye|siir|write a|poem|schreib|故事|消息/u.test(t))return;
  if(/(?:telefon|phone|handy|手机)/u.test(t)&&/suya|islandi|wet|water|wasser|nass|进水|落水/u.test(t))
    return l("Güvenliyse şarj kablosunu çıkar, telefonu kapat. Kılıfı çıkarıp dışını kurula, bağlantı yuvası aşağıda, havadar bir yerde beklet. Isı, basınçlı hava veya pirinç kullanma. Tam kurumadan şarj etme. Tuzlu su veya ısınma varsa servise danış.",
      "If safe, unplug it and power down. Remove the case, wipe the outside and let it air dry with ports down. Avoid heat, compressed air and rice. Charge only when fully dry. Seek service for saltwater exposure or heating.",
      "Wenn gefahrlos möglich, Kabel abziehen und ausschalten. Hülle abnehmen, außen trocknen und Anschlüsse nach unten auslüften. Keine Hitze, Druckluft oder Reis. Erst völlig trocken laden. Bei Salzwasser oder Überhitzung zum Service.",
      "安全时拔掉充电线并关机。取下保护壳，擦干表面，接口向下通风晾干。不要加热、吹压缩空气或放进米里。完全干燥后再充电。接触海水或发热请送修。");
  if(/telefon|phone|handy|手机/u.test(t)&&/depolama|yer kalma|storage|speicher|存储|空间不足/u.test(t))
    return l("Ayarlar → Depolama bölümünü boyuta göre sırala. Önce tekrar indirilebilen çevrimdışı videoları ve kullanılmayan uygulamaları kaldır. Fotoğrafları silmeden önce yedeğini başka bir cihazdan aç. Eşitlenen klasördeki silme işlemi diğer cihazlara da yansıyabilir.",
      "Sort by size in Settings → Storage. Remove replaceable downloads and unused apps first. Open backed-up photos on another device before deleting anything. Deletions may sync to other devices.",
      "Unter Einstellungen → Speicher nach Größe sortieren. Zuerst ersetzbare Downloads und unbenutzte Apps entfernen. Fotosicherung an einem anderen Gerät prüfen. Löschungen können synchronisiert werden.",
      "在设置的存储页面按大小排序，先清理可重新下载的离线视频和闲置应用。删除照片前在另一台设备打开备份。删除操作可能同步。");
  if(/laptop|dizustu|bilgisayar|notebook|电脑/u.test(t)&&/isiniyor|isinma|overheat|too hot|heiss|过热|发烫/u.test(t))
    return l("Cihazı sert, düz zemine al ve hava çıkışlarını açık tut. Görev yöneticisinde boşta işlemciyi meşgul eden uygulamayı kontrol et. Kapanma, yanık kokusu veya pilde şişme olursa kullanımı durdurup servise götür.",
    "Use a hard, flat surface with clear vents. Check for high CPU use at idle in Task Manager. Stop using the device and seek service after thermal shutdown, burning smells or battery swelling.",
    "Auf eine feste, ebene Fläche stellen, Lüftung freihalten. CPU-Last im Leerlauf prüfen. Bei Abschaltung, Brandgeruch oder aufgeblähtem Akku ausschalten und prüfen lassen.",
    "放在平整硬桌面，保持通风。检查空闲时占用处理器的程序。出现过热关机、焦味或电池鼓包时停用并送修。");
  if(/\bqwen|本地模型/u.test(t)&&/yavas|gec |hizlan|slow|speed|langsam|schneller|慢|提速/u.test(t))
    return l("İndirme tamamlandıysa beklemenin büyük bölümü sözcükleri cihazında üretmekten kaynaklanır. Üstteki model menüsünde donanım destekli WebGPU varsa onu dene. CPU’da 0,8B seçip kısa yanıt iste. Yeni sohbet eski bağlamı okumak için geçen süreyi azaltır.",
    "After download, generating tokens on your device takes most of the time. In the top model menu try hardware WebGPU if available. On CPU use 0.8B and ask for a brief reply. A new conversation reduces context processing.",
    "Nach dem Download kostet die lokale Texterzeugung Zeit. Im Modellmenü wenn möglich Hardware-WebGPU wählen. Auf CPU 0,8B nutzen und kurz antworten lassen. Ein neuer Chat verkürzt die Kontextverarbeitung.",
    "下载后主要耗时在本机逐步生成文字。顶部模型菜单中如有硬件 WebGPU 可优先使用。CPU 可选 0.8B 并要求简答。新会话可减少上下文处理时间。");
  if(/yedekle|back up|backup|datensicherung|备份/u.test(t)&&/veri|dosya|foto|data|file|photo|datei|daten|文件|数据|照片/u.test(t))
    return l("Önemli verinin aslıyla birlikte üç kopyasını, iki farklı ortamda tut. Bir kopya farklı yerde ve tercihen şifreli olsun. Otomatik yedeklemeyi ayarla. Sonra bir dosyayı farklı klasöre geri yükleyerek açıldığını doğrula.",
    "Keep three copies including the original on two types of storage. Keep one off-site, preferably encrypted. Schedule backups and test restoring a file to a different folder.",
    "Drei Kopien einschließlich Original auf zwei Medien halten. Eine Kopie getrennt und möglichst verschlüsselt lagern. Automatisieren und eine Datei testweise in einem anderen Ordner wiederherstellen.",
    "含原件共留三份，分布在两种介质上，一份异地加密保存。设定自动备份，再试着将文件恢复到其他目录并打开。");
  if(/iki (?:adim|asama)|cift asama|two.factor|two.step|zwei.faktor|双重验证|两步验证/u.test(t)&&/ne(dir)?\b|nasil|what|how|was |wie |什么|如何/u.test(t))
    return l("İki faktörlü doğrulama, parola bilinse bile kayıtlı cihaz gibi ikinci bir kanıt ister. Hizmetin güvenlik menüsünden bir doğrulayıcı uygulama veya güvenlik anahtarı ekle. Kurtarma kodlarını ayrı ve güvenli sakla. Giriş kodunu kimseyle paylaşma.",
    "Two-factor authentication requires a separate proof such as a registered device even if someone knows your password. Add an authenticator or security key in security settings. Store recovery codes separately and never share sign-in codes.",
    "Zwei Faktoren verlangen neben dem Passwort einen zweiten Nachweis. In den Sicherheitseinstellungen eine Authenticator-App oder einen Sicherheitsschlüssel hinzufügen. Wiederherstellungscodes getrennt sichern und Anmeldecodes geheim halten.",
    "双因素验证除密码外还需另一种证明，例如已登记的设备。在安全设置中添加验证器或安全密钥，单独保存恢复码，不向他人提供验证码。");
  if(/pil|batter|akku|电池/u.test(t)&&/nereye|atik|atabil|geri donus|discard|dispose|recycl|entsorg|回收/u.test(t))
    return l("Atık pilleri belediyenin veya mağazaların pil toplama noktalarına götür. Özellikle lityum ve 9 V pillerin uçlarını ayrı ayrı bantla. Şişmiş veya sızdıran pil için normal kutuyu kullanmadan önce yerel atık biriminden talimat al.",
    "Take used batteries to a local collection point. Insulate terminals individually, especially lithium and 9 V batteries. Ask the waste service about swollen or leaking cells before using a standard box.",
    "Altbatterien zur Sammelstelle bringen. Pole einzeln abkleben, besonders bei Lithium- und 9-V-Batterien. Bei beschädigten Zellen die Entsorgungsstelle fragen.",
    "交给当地电池回收点。锂电池和9伏电池尤其要分别绝缘端子。鼓包或漏液先咨询回收部门。");
  if(/elektrik|electricity|strom|电费|用电/u.test(t)&&/tasarruf|azalt|sav[eı]|reduc|spar|senk|节约|省电/u.test(t))
    return l("Faturadaki kWh değerini gün sayısına böl ve haftalık tüketimle karşılaştır. Isıtma, soğutma ve sıcak suyu kontrol et. Makineleri tam dolu ve uygunsa eko programda çalıştır. Örneğin 1 kW gücündeki bir cihaz günde yarım saat daha az çalışırsa 30 günde 15 kWh tasarruf edilir.",
    "Divide billed kWh by days for a baseline. Check heating, cooling and hot water first. Run full loads on eco where suitable. Running a 1 kW appliance half an hour less daily saves 15 kWh in 30 days.",
    "Verbrauch in kWh durch Abrechnungstage teilen. Heizung, Kühlung und Warmwasser prüfen. Volle Maschinen im Eco-Programm nutzen. Täglich eine halbe Stunde weniger bei 1 kW spart 15 kWh in 30 Tagen.",
    "账单电量除以天数作为基准，先查空调、取暖和热水。洗衣机满载时用节能模式。1千瓦电器每天少用半小时，30天可省15度电。");
  if(/pilav|rice\b|reis\b|米饭/u.test(t)&&/disarida|oda sicak|gece kald|overnight|room temperature|uber nacht|zimmer|室温|隔夜/u.test(t))
    return l("Pişmiş pilav gece boyunca oda sıcaklığında kaldıysa at. Tadına bakarak kontrol etme. Bacillus cereus kaynaklı bazı toksinler yeniden ısıtmayla giderilemeyebilir. Artan pilavı sığ kaplarda hızlıca soğutup buzdolabına al.",
    "Discard cooked rice left at room temperature overnight. Do not taste-test it. Reheating may leave toxins made by Bacillus cereus. Cool leftovers quickly in shallow containers and refrigerate.",
    "Reis, der über Nacht bei Raumtemperatur stand, entsorgen. Nicht probieren. Erhitzen entfernt manche Toxine von Bacillus cereus nicht zuverlässig. Reste flach verteilt rasch kühlen.",
    "熟米饭在室温放了一夜应丢弃，不要尝。重新加热可能无法去除蜡样芽孢杆菌产生的毒素。剩米饭应用浅容器快速冷却并冷藏。");
  if(/bal[iı][kg]|fish|fisch|鱼/u.test(t)&&/coz|defrost|thaw|auftau|解冻/u.test(t))
    return l("Ambalajdaki çözündürme talimatını izle. Vakumlu balığı çözündürmeden önce vakumlu ambalajdan çıkar. Sızıntıyı tutan kapta buzdolabının alt rafında çözdür. Tezgahta bekletme. Hız gerekiyorsa sızdırmaz bir poşette soğuk suda çözdürüp hemen pişir.",
    "Follow the label. Remove fish from vacuum packaging before thawing. Thaw in a tray on the lowest shelf of the fridge. For faster thawing use a leakproof bag in cold water and cook immediately.",
    "Packungshinweise beachten. Fisch vor dem Auftauen aus der Vakuumverpackung nehmen. In einer Schale unten im Kühlschrank auftauen. Alternativ im dichten Beutel in kaltem Wasser auftauen und sofort garen.",
    "遵循包装说明，解冻前取出真空包装中的鱼。放进托盘在冰箱冷藏室下层解冻；需要加快时换防漏袋用冷水解冻，随后立即烹调。");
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
    return l("İyi ki doğdun! Seninle en sıradan günün bile anlatacak güzel bir hikâyesi oluyor. Yeni yaşında bol bol buluşalım, gülelim ve yeni anılar biriktirelim. İyi ki varsın.",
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

import { fold } from "./search-text";
import type { Locale } from "./site";

type Entry = [RegExp,string,string,string,string];
// Match a complete question after removing a short, explicit question frame.
// A keyword inside a document, negation or a different question is not enough.
const explanations: Entry[] = [
  [/^(?:gunes (?:gece(?:leri)? (?:nereye (?:gider|gidiyor)|neden (?:yok|gorunmez))|neden (?:dogar|batar))|gece (?:ve )?gunduz nasil olusur|where does the sun go at night|why does the sun (?:set|rise)|what causes day and night|wohin geht die sonne nachts|wie entstehen tag und nacht|晚上太阳去哪了|为什么会有昼夜)$/u,
    "Gece olduğunda Güneş hâlâ ışık saçıyor. Dünya kendi ekseni etrafında döndükçe bulunduğun yer Güneş’e dönük taraftan karanlık tarafa geçiyor. Bir lambanın karşısında topu çevirirsen üzerindeki bir noktanın sırayla aydınlanıp karardığını görebilirsin.",
    "The Sun still shines at night. As Earth spins, your part of the planet turns away from the Sun. Rotate a ball in front of a lamp and watch one spot move into shadow and back into light.",
    "Die Sonne scheint auch nachts. Durch die Erdrotation dreht sich dein Standort von der Sonne weg. Drehe einen Ball vor einer Lampe und beobachte, wie ein Punkt in den Schatten und zurück ins Licht wandert.",
    "夜晚太阳仍然在发光。地球自转使你所在的地方转到背光的一面。把球放在灯前转动，就能看到球上的一个点轮流进入阴影和亮处。"],
  [/^(?:dunya kac yasinda|dunyanin yasi|how old is (?:the )?earth|wie alt ist die erde|地球有多老|地球多少岁|地球的年龄)$/,
    "Dünya yaklaşık 4,54 milyar yaşında. Bu tahmin, göktaşları ile Dünya’daki çok eski minerallerin tarihlendirilmesine dayanır.",
    "Earth is about 4.54 billion years old. The estimate draws on dating meteorites and ancient minerals on Earth.",
    "Die Erde ist etwa 4,54 Milliarden Jahre alt. Die Schätzung beruht auf der Datierung von Meteoriten und uralten Mineralen.",
    "地球约有 45.4 亿年历史。这个估计来自对陨石和地球古老矿物的测年。"],
  [/^(?:yagmur nasil (?:olusur|yagar)|neden yagmur yagar|how (?:does rain form|is rain formed)|why does it rain|wie entsteht regen|warum regnet es|雨是怎么形成的|为什么会下雨|为什么下雨)$/,
    "Nemli hava yükselirken soğur. Su buharı küçük parçacıkların üzerinde yoğunlaşır. Damlalar birleşip hava akımlarının taşıyamayacağı kadar büyüyünce yağmur olarak düşer.",
    "Rising moist air cools. Water vapour condenses on tiny particles. Droplets merge and fall as rain when rising air can no longer support them.",
    "Feuchte Luft kühlt beim Aufsteigen ab. Wasserdampf kondensiert an kleinen Teilchen. Die Tropfen vereinigen sich und fallen, sobald die Luft sie nicht mehr tragen kann.",
    "潮湿空气上升时冷却，水汽在细小颗粒上凝结。水滴逐渐合并，重到上升气流托不住时就落成雨。"],
  [/^(?:su neden donar|su kac derecede donar|why does water freeze|when does water freeze|warum gefriert wasser|wann gefriert wasser|水为什么会结冰|水几度结冰)$/,
    "Saf su normal atmosfer basıncında yaklaşık 0 °C’de donar. Isı kaybettikçe moleküller düzenli bir buz kristali oluşturur. Çözünmüş tuz donma sıcaklığını düşürür.",
    "Pure water freezes at about 0 °C at normal atmospheric pressure. As it loses heat the molecules form ordered ice crystals. Dissolved salt lowers the freezing point.",
    "Reines Wasser gefriert bei Normaldruck bei etwa 0 °C. Beim Abkühlen bilden die Moleküle geordnete Eiskristalle. Gelöstes Salz senkt den Gefrierpunkt.",
    "标准大气压下，纯水的凝固点约为 0 °C。失去热量时，水分子排列成有序的冰晶。溶解的盐会降低凝固点。"],
  [/^(?:mevsimler nasil olusur|neden mevsimler var|what causes (?:the )?seasons|why do we have seasons|wie entstehen (?:die )?jahreszeiten|为什么有四季|四季是怎么形成的)$/,
    "Dünya’nın ekseni yaklaşık 23,4° eğiktir. Güneş’e dönük yarımküre daha uzun süre ve daha dik açıyla ışık alır. O yarımkürede yazken diğerinde kış olur.",
    "Earth’s axis tilts about 23.4°. The hemisphere tilted toward the Sun gets longer days and more direct light. Its summer coincides with winter on the other side.",
    "Die Erdachse ist um etwa 23,4° geneigt. Die zur Sonne geneigte Halbkugel hat längere Tage und steiler einfallendes Licht. Dort ist Sommer, auf der anderen Winter.",
    "地轴倾斜约 23.4°。朝向太阳的半球白昼较长、阳光较直射，迎来夏季，此时另一半球是冬季。"],
  [/^(?:evren|universe|universum|宇宙)$/,
    "Evren, uzay ve zamanla birlikte tüm madde ve enerjiyi kapsar. Gözlemlenebilir evren, ışığı bize ulaşabilen bölümdür.",
    "The universe includes space, time, matter and energy. The observable universe is the part whose light has had time to reach us.",
    "Das Universum umfasst Raum, Zeit, Materie und Energie. Beobachtbar ist der Teil, dessen Licht uns erreichen konnte.",
    "宇宙包含空间、时间以及所有物质和能量。可观测宇宙是其中光已有时间到达我们的部分。"],
  [/^(?:daire(?:nin)? alani|area of (?:a )?circle|kreisflache|flache eines kreises|圆的面积|圆面积)$/,
    "Alan = π × yarıçap². Çapı biliyorsanız önce ikiye bölün. 10 cm çap için yarıçap 5 cm, alan yaklaşık 78,54 cm².",
    "Area = π × radius². Halve the diameter first. A diameter of 10 cm gives a radius of 5 cm and an area of about 78.54 cm².",
    "Fläche = π × Radius². Halbiere zuerst den Durchmesser. Bei 10 cm Durchmesser ist der Radius 5 cm und die Fläche etwa 78,54 cm².",
    "圆面积 = π × 半径²。直径先除以 2。直径 10 厘米时半径为 5 厘米，面积约 78.54 平方厘米。"],
  [/^(?:ucgen(?:in)? alani|area of (?:a )?triangle|dreiecksflache|flache eines dreiecks|三角形面积|三角形的面积)$/,
    "Tabanı o tabana dik yükseklikle çarpıp ikiye bölün. Taban 8 cm ve yükseklik 3 cm ise alan 12 cm².",
    "Multiply the base by the perpendicular height, then divide by two. An 8 cm base and 3 cm height give 12 cm².",
    "Grundseite mal senkrechte Höhe geteilt durch zwei. Bei 8 cm Grundseite und 3 cm Höhe sind das 12 cm².",
    "底边乘对应的垂直高度，再除以二。底 8 厘米、高 3 厘米，面积为 12 平方厘米。"],
  [/^(?:asal sayi|prime number|primzahl|素数|质数)$/,
    "Asal sayı, yalnız 1’e ve kendisine tam bölünen, 1’den büyük doğal sayıdır. 2 tek çift asal sayıdır. 1’in yalnız bir pozitif böleni vardır.",
    "A prime is a whole number greater than 1 with exactly two positive divisors, 1 and itself. The only even prime is 2.",
    "Eine Primzahl ist eine natürliche Zahl größer als 1 mit genau zwei positiven Teilern, 1 und sich selbst. Die einzige gerade Primzahl ist 2.",
    "质数是大于 1 且正因数只有 1 和自身的整数。唯一的偶质数是 2。"],
  [/^(?:ph|ph degeri|ph value|ph-wert|ph值)$/,
    "pH bir çözeltinin asitliğini gösterir. 25 °C’de saf suyun pH’ı yaklaşık 7’dir. pH 5’te hidrojen iyonu etkinliği pH 6’dakinin on katıdır.",
    "pH describes acidity. Pure water is near pH 7 at 25 °C. Hydrogen ion activity at pH 5 is ten times that at pH 6.",
    "Der pH-Wert beschreibt den Säuregrad. Reines Wasser liegt bei 25 °C nahe pH 7. Bei pH 5 ist die Wasserstoffionenaktivität zehnmal so hoch wie bei pH 6.",
    "pH 描述酸碱程度。25 °C 时纯水的 pH 约为 7。pH 5 时氢离子活度是 pH 6 时的十倍。"],
  [/^(?:molekul|molecule|分子)$/,
    "Molekül, kimyasal bağlarla bir arada duran iki veya daha fazla atomdan oluşur. Bir H₂O molekülünde iki hidrojen ve bir oksijen atomu vardır.",
    "A molecule is a group of two or more chemically bonded atoms. One H₂O molecule has two hydrogen atoms and one oxygen atom.",
    "Ein Molekül besteht aus mindestens zwei chemisch verbundenen Atomen. H₂O enthält zwei Wasserstoffatome und ein Sauerstoffatom.",
    "分子由两个或更多以化学键结合的原子组成。一个 H₂O 分子含两个氢原子和一个氧原子。"],
  [/^(?:elektrik akimi|electric current|elektrischer strom|电流)$/,
    "Akım, bir noktadan birim zamanda geçen elektrik yüküdür. 6 coulomb yük 3 saniyede geçerse ortalama akım 6 ÷ 3 = 2 amperdir.",
    "Current is the rate of flow of electric charge. Six coulombs passing in three seconds give an average current of 6 ÷ 3 = 2 amperes.",
    "Stromstärke ist die Ladung pro Zeit. Fließen in drei Sekunden sechs Coulomb, beträgt der mittlere Strom 6 ÷ 3 = 2 Ampere.",
    "电流表示单位时间通过的电荷量。3 秒内通过 6 库仑，平均电流为 6 ÷ 3 = 2 安培。"],
  [/^(?:bilgisayarim (?:cok )?yavas(?:ladi)?(?: ne yapabilirim)?|my computer is slow|how (?:do i|can i) speed up my computer|mein (?:computer|pc) ist langsam|电脑很慢怎么办|电脑很卡怎么办)$/,
    "Önce çalışmanı kaydet. Görev yöneticisinde işlemci, bellek ve disk sütunlarını sırayla kontrol et. Kullanmadığın uygulamaları kapatıp aynı işi yeniden dene. Yalnız tarayıcı yavaşsa uzantısız bir pencerede karşılaştır.",
    "Save your work. Check CPU, memory and disk usage in the system monitor. Close unused apps and repeat the slow task. If only the browser lags, compare a window with extensions disabled.",
    "Speichere deine Arbeit. Prüfe CPU, Arbeitsspeicher und Datenträger im Systemmonitor. Schließe ungenutzte Apps und teste erneut. Ist nur der Browser langsam, vergleiche mit einem Fenster ohne Erweiterungen.",
    "先保存工作。在系统监视器查看处理器、内存和磁盘占用。关闭闲置应用后重试。若只有浏览器慢，可用停用扩展的窗口对比。"],
  [/^(?:(?:bir )?(?:alisveris|market) listesi(?: hazirla| yap| olustur)?|(?:(?:make|write|create) (?:me )?a )?(?:grocery|shopping) list|(?:erstelle (?:mir )?eine )?einkaufsliste|(?:帮我)?(?:写|列)?(?:一份)?购物清单)$/,
    "İki kişilik iki kahvaltı için örnek liste\n• 4 yumurta, 1 ekmek\n• 2 domates, 1 salatalık\n• 200 g peynir, 4 porsiyon meyve\nEvde olanları çıkarıp beslenme tercihine göre değiştir.",
    "Two breakfasts for two people\n• 4 eggs and a loaf of bread\n• 2 tomatoes and a cucumber\n• 200 g cheese and 4 servings of fruit\nCheck your pantry and adapt for dietary needs.",
    "Zweimal Frühstück für zwei Personen\n• 4 Eier und ein Brot\n• 2 Tomaten und eine Gurke\n• 200 g Käse und 4 Portionen Obst\nPrüfe die Vorräte und passe die Liste an.",
    "两人两顿早餐的示例清单\n• 鸡蛋 4 个、面包 1 条\n• 番茄 2 个、黄瓜 1 根\n• 奶酪 200 克、水果 4 份\n根据家里库存和饮食偏好调整。"],
  [/^(?:(?:bana )?(?:bir )?yemek tarifi(?: ver)?|(?:give me )?a simple recipe|(?:ein )?einfaches rezept|简单食谱|给我一个简单的食谱)$/,
    "İki kişilik domatesli makarna için 160 g makarnayı paketteki süreye göre haşla. İki rendelenmiş domatesi bir kaşık zeytinyağında 6–8 dakika pişir. Makarnayı süzüp birkaç kaşık pişirme suyuyla sosa kat.",
    "Tomato pasta for two. Cook 160 g of pasta according to its package. Simmer two grated tomatoes in a spoonful of olive oil for 6–8 minutes. Toss with the drained pasta and a little cooking water.",
    "Tomatennudeln für zwei. Koche 160 g Nudeln nach Packungsangabe. Dünste zwei geriebene Tomaten mit einem Löffel Olivenöl 6–8 Minuten. Vermische alles mit etwas Nudelwasser.",
    "两人份番茄意面。按包装说明煮 160 克意面。将两个番茄擦碎，加一勺橄榄油煮 6 至 8 分钟。拌入沥干的面和少量煮面水。"]
];

export function topicAnswer(input:string,lang:Locale) {
  if (input.length>160 || /[\n:]/u.test(input)) return;
  const text=fold(input.trim()).replace(/\s+/gu," ").replace(/[.!?。？！]+$/u,"")
    .replace(/^(?:lutfen |please |bitte |请问|请)/u,"")
    .replace(/^(?:bana |what(?:'s| is) (?:the |an? )?|explain (?:the |an? )?|was ist (?:ein(?:e)? |der |die |das )?|erklare (?:mir )?(?:den |das |die )?|什么是)/u,"")
    .replace(/(?: nedir| ne demek| nasil hesaplanir| anlat| acikla|是什么|怎么计算|怎么算)$/u,"");
  return explanations.find(([pattern])=>pattern.test(text))?.[({tr:1,en:2,de:3,zh:4} as const)[lang]];
}

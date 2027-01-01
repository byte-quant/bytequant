import type {Locale} from "./site";
import type {QuickResult} from "./agent-scenarios";

// Each concept needs both a subject and a relation. Interpret examples and
// simplification as edits only while the immediately preceding subject is clear.
type Text=[string,string,string,string];
type Concept=[RegExp,RegExp,Text,Text];
const concepts:Concept[]=[
  [/meyve|\bmuz\b|\belma\b|fruit|banana|obst|frucht|banane|水果|香蕉/u,/tatlan|tatli|sweet|suss|变甜/u,
    ["Olgunlaşırken birçok meyvede enzimler nişastayı daha küçük, tatlı şekerlere ayırır. Asit miktarının düşmesi de tatlılığı daha belirgin kılabilir.",
     "In many ripening fruits, enzymes break starch into smaller sugars that taste sweet. Falling acidity can also make sweetness stand out.",
     "Bei vielen Früchten bauen Enzyme während der Reifung Stärke zu Zucker ab. Wenn gleichzeitig der Säuregehalt sinkt, schmeckt die Frucht noch süßer.",
     "很多水果成熟时，酶会把淀粉分解成有甜味的糖。酸度降低也会让甜味更明显。"],
    ["Yeşil muzla sarı muzu karşılaştır. Bu değişimin büyüklüğü meyve türüne bağlıdır.","Compare a green banana with a yellow one. The amount of change depends on the fruit.","Vergleiche eine grüne mit einer gelben Banane. Der Effekt hängt von der Obstart ab.","可以对比青香蕉和黄香蕉。变化幅度因水果种类而异。"]],
  [/gemi|tekne|ship\b|ships\b|boat|schiff|boot\b|轮船|船只|钢船/u,/yuz|batm|kaldirma kuvvet|float|sink|schwimm|untergeh|auftrieb|浮|不沉/u,
    ["Gövdenin suya batan kısmı suyu yerinden eder. Bu suyun ağırlığı kadar bir kaldırma kuvveti oluşur. İçi boş gövde, gemi tamamen batmadan önce kendi ağırlığı kadar suyu yerinden edebilir.",
     "The submerged hull displaces water. The water pushes up with a force equal to the weight of the displaced water. A hollow hull can displace its own weight of water before it is fully submerged.",
     "Der Rumpf verdrängt Wasser. Die Auftriebskraft entspricht dem Gewicht des verdrängten Wassers. Durch den Hohlraum kann selbst ein Schiff aus Stahl genug Wasser verdrängen, bevor es ganz eintaucht.",
     "船体浸入水中会排开水，浮力等于排开的水所受的重力。中空船体让钢船在完全没入水中之前就能排开足够多的水。"],
    ["Aynı miktar oyun hamurunu önce top, sonra içi boş bir kayık biçiminde dene.","Try the same piece of clay as a ball and then as a hollow boat.","Forme ein Stück Knete erst zu einer Kugel, dann zu einem hohlen Boot.","试着把同一块橡皮泥先搓成球，再捏成小船。"]],
  [/kulak|kulag|\bear(?:s)?\b|ohr|耳朵|耳压/u,/ucak|ucus|irtifa|inis|kalkis|airplane|flight|flying|landing|altitude|flug|landung|fliegen|飞机|起飞|降落/u,
    ["Uçak yükselirken veya alçalırken kabin basıncı değişir. Orta kulaktaki hava basıncı hemen eşitlenmezse kulak zarının iki yanında fark oluşur.",
     "Cabin pressure changes during climb and descent. If the air pressure in the middle ear lags behind, a pressure difference builds across the eardrum.",
     "Beim Steigflug und im Sinkflug ändert sich der Kabinendruck. Der Druck im Mittelohr passt sich manchmal langsamer an. Dann entsteht ein Druckunterschied am Trommelfell.",
     "飞机起降时，客舱气压变化，中耳的气压有时跟不上，鼓膜两侧就出现压力差。"],
    ["Yutkununca östaki borusu kısa süre açılabilir. Duyduğun çıt sesi basıncın eşitlenmesine eşlik edebilir.","When you swallow, the Eustachian tube can briefly open. The pop can be the sound of the pressure equalizing.","Beim Schlucken öffnet sich die Ohrtrompete kurz. Beim Druckausgleich kann es im Ohr knacken.","吞咽时咽鼓管会短暂打开。压力平衡时可能听到轻轻的响声。"]],
  [/deprem|earthquake|erdbeben|地震/u,/olus|neden|sebep|nicin|why|cause|happen|occur|entsteh|warum|原因|发生/u,
    ["Levhalar hareket ederken bir fayın iki yanı sürtünmeyle bir süre kilitlenebilir. Gerilim sürtünmeyi aştığında kayalar aniden kayar. Açığa çıkan enerji sismik dalgalarla yayılır ve zemini sarsar.",
    "As plates move, friction can lock the sides of a fault together. When stress overcomes friction the rocks slip suddenly, releasing energy as seismic waves that shake the ground.",
    "Bewegen sich Platten, kann Reibung die Seiten einer Verwerfung blockieren. Übersteigt die Spannung die Reibung, gleitet das Gestein ruckartig. Seismische Wellen erschüttern den Boden.",
    "板块运动时，断层两侧可能因摩擦而卡住。应力超过摩擦阻力时，岩石突然滑动，释放的能量以地震波传播，引起地面震动。"],
    ["Bir silgiyi masaya bastırıp yavaşça it. Önce esner, sonra birden kayar. Fayda da benzer biçimde gerilim birikir.","Push an eraser slowly against a desk. It flexes before slipping, much as stress accumulates near a fault.","Drücke einen Radiergummi langsam über den Tisch. Er verformt sich kurz, bevor er rutscht.","慢推压在桌上的橡皮，它会先变形再突然滑动。"]],
  [/isik yil|light.year|lichtjahr|光年/u,/zaman|mesafe|uzaklik|nedir|time|distance|what|zeit|entfernung|was |时间|距离|什么/u,
    ["Işık yılı bir uzaklık birimidir. Işık boşlukta bir yılda yaklaşık 9,46 trilyon kilometre yol alır.","A light-year measures distance. Light in a vacuum travels about 9.46 trillion kilometres in one year.","Ein Lichtjahr ist eine Entfernung. Licht legt im Vakuum in einem Jahr rund 9,46 Billionen Kilometer zurück.","光年是距离单位，光在真空中一年约走9.46万亿公里。"],
    ["Dört ışık yılı uzaktaki bir yıldızı yaklaşık dört yıl önceki hâliyle görürüz.","A star four light-years away looks as it did about four years ago.","Einen Stern in vier Lichtjahren Entfernung sehen wir etwa so, wie er vor vier Jahren war.","我们看到四光年外的恒星约四年前的样子。"]],
  [/gunes|sunset|sonnenuntergang|日落|夕阳/u,/kizil|kirmizi|turuncu|red|orange|rot|红|橙/u,
    ["Güneş ufka yaklaşınca ışığı atmosferde daha uzun yol alır. Kısa dalga boylu mavi ışığın daha büyük kısmı görüş hattımızdan saçılır. Doğrudan gelen ışıkta kırmızı ve turuncu ağır basar.","At sunset light crosses more air. Shorter blue wavelengths scatter out of our line of sight more readily, leaving more orange and red in the direct light.","Am Abend legt das Licht einen längeren Weg durch die Luft zurück. Blau wird stärker aus der Blickrichtung gestreut, Rot und Orange überwiegen.","日落时阳光穿过更厚的大气层，短波蓝光更容易散射出去，直射光中红橙色占比增加。"],
    ["Güneş doğarken de aynı etki görülür.","Sunrise shows the same effect.","Das gilt auch beim Sonnenaufgang.","日出时也有同样现象。"]],
  [/simsek|yildirim|lightning|blitz|闪电/u,/gurultu|ses|thunder|donner|雷声/u,
    ["Şimşek havayı hızla ısıtır. Hava aniden genişler ve gök gürültüsünü oluşturan basınç dalgası yayılır. Işık sesten çok hızlı ilerlediği için önce parlamayı görürüz.","Lightning heats air so quickly that it expands, sending out the pressure wave we hear as thunder. Light reaches us much faster than sound.","Blitze erhitzen Luft schlagartig. Die rasche Ausdehnung erzeugt Donner. Licht erreicht uns viel schneller als Schall.","闪电使空气骤热膨胀，形成雷声。光速远高于声速，所以先见闪电再听见雷声。"],
    ["Yaklaşık 3 saniye fark, sesin kabaca 1 km yol aldığı anlamına gelir. Gök gürültüsü duyarsan kapalı bir binaya sığın.","A gap of about three seconds corresponds to roughly one kilometre. Seek indoor shelter if you hear thunder.","Drei Sekunden Abstand entsprechen etwa einem Kilometer. Suche bei Donner Schutz in einem Gebäude.","间隔约三秒相当于一公里。听到雷声时请进入室内避雷。"]],
  [/surtunme|friction|reibung|摩擦/u,/nedir|ise yar|neden|what|why|wozu|was |作用|什么/u,
    ["Sürtünme, birbirine temas eden yüzeylerin göreli kaymasına veya kayma eğilimine karşı koyar. Hareketi yavaşlatabilir veya ilerlemek için tutuş sağlayabilir.","Friction opposes relative sliding or the tendency to slide between surfaces. It can slow motion or supply traction.","Reibung wirkt dem Gleiten zweier Oberflächen entgegen. Sie kann bremsen oder Halt geben.","摩擦力阻碍接触面之间的相对滑动或滑动趋势，可以减速，也可以提供抓地力。"],
    ["Yürürken ayağın zemini geriye iter. Zeminin ayağına uyguladığı sürtünme seni ileri taşır.","Your foot pushes back on the ground. Friction from the ground pushes you forward.","Beim Gehen drückt der Fuß nach hinten. Die Reibung am Boden schiebt dich nach vorn.","走路时脚向后蹬地，地面的摩擦力推动人向前。"]],
  [/kirmizi|red\b|rot\b|红色/u,/\bkan(?:in)?\b|blood|blut|血/u,
    ["Alyuvarlardaki hemoglobin ışığın bazı renklerini daha çok soğurur. Gözümüze ulaşan ışıkta kırmızı baskındır.","Haemoglobin in red blood cells absorbs certain wavelengths more strongly. The light reaching our eyes is mostly red.","Hämoglobin in roten Blutkörperchen absorbiert bestimmte Wellenlängen besonders stark. Das sichtbare Licht wirkt rot.","红细胞中的血红蛋白对不同波长的光吸收不同，进入眼睛的光以红色为主。"],
    ["Oksijence zengin kan parlak kırmızı, daha az oksijen taşıyan kan koyu kırmızıdır.","Oxygen-rich blood is bright red. Blood carrying less oxygen is dark red.","Sauerstoffreiches Blut ist hellrot, sauerstoffarmes dunkelrot.","富氧血鲜红，含氧较少的血呈暗红色。"]],

  [/yere|yercekimi|kutlecekim|gravity|ground|schwerkraft|boden|地面|重力/u,/duser|dusuyor|fall|fallt|fallen|落下/u,
    ["Dünya’nın kütleçekimi serbest kalan cismi merkezine doğru hızlandırır. Yüzeye yakın yerlerde hava direncini ihmal edersek her saniye aşağı yönlü hız yaklaşık 9,8 m/s artar.",
     "Earth’s gravity accelerates a freely falling object toward its centre. Near the surface, ignoring air resistance, its downward speed increases by about 9.8 m/s each second.",
     "Die Erdanziehung beschleunigt einen frei fallenden Körper zum Erdmittelpunkt. Ohne Luftwiderstand nimmt die Fallgeschwindigkeit in Bodennähe pro Sekunde um etwa 9,8 m/s zu.",
     "地球引力让自由下落的物体向地心加速。忽略空气阻力时，在近地面处其向下速度每秒增加约 9.8 米/秒。"],
    ["Elinde tuttuğun topa elin yukarı doğru kuvvet uygular. Bırakınca bu destek ortadan kalkar ve top düşer.",
     "Your hand pushes up on a ball you hold. Release it, and that upward support disappears.","Beim Loslassen entfällt die stützende Kraft deiner Hand und der Ball fällt.","放开手中的球后，向上的支撑力消失，球就会下落。"]],
  [/bitki|plant|pflanz|植物/u,/solunum|nefes|respir|breathe|atmung|atmen|呼吸/u,
    ["Bitkiler hem gece hem gündüz solunum yapar. Hücreler şekerleri parçalayarak enerji elde eder. Işık varken fotosentez de gerçekleşebilir ve net gaz alışverişi değişir.",
     "Plants respire day and night. Their cells release energy from sugars. In light, photosynthesis can change the net exchange of gases.",
     "Pflanzen atmen Tag und Nacht. Ihre Zellen gewinnen Energie aus Zucker. Im Licht verändert die Fotosynthese die Gasbilanz.",
     "植物昼夜都进行呼吸作用，细胞分解糖来获取能量。有光时，光合作用会改变净气体交换量。"],
    ["Karanlıkta da kök büyüyebilir. Enerjiyi yapraklarda daha önce üretilmiş şekerden alır.",
     "A root can grow in the dark using sugar made earlier in the leaves.","Eine Wurzel kann im Dunkeln mit Zucker aus den Blättern wachsen.","根在黑暗中也能靠叶片之前制造的糖生长。"]],
  [/\bses(?:i|ler)?\b|sound|schall|声音/u,/bosluk|vakum|vacuum|vakuum|真空/u,
    ["Ses boşlukta yayılamaz. Mekanik titreşimi bir noktadan diğerine taşıyacak tanecikler gerekir. Işık ve radyo dalgaları ise boşlukta ilerleyebilir.",
     "Sound cannot travel through a vacuum. It needs particles to transmit vibrations. Light and radio waves can cross a vacuum.",
     "Schall braucht Teilchen, die Schwingungen weitergeben. Im Vakuum fehlen sie. Licht und Funkwellen breiten sich dort aus.",
     "真空中没有传递振动的介质，所以声音无法传播。光和无线电波却可以穿过真空。"],
    ["Uzayda iki astronot birbirini telsizle duyar. Hoparlör, sinyali kaskın içindeki havada tekrar sese dönüştürür.",
     "Astronauts use radios. The speaker makes sound again in the air inside the helmet.",
     "Astronauten funken. Erst der Lautsprecher versetzt die Luft im Helm wieder in Schwingung.","宇航员用无线电通话，扬声器再让头盔里的空气振动发声。"]],
  [/\bbuz|ice\b|eis\b|冰/u,/yuzer|batmaz|yuzuyor|float|schwimm|漂|浮/u,
    ["Su donarken molekülleri aralıklı bir kristal yapı oluşturur. Aynı kütle daha fazla hacim kapladığından buzun yoğunluğu sıvı sudan düşüktür. Tam batmadan ağırlığına eşit kaldırma kuvveti oluşur.",
     "Freezing makes an open crystal lattice. The same mass occupies more space, so ice is less dense than water. Buoyancy balances its weight before it is fully submerged.",
     "Beim Gefrieren bildet sich ein offenes Kristallgitter. Eis hat eine geringere Dichte als Wasser. Schon vor dem vollständigen Eintauchen gleicht der Auftrieb sein Gewicht aus.",
     "结冰形成较疏松的晶格。同样质量的冰体积更大，密度比水小，尚未完全浸没时浮力就能平衡重力。"],
    ["Bir bardak suda buz küpünün yaklaşık onda biri dışarıda kalır.","Roughly a tenth of an ice cube sticks out of fresh water.","Etwa ein Zehntel eines Eiswürfels ragt aus dem Süßwasser.","淡水中冰块约有十分之一露在水面上。"]],
  [/\bsu(?:yun)?\b|water|wasser|水/u,/kayn[aı]|boil|siede|kocht|沸/u,
    ["Saf su, standart atmosfer basıncında (101,325 kPa) yaklaşık 100 °C’de kaynar. Kaynama, suyun buhar basıncı dış basınca ulaştığında başlar.",
     "Pure water boils at about 100 °C at one standard atmosphere (101.325 kPa), when its vapour pressure matches the external pressure.",
     "Reines Wasser siedet bei Normaldruck (101,325 kPa) bei etwa 100 °C. Dann entspricht sein Dampfdruck dem Außendruck.",
     "一个标准大气压（101.325 千帕）下，纯水约在 100 °C 沸腾，此时蒸气压等于外界压强。"],
    ["Dağda basınç azalır ve su daha düşük sıcaklıkta kaynar. Düdüklü tencerede basınç arttığından tersi olur.",
     "On a mountain the pressure is lower, so water boils at a lower temperature. A pressure cooker reverses this.",
     "Im Gebirge sinkt der Siedepunkt mit dem Luftdruck. Im Schnellkochtopf steigt er.","山上气压较低，沸点也较低。高压锅里则相反。"]],
  [/\bay(?:in)?\b|moon|mond|月亮|月相/u,/evre|yarim|hilal|dolunay|phase|crescent|half|halb|sichel|月相|半月/u,
    ["Ay’ın genellikle yarısı Güneş tarafından aydınlatılır. Ay Dünya çevresinde ilerledikçe bu aydınlık yarının bize dönük kısmı değişir. Dünya’nın gölgesi ancak Ay tutulmasında devreye girer.",
     "Sunlight normally illuminates half the Moon. As it orbits Earth, our view of that lit half changes. Earth’s shadow matters during a lunar eclipse.",
     "Die Sonne beleuchtet meist eine Hälfte des Mondes. Von der Erde aus sehen wir im Umlauf unterschiedlich viel davon. Der Erdschatten spielt bei einer Mondfinsternis eine Rolle.",
     "太阳通常照亮月球的一半。月球绕地球运动时，我们看到的亮面比例会变。只有月食才涉及地球的影子。"],
    ["İlk ve son dördünde Ay’ın bize bakan yüzünün yarısını aydınlık görürüz.","At first and last quarter, half of the visible disk appears lit.","Im ersten und letzten Viertel erscheint die halbe sichtbare Scheibe hell.","上弦和下弦时，月面看起来有一半是亮的。"]],
  [/dunya|earth|erde|地球/u,/kendi eksen|gece.{0,8}gunduz|its axis|day and night|eigene achse|tag und nacht|昼夜|自转/u,
    ["Dünya’nın kendi ekseni etrafında dönmesi gece ve gündüzü oluşturur. Bir nokta Güneş’e döndüğünde aydınlanır, diğer tarafa geçince karanlıkta kalır.",
     "Earth’s rotation causes day and night. A place turns into sunlight and later out of it.",
     "Die Erdrotation verursacht Tag und Nacht. Ein Ort dreht sich ins Sonnenlicht und wieder heraus.","地球自转形成昼夜交替。一个地方转向太阳时是白天，转到背面时是夜晚。"],
    ["Bir lambanın önünde topu çevir. Üzerindeki bir işaret sırayla aydınlıkta ve gölgede kalır.","Rotate a ball by a lamp. A mark on it passes in and out of light.","Drehe einen Ball vor einer Lampe. Ein Punkt darauf wandert zwischen Licht und Schatten.","在灯前转动一个球，球上的标记会交替进入亮处和暗处。"]],
  [/dunya|earth|erde|地球/u,/gunes.{0,20}(?:etraf|cevres|yorunge)|orbit.{0,12}sun|um die sonne|绕.{0,4}太阳/u,
    ["Güneş’in kütleçekimi Dünya’nın hızının yönünü sürekli değiştirir. Dünya aynı anda yana doğru ilerlediği için Güneş’e doğru düşüşü bir yörünge oluşturur.",
     "The Sun’s gravity continually bends Earth’s velocity. Its sideways motion turns that inward fall into an orbit.",
     "Die Gravitation der Sonne lenkt die Erde ständig ab. Zusammen mit ihrer seitlichen Bewegung entsteht eine Umlaufbahn.",
     "太阳引力不断改变地球的速度方向。地球同时具有横向速度，因此持续下落形成了轨道。"],
    ["Çekim bir anda kaybolsaydı Dünya o anki yörüngesine teğet yönde ilerlerdi.","Without that pull, Earth would fly off along the tangent.","Ohne diese Anziehung würde die Erde tangential weiterfliegen.","如果引力突然消失，地球会沿当时的切线方向飞出。"]],
  [/kutle|mass|masse|质量/u,/agirlik|agirl[igi]+|weight|gewicht|重量/u,
    ["Kütle cismin eylemsizliğinin ölçüsüdür ve kilogramla ifade edilir. Ağırlık, yerçekiminin uyguladığı kuvvettir. Birimi newtondur ve W = m × g ile hesaplanır.",
     "Mass measures inertia in kilograms. Weight is the gravitational force on the object in newtons, W = m × g.",
     "Masse misst die Trägheit in Kilogramm. Gewichtskraft ist die Gravitationskraft in Newton, W = m × g.",
     "质量衡量惯性，单位是千克。重量是物体受到的重力，单位是牛顿，计算式为 W = m × g。"],
    ["2 kg’lık bir çanta Dünya’da yaklaşık 19,6 N, Ay’da 3,2 N gelir. Kütlesi iki yerde de 2 kg’dır.",
     "A 2 kg bag weighs about 19.6 N on Earth and 3.2 N on the Moon. Its mass stays 2 kg.",
     "Eine Tasche mit 2 kg wiegt auf der Erde etwa 19,6 N, auf dem Mond 3,2 N. Ihre Masse bleibt gleich.","质量为 2 千克的包在地球上约重 19.6 牛顿，在月球上约重 3.2 牛顿，质量不变。"]],
  [/atom|原子/u,/molekul|molecule|分子/u,
    ["Atom, bir elementin kimliğini taşıyan tek birimdir. Molekül, kimyasal bağlarla bir arada duran iki veya daha fazla atomdan oluşan bağımsız bir yapıdır.",
     "An atom is a single unit of an element. A molecule is a discrete group of two or more chemically bonded atoms.",
     "Ein Atom ist eine einzelne Einheit eines Elements. Ein Molekül besteht aus mindestens zwei chemisch gebundenen Atomen.",
     "原子是保留元素身份的基本单位，分子是由两个或更多原子通过化学键结合成的独立粒子。"],
    ["O bir oksijen atomu, O₂ iki oksijen atomundan oluşan bir moleküldür. H₂O ise iki farklı element içerir.",
     "O is an oxygen atom. O₂ is a molecule of two oxygen atoms. H₂O contains two different elements.",
     "O ist ein Sauerstoffatom. O₂ ist ein Molekül aus zwei Sauerstoffatomen. H₂O enthält zwei Elemente.","O 表示一个氧原子，O₂ 是由两个氧原子组成的分子，H₂O 则含两种元素。"]],
  [/\basit|acid|saure|酸/u,/\bbaz|base|alkali|碱/u,
    ["Brønsted–Lowry tanımına göre asit proton verir, baz proton alır. 25 °C’de sulu çözeltilerde pH 7’nin altındaysa ortam asidik, üstündeyse baziktir.",
     "A Brønsted acid donates a proton and a base accepts one. In water at 25 °C, acidic solutions have pH below 7 and basic ones above 7.",
     "Eine Brønsted-Säure gibt Protonen ab, eine Base nimmt sie auf. Bei 25 °C liegt der pH-Wert saurer wässriger Lösungen unter 7, der basischer über 7.",
     "按布朗斯特定义，酸给出质子，碱接受质子。25 °C 的水溶液中，酸性溶液 pH 低于 7，碱性溶液高于 7。"],
    ["Limon suyundaki sitrik asit proton verebilir. Suda çözünmüş karbonattaki bikarbonat iyonu proton alabilir.",
     "Citric acid in lemon juice can donate a proton. Bicarbonate in a baking soda solution can accept one.",
     "Zitronensäure gibt Protonen ab. Hydrogencarbonat in Natronlösung kann sie aufnehmen.","柠檬汁中的柠檬酸能给出质子，小苏打溶液中的碳酸氢根能接受质子。"]],
  [/miknatis|magnet|磁铁/u,/metal|demir|cekm|attract|anzieh|金属|吸引/u,
    ["Bir metalin mıknatısa güçlü tepki vermesi için çok sayıda atomik manyetik momentin aynı yönde hizalanabilmesi gerekir. Demir, nikel ve kobaltta bu mümkündür. İyi elektrik iletkenliği tek başına belirleyici değildir.",
     "Strong attraction requires many atomic magnetic moments to align together. Iron, nickel and cobalt can do this. Conducting electricity alone is insufficient.",
     "Starke Anziehung setzt voraus, dass sich viele magnetische Momente gemeinsam ausrichten können. Das gelingt etwa bei Eisen, Nickel und Kobalt. Leitfähigkeit allein genügt nicht.",
     "强烈吸引需要大量原子磁矩能够共同排列。铁、镍和钴能做到，仅有良好导电性还不够。"],
    ["Bir mıknatıs demir ataşı kaldırabilir, aynı boyda bakır teli kaldıramaz.","A magnet can lift an iron clip but not a similar copper wire.","Ein Magnet hebt eine Eisenklammer, einen ähnlichen Kupferdraht jedoch nicht.","磁铁可以提起铁夹，却提不起同样大小的铜丝。"]],
];

const edit=/^(?:peki |bunu |bir |daha |biraz |even |noch |再)*(?:basit(?:ce)? anlat|cocuga anlat(?:ir misin)?|ornek ver(?:ir misin)?|bir ornek daha|neden|acikla|kisaca|simpler|why|give (?:me )?an example|explain (?:it )?simply|einfacher(?: erklaren)?|beispiel|warum|简单一点|说简单点|为什么|举个例子)$/u;
export function explainConcept(t:string,locale:Locale,prior:string[]):QuickResult|undefined{
  const follow=edit.test(t);
  const subject=follow?prior.findLast(p=>!edit.test(p))??"":t;
  if(!/nasil|neden|niye|fark|nedir|neye|kac|anlat|acikla|\bmi(?:dir)?\b|\bmu(?:dur)?\b|why|how|what|explain|does|can |wie |warum|wieso|was |erklar|unterschied|怎么|为什么|如何|什么|区别|吗/u.test(subject)||
    /[\d:=%]|yaz|siir|hikaye|bugun|weather|today|write|poem|schreib|heute|今天|写|画|hesapla|orbit.{0,10}period|kac (?:gun|yil|saat)|how (?:long|fast|many)/u.test(subject))return;
  const sky=/gokyuz|\bsky\b|himmel|天空|夜空/u.test(subject);
  const warm=/kizil|kirmizi|turuncu|pembe|orange|pink|reddish|\bred\b|rotlich|\brot\b|红|橙/u.test(subject);
  if(sky && warm && !/mars|gezegen|planet|yangin|wildfire|feuer|火星|火灾/u.test(subject)){
    const night=/gece|night|nacht|夜/u.test(subject);
    const day=/gun ?bat|gunes|sunset|sunrise|sonnen|日落|日出/u.test(subject);
    const sun={
      tr:"Güneş ufka yaklaştığında ışık atmosferde daha uzun yol alır. Mavi ışık daha çok saçıldığı için gözümüze ulaşan doğrudan ışıkta kırmızı ve turuncu tonlar baskınlaşır.",
      en:"When the Sun is low, its light travels through more air. More blue light scatters out of the direct beam, leaving orange and red tones.",
      de:"Tief stehendes Sonnenlicht legt einen längeren Weg durch die Luft zurück. Blaues Licht wird stärker gestreut, im direkten Licht überwiegen Rot und Orange.",
      zh:"日出日落时，阳光穿过的大气层更厚。蓝光更容易被散射，直射光中的红色和橙色就更明显。"
    };
    const city={
      tr:"Gece şehir ışıkları alçak bulutlardan geri saçılabilir. Sarı ve turuncu sokak lambaları bu tonu güçlendirir. Karla kaplı zemin de göğe daha çok ışık yansıtır.",
      en:"At night, low clouds can scatter city lights back down. Amber streetlights give the glow a warm tint, and snow reflects more light upward.",
      de:"Nachts streuen tiefe Wolken Licht aus der Stadt zurück. Gelbliche Straßenlampen färben den Himmel, Schnee reflektiert zusätzliches Licht nach oben.",
      zh:"夜里，低云会把城市灯光散射回地面。暖色路灯让天空泛橙光，积雪还会向上反射更多光。"
    };
    return {answer:night?city[locale]:day?sun[locale]:sun[locale]+"\n\n"+city[locale],usedContext:follow};
  }
  if(/kulak|kulag|\bear(?:s)?\b|ohr|耳/u.test(subject) && /agri|kanama|tedavi|pain|bleed|medicine|schmerz|blutung|疼|痛|出血/u.test(subject))return;
  const matches=concepts.filter(([a,b])=>a.test(subject)&&b.test(subject));
  if(matches.length!==1)return;
  const index={tr:0,en:1,de:2,zh:3}[locale];
  const [, ,why,example]=matches[0];
  const brief=/kisaca|brief|kurz|简短/u.test(t);
  const simple=/basit|cocuga|ornek|simpl|example|einfach|beispiel|简单|例子/u.test(t);
  const answer=follow && simple?example[index]:brief?why[index]:why[index]+"\n\n"+example[index];
  return {answer,usedContext:follow};
}

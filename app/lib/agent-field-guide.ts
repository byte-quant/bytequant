import type {Locale} from "./site";
import {fold} from "./search-text";

// Original explanations. The links are optional reading, not fetched text
// or claims of live verification. A previous subject may enter only a
// short follow-up, never a new question about another subject.
const sources={
  moon:["NASA","https://science.nasa.gov/moon/facts/"],
  earth:["NASA","https://science.nasa.gov/earth/facts/"],
  wire:["U.S. EIA","https://www.eia.gov/energyexplained/electricity/the-science-of-electricity.php"],
  bike:["NHTSA","https://www.nhtsa.gov/road-safety/bicycle-safety"],
  storm:["NOAA · NWS","https://www.weather.gov/safety/lightning-safety-overview"]
} as const;

function topic(t:string){
  if(/\b(?:ay|ayin|moon|mond|mondes)\b|月球|月亮/u.test(t) && /isik|parla|aydin|light|shine|glow|leucht|licht|光|发亮/u.test(t) &&
     !/tutul|eclipse|finsternis|月食|ayni ay|next month/u.test(t))return "moon";
  if(/(?:gece|gunduz).{0,12}(?:gunduz|gece)|day and night|night and day|tag und nacht|nacht und tag|白天和黑夜|昼夜/u.test(t) &&
     /neden|nasil|olus|why|how|cause|warum|wie |为什么|如何|形成/u.test(t))return "earth";
  if(/kuslar|\bkus\b|birds?|vogel|鸟/u.test(t)&&/elektrik|telinde|teller|power lines?|wire|strom|leitung|电线/u.test(t))return "wire";
  if(/bisiklet|bicycle|\bbike\b|fahrrad|自行车/u.test(t)&&/kontrol|check|before a ride|vor der fahrt|pruf|检查|出发前/u.test(t))return "bike";
  if(/simsek|yildirim|thunderstorm|lightning|gewitter|雷暴|雷电/u.test(t)&&/korun|guvenli|saklan|ne yap|safety|safe|sicher|schutz|安全|避险/u.test(t))return "storm";
}

const notes={
  moon:[
    ["Ay görünür ışığının büyük bölümünü Güneş’ten alır. Yüzeyi ışığı farklı yönlere saçar. Bize ulaşan kısmını ay ışığı olarak görürüz.","The Moon shines mostly by reflecting sunlight. Its rocky surface scatters light in many directions. A small fraction reaches our eyes.","Der Mond reflektiert vor allem Sonnenlicht. Seine Oberfläche streut es in viele Richtungen. Einen kleinen Teil davon sehen wir als Mondlicht.","月亮主要反射太阳光。岩石表面把光散射到不同方向，其中一部分到达我们的眼睛。"],
    ["Karanlık odada bir topa fener tut. Feneri sabit tutup topun çevresinde yürüdüğünde aydınlık yüzün farklı bir kısmını görürsün. Ay’ın evreleri de böyle oluşur.","Shine a stationary lamp on a ball and walk around it. From each position a different fraction of the lit side is visible. This models lunar phases.","Beleuchte einen Ball mit einer Lampe und gehe um ihn herum. Je nach Standort siehst du mehr oder weniger von der hellen Hälfte. So entstehen Mondphasen.","用固定的灯照一个球，再绕着球走。不同位置能看到的亮面比例不同，这就好比月相变化。"]
  ],
  earth:[
    ["Dünya kendi ekseni etrafında döner. Bulunduğun yer Güneş’e dönükken gündüz, ışık almayan taraftayken gece olur.","Earth rotates on its axis. Your location experiences day when it faces the Sun and night when it turns away.","Die Erde dreht sich um ihre Achse. Auf der sonnenzugewandten Seite ist Tag, auf der abgewandten Seite Nacht.","地球绕地轴自转。你所在的地方转向太阳时是白天，背向太阳时是黑夜。"],
    ["Bir topa nokta koyup lambanın önünde döndür. Nokta aydınlıktan gölgeye geçer. Mevsimlere göre gündüz süresinin değişmesinde ise eksen eğikliği etkilidir.","Mark a point on a ball and rotate it near a lamp. The point passes from light into shadow. The tilt of Earth’s axis explains seasonal changes in daylight length.","Drehe einen markierten Ball vor einer Lampe. Die Markierung wechselt von Licht zu Schatten. Die Neigung der Erdachse erklärt die jahreszeitlichen Unterschiede der Tageslänge.","在球上标一点，在灯前转动球。标记会进入明暗两侧。地轴倾斜还会让白天的长度随季节改变。"]
  ],
  wire:[
    ["Kuşun iki ayağı aynı telin birbirine çok yakın noktalarındaysa aralarındaki gerilim farkı çok küçüktür. Bu yüzden vücudundan genellikle çok az akım geçer.","A bird’s feet on nearby points of one wire are nearly at the same voltage. Very little current flows through its body.","Beide Füße sitzen auf demselben Draht fast auf gleichem elektrischem Potenzial. Durch den Körper fließt kaum Strom.","鸟的双脚站在同一根电线上相距很近的两点，电势差很小，因此流经身体的电流通常很小。"],
    ["Farklı gerilimde başka bir tele veya topraklanmış bir parçaya da dokunması ölümcül olabilir. Elektrik hatlarına yaklaşma.","Touching a second conductor at another voltage or a grounded part can be fatal. Keep away from power lines.","Kontakt zu einer zweiten Leitung mit anderer Spannung oder einem geerdeten Teil kann tödlich sein. Halte Abstand zu Stromleitungen.","若同时接触电势不同的另一根导线或接地部件，可能致命。请远离电力线路。"]
  ],
  bike:[
    ["1. Lastiklerin basıncını ve yüzeyini kontrol et.\n2. Bisikleti yürütürken iki freni ayrı ayrı dene.\n3. Tekerleklerin sabitliğini, zinciri ve gidonu kontrol et.","1. Inspect tire pressure and tread.\n2. Walk the bike and test each brake separately.\n3. Check the wheel fastenings, chain and handlebars.","1. Prüfe Luftdruck und Reifenprofil.\n2. Schiebe das Rad und teste beide Bremsen einzeln.\n3. Prüfe Radbefestigungen, Kette und Lenker.","1. 检查胎压和胎面。\n2. 推行自行车，分别测试前后刹车。\n3. 检查车轮固定件、链条和车把。"],
    ["4. Kaskını ayarla, ışıkları dene. Fren veya tekerlek sorunu varsa sürmeden önce onarılmasını sağla.","4. Fit your helmet and test lights. Get brake or wheel problems fixed before riding.","4. Passe den Helm an und teste das Licht. Lass defekte Bremsen oder Räder vor der Fahrt reparieren.","4. 戴好头盔并测试车灯。刹车或车轮有问题时要先修好再骑。"]
  ],
  storm:[
    ["Gök gürültüsü duyarsan hemen sağlam, kapalı bir binaya ya da camları kapalı, metal tavanlı bir araca gir. Tek başına duran bir ağacın altına sığınma.","When you hear thunder, enter a substantial building or an enclosed metal-roofed vehicle with windows closed. Avoid isolated trees.","Suche bei Donner sofort ein festes Gebäude oder ein geschlossenes Fahrzeug mit Metalldach auf. Meide einzeln stehende Bäume.","听到雷声就进入坚固的建筑物，或车窗关闭的金属顶汽车。不要在孤立的树下避雨。"],
    ["Son gök gürültüsünden sonra en az 30 dakika içeride kal.","Stay inside for at least 30 minutes after the last thunder.","Bleibe nach dem letzten Donner mindestens 30 Minuten drinnen.","最后一次雷声后至少再等30分钟才到室外。"]
  ]
};

export function fieldGuide(input:string,locale:Locale,prior:string[]){
  if(/kumsal|şiir|siir|poem|story|gedicht|故事|写诗|tarif|kod yaz|cevir|translate|translation|ubersetze|翻译/u.test(input))return;
  const again=/^(?:ornek ver|bir ornek|ornegi|daha basit|nasil yani|biraz daha ac|diger tel|peki ya iki tel|an example|example|simpler|why is that|give an example|ein beispiel|einfacher|举例|简单点|举个例子)$/u.test(input);
  const id=topic(again?prior.at(-1)??"":input);
  if(!id)return;
  const i={tr:0,en:1,de:2,zh:3}[locale];
  const [a,b]=notes[id];
  const example=again||/ornek ver|with an example|mit einem beispiel|举例/u.test(input);
  return {answer:again?b[i]:a[i]+(example||id==="bike"||id==="wire"||id==="storm"?"\n\n"+b[i]:""),usedContext:again};
}

// Reference URLs are local constants. Never turn a model-provided URL into
// a clickable reference or present these reading links as live search results.
export function readingLink(question:string,answer:string,locale:Locale){
  const id=topic(fold(question));
  if(!id || !answer.startsWith(notes[id][0][{tr:0,en:1,de:2,zh:3}[locale]]))return;
  return sources[id];
}

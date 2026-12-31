import type { Locale } from "./site";
import type { Route } from "./agent-training";
import { predictIntent } from "./agent-intent";

// The model retrieves a topic, not a fact. Require support in the question
// before quoting a note. A match on "glass" alone could be a recipe, a
// repair request, condensation or an unrelated reference to a window.
type Note = { subject: RegExp; effect: RegExp; text: [string,string,string,string] };
const notes: Partial<Record<Route, Note>> = {
  lid:{
    subject:/kavanoz|kapag|kapak|konserve|\w+glas\b|\bjar\b|\blid\b|deckel|\bglas\b|罐|盖/u,
    effect:/sikis|acilmi|acam|acari|gevse|cevirem|tight|stuck|open|twist|loos|fest|locker|offne|nicht auf|不开|打开|卡住|太紧/u,
    text:[
      "Kavanozu kaymayan bir zemine koy. Ellerini ve kapağı kurula. Lastik eldivenle kapağı kavrayıp saat yönünün tersine çevir.\n\nMetal vidalı kapak hâlâ sıkıysa sadece kapağın üstüne kısa süre ılık su tut, kurula ve tekrar dene. Isınan metal biraz genleşir. Bıçakla kanırtma ya da soğuk cama kaynar su dökme. Kapak şişmişse veya cam çatlaksa açma.",
      "Dry your hands and the lid. Set the jar on a non-slip surface. Grip the lid with a rubber glove and turn counterclockwise.\n\nFor a tight metal screw lid, run warm water over the lid briefly, dry it and try again. The metal expands slightly. Avoid knives and sudden temperature changes. Leave cracked jars and bulging lids closed.",
      "Hände und Deckel trocknen. Das Glas rutschfest abstellen und den Deckel mit einem Gummihandschuh gegen den Uhrzeigersinn drehen.\n\nEinen Schraubdeckel aus Metall kurz mit warmem Wasser erwärmen, abtrocknen und erneut versuchen. Das Metall dehnt sich leicht aus. Kein Messer oder kochendes Wasser verwenden. Gläser mit Rissen oder gewölbtem Deckel geschlossen lassen.",
      "擦干双手和盖子，把罐子放在防滑垫上。戴橡胶手套握住盖子，逆时针拧开。\n\n金属螺旋盖仍然很紧时，可以用温水短暂冲洗盖子，擦干再试。金属会略微膨胀。不要用刀撬或用开水烫冷玻璃。罐身破裂或盖子鼓起时不要打开。"
    ]
  },
  absorption:{
    subject:/\bkar(?:li|la|da|in|dan)?\b|akustik|sunger|snow|acoustic|schaum|schnee|雪|吸音/u,
    effect:/\bses|gurult|akustik|yut|emer|noise|quiet|sound|muffl|silent|still|leise|schall|ruhig|声音|静|吸音/u,
    text:[
      "Gevşek, gözenekli bir yüzey sesin bir kısmını soğurur. Ses dalgası gözeneklerdeki havayı hareket ettirirken sürtünme, enerjinin bir bölümünü ısıya dönüştürür. Kulağına daha az ses yansır.\n\nYeni yağmış kar bu yüzden sokağı sessizleştirebilir. Kar sıkışıp sert bir buz tabakasına dönüştüğünde etki zayıflar.",
      "A porous surface absorbs part of the sound. Air moves in the tiny gaps and friction turns some of that energy into heat. Less sound bounces back to you. Fresh snow can quiet a street this way. A hard icy crust reflects more sound.",
      "Eine poröse Oberfläche schluckt einen Teil des Schalls. Luft bewegt sich in den Poren und Reibung wandelt einen Teil der Energie in Wärme um. Weniger Schall wird reflektiert. Frischer Schnee dämpft deshalb Geräusche stärker als eine harte Eiskruste.",
      "多孔的表面会吸收部分声音。声波让小孔中的空气振动，摩擦使一部分能量转化为热，反射回来的声音就少了。所以松软的新雪能让街道更安静。积雪压实结冰后，吸音效果会减弱。"
    ]
  },
  echo:{
    subject:/oda|evde|salon|duvar|room|wall|hall|zimmer|raum|raume|房|屋|室/u,
    effect:/yanki|echo|reverb|hallt|hallen|nachhall|回声|回音|混响/u,
    text:[
      "Ses, çıplak duvar ve sert zeminler arasında defalarca yansır. Aynı noktada el çırpıp sesin uzamasını dinle. Önce yere bir halı ser veya kalın perdeleri kapat, sonra aynı deneyi tekrarla. En çok fark yaratan yüzeyden başla. Bu yöntem içerideki yankıyı azaltır. Dışarıdan gelen ses için yalıtım gerekir.",
      "Sound keeps reflecting off hard surfaces. Clap once and listen to the tail. Add a rug or close thick curtains and clap again in the same spot. Start with the surface that makes the biggest difference. Blocking noise from outside requires separate sound insulation.",
      "Harte Flächen werfen den Schall mehrfach zurück. Klatsche einmal und achte auf den Nachhall. Lege einen Teppich aus oder schließe dicke Vorhänge und wiederhole den Versuch an derselben Stelle. Gegen Lärm von außen braucht es zusätzlich Schalldämmung.",
      "声音在硬墙和地面间反复反射。在固定位置拍一次手，听听余音。铺上地毯或拉上厚窗帘后在原处再试，先处理变化最大的表面。阻挡室外噪声还需要隔声措施。"
    ]
  },
  dew:{
    subject:/cam|bardak|gozluk|ayna|glass|drink|mirror|window|spiegel|brille|fenster|glas|镜|窗|杯/u,
    effect:/bugu|yogus|terle|buhar|fog|condens|sweat|steam|beschlag|kondens|nass|雾|水珠|水汽/u,
    text:[
      "Nemli hava soğuk cama değince soğur. Camın sıcaklığı havanın çiy noktasının altındaysa su buharı yüzeyde minik damlalara dönüşür. Damlalar ışığı dağıttığı için cam bulanık görünür. Ortamı havalandırmak veya camın yavaşça ısınmasını beklemek buğuyu azaltır.",
      "Humid air cools against the glass. Below the dew point, water vapour condenses into tiny droplets. They scatter light, so the surface looks foggy. Ventilate the room or let the glass warm up gradually.",
      "Feuchte Luft kühlt am Glas ab. Unterhalb des Taupunkts kondensiert Wasserdampf zu kleinen Tropfen. Sie streuen das Licht und das Glas wirkt trüb. Lüften oder das Glas langsam warm werden lassen hilft.",
      "潮湿空气遇到冷玻璃会降温。表面温度低于露点时，水蒸气凝结成细小水滴。水滴散射光线，看起来就像起雾。通风或让玻璃慢慢回温可以减少雾气。"
    ]
  },
  static:{
    subject:/kazak|kazag|kiyafet|sacim|yun |kapi kol|sweater|clothes|hair|doorknob|pullover|kleidung|haare|turklinke|毛衣|衣服|头发|门把手/u,
    effect:/elektrik|citir|kivilcim|static|crackl|spark|shock|knister|funke|statisch|aufgeladen|静电|噼啪|火花/u,
    text:[
      "Farklı malzemeler birbirine değip ayrıldığında yüzeyler arasında elektrik yükü aktarılabilir. Kuru havada yük kolayca dağılmaz. Biriken statik yük küçük boşluklardan bir anda geçerken çıtırtı veya minik bir kıvılcım fark edebilirsin. Kumaşları daha yavaş ayırmak sürtünmeyi azaltır.",
      "Contact and separation can transfer charge between materials. Dry air lets static charge build up. A tiny discharge across an air gap may make a crackle or spark. Separating fabrics gently reduces rubbing.",
      "Beim Berühren und Trennen verschiedener Materialien können Ladungen übergehen. Trockene Luft begünstigt die statische Aufladung. Eine kleine Entladung durch die Luft kann knistern oder einen Funken erzeugen. Stoffe langsam zu trennen verringert die Reibung.",
      "不同材料接触再分开时可能转移电荷。干燥环境下静电容易积累。电荷突然穿过很小的空气间隙时，可能产生噼啪声或小火花。慢慢分开衣物能减少摩擦。"
    ]
  },
  thermal:{
    subject:/metal|celik|ahsap|tahta|mermer|wood|tile|steel|holz|fliesen|金属|木头|地砖/u,
    effect:/soguk|sicak|iletim|cold|warmer|temperature|heat|kalt|warm|temperatur|冷|导热|凉|温度/u,
    text:[
      "Yüzeyler oda sıcaklığında ve teninden soğuksa, metal elinden ısıyı ahşaba göre daha hızlı çeker. Bu yüzden termometre aynı değeri gösterse de metal daha soğuk gelir. Mermer ile halı arasındaki his farkı da benzer. Hissettiğin şey ısının ne hızda aktığıyla ilgilidir.",
      "At the same room temperature below skin temperature, metal draws heat away from your hand faster than wood. It feels colder even when a thermometer gives the same reading. A similar effect makes tile feel colder than carpet.",
      "Bei gleicher Raumtemperatur unterhalb der Hauttemperatur entzieht Metall der Hand schneller Wärme als Holz. Es fühlt sich deshalb kälter an. Ähnlich verhält es sich bei Fliesen und Teppich.",
      "当两种材料都处于低于皮肤温度的同一室温时，金属比木头更快地带走手上的热量，所以摸起来更冷。地砖比地毯感觉凉也是类似的道理。"
    ]
  }
};

export function findEvidence(text:string,locale:Locale){
  if (/\d|yaz|siir|hikaye|cevir|write|story|translate|schreib|ubersetz|写|翻译|yarala|kanama|priz|elektrik carp|socket|injury|wunde|插座/u.test(text))return;
  const candidate=predictIntent(text,locale);
  if(!candidate)return;
  const note=notes[candidate.route];
  if(note?.subject.test(text)&&note.effect.test(text))return {answer:note.text[{tr:0,en:1,de:2,zh:3}[locale]]};
}

import { fold } from "./search-text";
import { showNumber } from "./agent-math";
import type { Locale } from "./site";

export function everydayAnswer(input: string, locale: Locale, now = new Date()) {
  if (input.length > 160 || /[\n:]/.test(input)) return;
  const text = fold(input.trim()).replace(/[?.!？。]+$/u,"").trim();
  const l = (tr:string, en:string, de:string, zh:string) => ({tr,en,de,zh})[locale];
  const date = /^(?:(?:bugun|yarin|dun|obur gun|bugunun|yarinin) (?:gunlerden ne(?:dir)?|hangi gun|ayin kaci|ayin kacinci gunu|tarih ne|tarihi ne(?:dir)?)|(?:what (?:day|date) (?:is it |is |was it |was )?)(?:today|tomorrow|yesterday)|welcher (?:tag|wochentag) (?:ist|war) (?:heute|morgen|gestern)|(?:今天|明天|昨天)(?:是)?(?:星期几|几月几号|几号))$/u;
  if (date.test(text) || /^(?:bugun ne gun|gunlerden ne|what day is it|heute ist welcher tag)$/u.test(text)) {
    const offset = /obur gun/u.test(text) ? 2 : /yarin|tomorrow|morgen|明天/u.test(text) ? 1 : /dun|yesterday|gestern|昨天/u.test(text) ? -1 : 0;
    const d = new Date(now);
    d.setDate(d.getDate()+offset);
    return l("Cihaz takvimine göre", "By your device calendar", "Laut Gerätekalender", "按设备日历") + ": " +
      new Intl.DateTimeFormat(locale,{dateStyle:"full"}).format(d);
  }
  // Split a measured quantity only when both the total and the number
  // of equal parts are unambiguous. Do not infer conversions or losses.
  const amount=text.match(/(?:^|\s)(\d+(?:[.,]\d{1,2})?)\s*(litres?|liters?|litre|ml|l|kg|kilogram|gram|g|km|cm|metre|meters?|m|升|毫升|公斤|千克|克|米)(?:yi|yu|i|u)?(?=\s|$|[一-龥])/u);
  const parts=text.match(/(?:^|\s|(?<=\p{Script=Han}))(\d+)\s*(?:esit|equal|gleich(?:e|en|massig)|个|份)/u);
  if(amount && parts && amount.index!==parts.index && (text.match(/\d+(?:[.,]\d+)?/gu)??[]).length===2 &&
     !/[-+/%]|fire\b|kalan|artar|loss|leftover|rest\b|剩|损/u.test(text) &&
     /bol|doldur|dagit|paylas|her bir|kisi basi|split|divide|share|each|verteile|teil|pro |均分|平分|平均/u.test(text)) {
    const total=Number(amount[1].replace(",",".")),n=Number(parts[1]);
    const unit=amount[2], fmt=(v:number)=>showNumber(locale,v);
    if(!Number.isSafeInteger(n) || !Number.isSafeInteger(Math.round(total*100))) return;
    if(!n) return l("Parça sayısı sıfır olamaz.","The number of parts must be positive.","Die Anzahl der Teile muss positiv sein.","份数应大于零。");
    const value=total/n;
    return l("Her birine","Each","Je Teil","每份")+" "+fmt(value)+" "+unit+"\n"+
      fmt(total)+" ÷ "+fmt(n)+(Math.abs(value-Number(value.toFixed(8)))>1e-12?" ≈ ":" = ")+fmt(value)+" "+unit;
  }
  if (/paylas|bolus|bolsek|kisi basi|bolustur|split|per person|teilen|pro person|平分|每人/u.test(text)) {
    const people = text.match(/(\d+)\s*(?:kisi|people|persons?|personen|人)/u);
    const bill = text.match(/(\d+(?:[.,]\d{1,2})?)\s*(tl|₺|usd|\$|eur|€|yuan|元)/u);
    if (people && bill && !/[-+%]|bahsis|tip\b|indirim|rabatt|discount|trinkgeld|小费/u.test(text) && text.match(/\d+(?:[.,]\d+)?/gu)?.length===2) {
      const n = +people[1], amount = Number(bill[1].replace(",","."));
      if (n>0 && Number.isSafeInteger(n) && Number.isSafeInteger(Math.round(amount*100))) {
        const fmt = (x:number)=>showNumber(locale,x);
        const unit = bill[2].toUpperCase();
        const cents = Math.round(amount*100), extra = cents % n, floor = Math.floor(cents/n);
        const label = l("Kişi başı","Per person","Pro Person","每人");
        return extra ? `${label} ≈ ${fmt(Math.round(cents/n)/100)} ${unit}\n${extra} × ${fmt((floor+1)/100)} + ${n-extra} × ${fmt(floor/100)} = ${fmt(amount)} ${unit}`
          : `${label}: ${fmt(amount)} ÷ ${n} = ${fmt(floor/100)} ${unit}`;
      }
    }
  }
  if (/^(?:(?:bugun|bu aksam|aksama|aksam) )?ne (?:yemek )?(?:pisirsem|yemek yapsam|yapsam yemek|yesem)$|^(?:bugun |bu aksam |aksama |aksam )?ne yemek (?:yapsam|yapayim)|^what (?:should|can) i (?:cook|make for dinner)|^was soll ich (?:heute )?kochen|^今天吃什么/u.test(text))
    return l("Pratik bir seçenek domatesli makarna. Makarna haşlanırken doğranmış domatesi az zeytinyağında pişir. Biraz makarna suyuyla sosu açıp makarnayı ekle. Yanına yeşil salata yapabilirsin.",
      "Try tomato pasta. While the pasta boils, simmer chopped tomatoes in olive oil. Loosen the sauce with pasta water, toss with the pasta and serve with a green salad.",
      "Wie wäre es mit Tomatennudeln? Während die Nudeln kochen, Tomaten in Olivenöl dünsten. Mit Nudelwasser verdünnen und unter die Nudeln mischen. Dazu passt ein Salat.",
      "可以做番茄意面。煮面时用少许橄榄油炒软番茄，加一点煮面水调成酱汁，拌面后配一份沙拉。");
  if (/^(?:(?:turkiye['’]?nin|turkiye) baskenti (?:ne(?:dir)?|nere(?:si|sidir)?|hangi sehir)|(?:what is the )?capital of (?:turkey|turkiye)|(?:was ist die )?hauptstadt der turkei|土耳其的首都(?:是哪里)?)$/u.test(text))
    return l("Türkiye’nin başkenti Ankara’dır.","Ankara is the capital of Türkiye.","Die Hauptstadt der Türkei ist Ankara.","土耳其的首都是安卡拉。");
  if (/^(?:neden )?(?:gokyuzu|hava) (?:neden |niye )?mavi(?: gorunur|dir)?$|^why is the sky blue$|^warum ist der himmel blau$|^天空为什么是蓝色的$/u.test(text))
    return l("Güneş ışığı atmosferdeki moleküllere çarptığında kısa dalga boylu mavi ışık kırmızıdan daha çok saçılır. Gökyüzünün farklı yönlerinden gözümüze ulaşan bu ışık göğü mavi gösterir. Buna Rayleigh saçılması denir.",
      "Air molecules scatter short blue wavelengths more strongly than red wavelengths. That scattered sunlight reaches us from across the sky. This is Rayleigh scattering.",
      "Luftmoleküle streuen kurzwelliges blaues Licht stärker als rotes. Dieses Licht erreicht uns aus allen Himmelsrichtungen. Das nennt man Rayleigh-Streuung.",
      "空气分子对短波蓝光的散射比对红光更强。来自天空各个方向的散射光使天空看起来是蓝色的，这叫瑞利散射。");
  if (/^(?:dunya (?:ile )?gunes|gunes (?:ile )?dunya).*(?:uzak|mesafe|kac km|kac kilometre)|^how far is (?:the )?(?:earth|sun) from (?:the )?(?:earth|sun)|^wie weit ist die erde von der sonne|^地球离太阳多远/u.test(text))
    return l("Dünya ile Güneş arasındaki ortalama uzaklık yaklaşık 149,6 milyon km’dir. Yörünge elips olduğu için yıl içinde değişir.","Earth is about 149.6 million km from the Sun on average. Its elliptical orbit changes the distance over the year.","Die Erde ist im Mittel rund 149,6 Millionen km von der Sonne entfernt. Der Abstand schwankt im Jahreslauf.","日地平均距离约为 1.496 亿千米。由于轨道呈椭圆形，实际距离随季节变化。");
  if (/^(?:su|saf su) kac derecede kaynar|^at what temperature does water boil|^wann kocht wasser|^水多少度沸腾/u.test(text))
    return l("Saf su 1 atmosfer basınçta yaklaşık 100 °C’de kaynar. Yükseğe çıkıldıkça basınç düşer ve su daha düşük sıcaklıkta kaynar.","Pure water boils at about 100 °C at 1 atm. At higher altitudes lower pressure reduces the boiling point.","Reines Wasser siedet bei 1 atm bei etwa 100 °C. In höheren Lagen sinkt der Siedepunkt mit dem Luftdruck.","纯水在一个标准大气压下约 100 °C 沸腾。海拔升高时气压降低，沸点也随之降低。");
  const subject = text.replace(/^(?:bana |what is (?:an? )?|was ist (?:ein[e]? )?|什么是)/u,"").replace(/(?: nedir| ne demek| anlat| acikla|是什么)$/u,"");
  if (/^(hiz|surat|speed|geschwindigkeit|速度)$/u.test(subject)) return l(
    "Ortalama sürat, toplam yolun geçen zamana bölümüdür. 120 km yol 2 saat sürerse 120 ÷ 2 = 60 km/sa. Fizikte ortalama hız için net yer değiştirme kullanılır. Başladığın yere dönersen ortalama hız sıfırdır.",
    "Average speed is distance divided by elapsed time. Covering 120 km in 2 hours gives 60 km/h. Average velocity uses displacement, so it is zero for a round trip.",
    "Mittleres Tempo ist der zurückgelegte Weg geteilt durch die Zeit. 120 km in 2 Stunden ergeben 60 km/h. Die mittlere gerichtete Geschwindigkeit ist bei Rückkehr zum Start null.",
    "平均速率等于总路程除以总时间。2 小时走 120 千米，平均速率为 60 千米/小时。平均速度用位移计算，所以回到起点时平均速度为零。");
  if (/^(yogunluk|ozkutle|density|dichte|密度)$/u.test(subject)) return l(
    "Yoğunluk birim hacimdeki kütledir. ρ = m / V. Hacmi 20 cm³ ve kütlesi 40 g olan cismin yoğunluğu 40 ÷ 20 = 2 g/cm³ olur.",
    "Density is mass per unit volume. With 40 g in 20 cm³, ρ = m / V = 2 g/cm³.",
    "Dichte ist Masse pro Volumen. Für 40 g bei 20 cm³ gilt ρ = m / V = 2 g/cm³.",
    "密度是单位体积的质量。质量 40 克，体积 20 立方厘米，则 ρ = m / V = 2 克/立方厘米。");
  if (/^(atom|原子)$/u.test(subject)) return l("Atom, bir elementin kimyasal kimliğini taşıyan en küçük birimdir. Çekirdeğindeki proton sayısı elementi belirler. Örneğin 6 protonlu bir atom karbondur.","An atom is the smallest unit retaining an element’s chemical identity. Its proton count determines the element. Six protons mean carbon.","Ein Atom ist die kleinste Einheit mit der chemischen Identität eines Elements. Die Protonenzahl bestimmt das Element. Sechs Protonen bedeuten Kohlenstoff.","原子是保留元素化学特征的最小单位。质子数决定元素种类，例如有 6 个质子的原子是碳。");
  if (/^(mol|mole|摩尔)$/u.test(subject)) return l("Mol, madde miktarının SI birimidir. Bir mol tam olarak 6,02214076 × 10²³ tanecik içerir. Örneğin 1 mol su yaklaşık 18,015 gramdır.","A mole is the SI unit of amount of substance. One mole contains exactly 6.02214076 × 10²³ entities. A mole of water weighs about 18.015 g.","Ein Mol ist die SI-Einheit der Stoffmenge. Es enthält genau 6,02214076 × 10²³ Teilchen. Ein Mol Wasser hat etwa 18,015 g Masse.","摩尔是物质的量的国际单位。1 摩尔含有恰好 6.02214076 × 10²³ 个指定粒子。1 摩尔水的质量约为 18.015 克。");
  if (/^(kuvvet|force|kraft|力)$/u.test(subject)) return l("Net kuvvet bir cismin hareketini değiştirir. Sabit kütlede F = m × a. Örneğin 3 kg kütleye 2 m/s² ivme vermek için 6 N net kuvvet gerekir.","A net force changes motion. For constant mass, F = m × a. Accelerating 3 kg at 2 m/s² takes 6 N.","Die resultierende Kraft ändert die Bewegung. Bei konstanter Masse gilt F = m × a. Für 3 kg und 2 m/s² sind 6 N nötig.","合力能改变运动状态。质量不变时 F = m × a，例如 3 kg 的物体以 2 m/s² 加速需要 6 N 合力。");
}

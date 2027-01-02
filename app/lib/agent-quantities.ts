import { showNumber } from "./agent-math";
import { fold } from "./search-text";
import type { Locale } from "./site";
import { convertUnits, units } from "./units";

type Unit = { category: string; key: string; label: string; factor: number };
type Conversion = { value: number; from: Unit; to: Unit };
type History = readonly { goal: string; usedContext?: boolean }[];
const aliases = new Map<string, Unit>();
const durations: Record<string, number> = {s:1, min:60, h:3600, d:86400, wk:604800};
function register(category: string, key: string, names: string) {
  const seconds = category === "time" && durations[key];
  const definition = seconds ? { label: key, factor: seconds } : units[category][key];
  const unit = { category, key, ...definition };
  if (category === "volume") unit.label = unit.label.toLowerCase();
  for (const name of names.split(" ")) aliases.set(name, unit);
}
register("length", "mm", "mm milimetre millimeter millimeters millimetres 毫米");
register("length", "cm", "cm santim santimetre centimeter centimeters centimetres zentimeter 厘米 公分");
register("length", "m", "m metre meter meters metres 米");
register("length", "km", "km kilometre kilometer kilometers kilometres 千米 公里");
register("length", "inch", "in inch inches inc zoll 英寸");
register("length", "ft", "ft foot feet fit fuss 英尺");
register("length", "mile", "mi mil mile miles meile meilen 英里");
register("mass", "mg", "mg miligram milligram milligrams 毫克");
register("mass", "g", "g gr gram grams gramm 克");
register("mass", "kg", "kg kilo kilogram kilograms kilogramm 公斤 千克");
register("mass", "lb", "lb lbs pound pounds libre 磅");
register("volume", "ml", "ml mililitre milliliter milliliters millilitres 毫升");
register("volume", "l", "l lt litre liter liters litres 升");
register("volume", "tsp", "tsp");
register("volume", "tbsp", "tbsp");
register("volume", "cup", "cup cups");
register("data", "B", "b byte bytes bayt 字节");
register("data", "kB", "kb kilobyte kilobytes kilobayt");
register("data", "MB", "mb megabyte megabytes megabayt");
register("data", "GB", "gb gigabyte gigabytes gigabayt");
register("data", "TB", "tb terabyte terabytes terabayt");
register("data", "KiB", "kib");
register("data", "MiB", "mib");
register("data", "GiB", "gib");
register("temperature", "C", "c °c celsius santigrat 摄氏度");
register("temperature", "F", "f °f fahrenheit fahrenhayt 华氏度");
register("temperature", "K", "k kelvin 开尔文");
register("time", "s", "s sn sec saniye second seconds sekunde sekunden 秒");
register("time", "min", "min dk dakika minute minutes minuten 分钟");
register("time", "h", "h hr sa saat hour hours stunde stunden 小时");
register("time", "wk", "wk hafta week weeks woche wochen 周 星期");
register("time", "d", "d gun day days tag tage 天");

// Internal reference is m/s. These are compound units, so resolve them
// before either a slash is treated as division or "saat" as a clock query.
for (const [label,factor,names] of [
  ["m/s",1,"m/s m/sn m/sec m/saniye mps 米/秒"],
  ["km/h",1/3.6,"km/h km/saat km/sa kmh kph 公里/小时 千米/小时"],
  ["mph",.44704,"mph mi/h mil/saat 英里/小时"],
  ["kn",1852/3600,"kn kt knot knots knoten 节"],
  ["ft/s",.3048,"ft/s ft/sec"],
] as const){
  for(const name of names.split(" "))aliases.set(name,{category:"speed",key:label,label,factor});
}
function normalize(input: string) {
  return fold(input).trim().replace(/[?。!]+$/u,"").trim().replace(/\s+/gu," ").replace(/° ([cf])/gu,"°$1").replaceAll("−","-")
    .replace(/\s*\/\s*/gu,"/").replace(/\bkilomet(?:er|re)s? per hour\b/gu,"km/h").replace(/\bmiles? per hour\b/gu,"mph")
    .replace(/\bmet(?:er|re)s? per second\b/gu,"m/s");
}
function number(raw: string) {
  return Number(raw.replace(",", "."));
}
const amount = /^([+-]?\d+(?:[.,]\d+)?)\s*(.*)$/u;
function parseConversion(text: string, previous?: Conversion): Conversion | undefined {
  if (previous) {
    const follow = text.match(/^(?:peki |ya |what about |and |und |那)(.+?)(?: olarak|呢)?$/u);
    if (follow) {
      const next = follow[1];
      if (/^[+-]?\d+(?:[.,]\d+)?$/u.test(next)) return { ...previous, value: number(next) };
      const to = aliases.get(next);
      if (to) return { ...previous, to };
    }
  }
  // Turkish case endings in “dakikayı saniyeye çevir” apply to known
  // units only. Never strip arbitrary text, abbreviations or numeric signs.
  const spoken=text.match(/^([+-]?\d+(?:[.,]\d+)?)\s*([\p{L}]+)\s+([\p{L}]+)\s+(?:cevir|donustur)(?:ir misin|ur musun|ebilir misin)?$/u);
  if (spoken) {
    const from=aliases.get(spoken[2])??aliases.get(spoken[2].replace(/y?[iu]$/u,""));
    const to=aliases.get(spoken[3])??aliases.get(spoken[3].replace(/y?[ae]$/u,""));
    if(from && to) return {value:number(spoken[1]),from,to};
  }
  const inverted = text.match(/^(?:how many|wie viele?) (.+?) (?:are there in|are in|in|sind|entsprechen) (.+)$/u);
  const match = (inverted?.[2] ?? text.replace(/^(?:convert |rechne |把)/u,"")).match(amount);
  if (!match) return;
  const unitText = match[2].replace(/^in /u,"inch ").replace(/ (to|in|kac|nach) in$/u," $1 inch");
  let pair = inverted ? [match[2],inverted[1]] : unitText
    .replace(/(?: eder| yapar| olur|dir|tir|dur|tur| um)$/u,"")
    .split(/\s*(?:\bkac\b|\bto\b|\bin\b|\binto\b|\bnach\b|=|等于多少|等于|是多少|有多少|换算成|多少|转为|转成)\s*/u);
  if (pair.length === 1) pair = pair[0].split(" ");
  if (pair.length !== 2) return;
  const from = aliases.get(pair[0]), to = aliases.get(pair[1]);
  if (from && to) return { value: number(match[1]), from, to };
}

const ambiguous = {
  tr:"Binlik ayırıcı kullanmadan yazın. Üç ondalık basamak için sona bir sıfır ekleyin.",
  en:"Omit thousands separators. For three decimal places, add a trailing zero.",
  de:"Lass Tausendertrennzeichen weg. Bei drei Dezimalstellen hänge eine Null an.",
  zh:"请去掉千位分隔符。若有三位小数，请在末尾加一个零。",
};
const unclear = (text: string) => /\b[1-9]\d{0,2}[.,]\d{3}(?!\d)/u.test(text);
function valid({ value, from, to }: Conversion) {
  return from.category === to.category && (from.category === "temperature"
    ? value >= (from.key === "K" ? 0 : from.key === "C" ? -273.15 : -459.67)
    : value >= 0);
}
function recentConversion(history: History) {
  let current: Conversion | undefined;
  for (const turn of history) {
    const text = normalize(turn.goal);
    current = unclear(text) || /\d{13}/u.test(text) ? undefined : parseConversion(text, turn.usedContext ? current : undefined);
    if (current && !valid(current)) current = undefined;
  }
  return current;
}
const followUp = {
  tr: (n: string) => "Peki " + n + "?", en: (n: string) => "What about " + n + "?",
  de: (n: string) => "Und " + n + "?", zh: (n: string) => "那" + n + "呢？",
};
const alternatives: Record<string, string[]> = {
  length:["cm","m","km"], mass:["g","kg","mg"], volume:["ml","l"], data:["MB","GB","kB"],
  speed:["m/s","km/h","mph"],temperature:["°C","°F","K"], time:["min","h","s"],
};
export function quantitySuggestions(history: History, locale: Locale) {
  const recent = recentConversion(history);
  if (!recent) return [];
  const options = [recent.value === 10 ? "25" : "10"];
  const alt = alternatives[recent.from.category].find(label => label !== recent.from.label && label !== recent.to.label);
  if (alt) options.push(alt);
  return options.map(followUp[locale]);
}

function convert(request: Conversion, locale: Locale) {
  const { from, to, value } = request;
  if (from.category !== to.category) {
    if ([from.category,to.category].includes("mass") && [from.category,to.category].includes("volume")) {
      return {tr:"Hacim ve kütle arasında geçiş için maddenin yoğunluğu gerekir. Kütle = hacim × yoğunluk.",en:"Converting volume and mass requires the density of the substance. Mass = volume × density.",de:"Dafür brauchst du die Dichte des Stoffs. Masse = Volumen × Dichte.",zh:"体积与质量之间的换算需要物质的密度。质量 = 体积 × 密度。"}[locale];
    }
    return {tr:"Bu birimler farklı büyüklükleri ölçüyor.",en:"These units measure different quantities.",de:"Diese Einheiten messen verschiedene Größen.",zh:"这两个单位表示不同的物理量。"}[locale];
  }
  if (!valid(request)) return from.category === "temperature"
    ? {tr:"Bu sıcaklık mutlak sıfırın altında.",en:"This temperature is below absolute zero.",de:"Diese Temperatur liegt unter dem absoluten Nullpunkt.",zh:"此温度低于绝对零度。"}[locale]
    : {tr:"Sıfır veya pozitif bir miktar yazın.",en:"Enter zero or a positive amount.",de:"Gib null oder eine positive Menge ein.",zh:"请输入零或正数。"}[locale];
  const fmt = (n: number) => showNumber(locale, n);
  const result = from.category === "time" || from.category === "speed" ? value * from.factor / to.factor : convertUnits(value, from.category, from.key, to.key);
  const answer = fmt(value) + " " + from.label + " = " + fmt(result) + " " + to.label;
  if (from.key === to.key || value===1 && from.category!=="temperature") return answer;
  if (from.category === "volume" && [from.key,to.key].some(key => ["cup","tbsp","tsp"].includes(key))) {
    return answer + "\n" + {tr:"ABD ölçüleri",en:"US measures",de:"US-Maße",zh:"美制单位"}[locale] + " · 1 " + from.label + " = " + fmt(from.factor / to.factor) + " " + to.label;
  }
  if (from.category !== "temperature") return answer + "\n1 " + from.label + " = " + fmt(from.factor / to.factor) + " " + to.label;
  const c = from.key === "C" ? fmt(value) : from.key === "F" ? "(" + fmt(value) + " − 32) × 5 ÷ 9" : fmt(value) + " − " + fmt(273.15);
  const expr = to.key === "C" ? c : to.key === "K" ? c + " + " + fmt(273.15) : "(" + c + ") × 9 ÷ 5 + 32";
  return answer + "\n" + expr + " = " + fmt(result);
}

export function quantityAnswer(input: string, locale: Locale, history: History) {
  if (input.length > 1200 || /[\r\n]|\d{13}/u.test(input)) return;
  const text = normalize(input);
  if (text.length > 180) return statistics(text, locale);
  const span=text.match(/^(\d{1,7})\s*(?:hafta|weeks?|wochen?|周)\s*(?:ve |and |und )?(\d{1,4})\s*(?:gun|days?|tage?|天)\s*(?:kac|in|to|等于多少|是多少)\s*(\p{L}+?)(?: eder)?$/u);
  if(span){
    const target=aliases.get(span[3]);
    if(target?.category!=="time")return;
    const days=Number(span[1])*7+Number(span[2]);
    return {answer:span[1]+" × 7 + "+span[2]+" = "+showNumber(locale,days)+" d"+
      (target.key==="d"?"":" = "+showNumber(locale,days*durations.d/target.factor)+" "+target.label)};
  }
  const mixed = text.match(/^(\d{1,8})\s*(?:saat|sa|h|hours?|stunden?|小时)\s*(?:ve |and |und )?(\d{1,2})\s*(?:dakika|dk|min|minutes?|minuten|分钟)\s*(?:kac|in|to|等于多少|是多少)\s*(\p{L}+)$/u);
  if (mixed) {
    const target = aliases.get(mixed[3]);
    if (target?.category !== "time") return;
    const minutes = number(mixed[1])*60 + number(mixed[2]);
    const fmt = (n: number) => showNumber(locale,n);
    const base = fmt(number(mixed[1])) + " h " + fmt(number(mixed[2])) + " min = " + fmt(minutes * 60 / target.factor) + " " + target.label;
    return {answer: base + "\n" + fmt(number(mixed[1])) + " × 60 + " + fmt(number(mixed[2])) + " = " + fmt(minutes) + " min"};
  }
  // Convert each operand to the requested unit before applying the sign.
  const compound=text.match(/^(\d+(?:[.,]\d+)?)\s*(\p{L}+)\s*(ve|and|und|arti|\+|eksi|-|minus|加|减)\s*(\d+(?:[.,]\d+)?)\s*(\p{L}+)\s*(?:toplami? |insgesamt )?(?:kac|in|to|是多少|等于多少)\s*(\p{L}+?)(?: eder)?$/u);
  if(compound && !unclear(text)){
    const [,x,a,join,y,b,c]=compound;
    const first=aliases.get(a),second=aliases.get(b),to=aliases.get(c);
    if(!first||!second||!to||first.category!==to.category||second.category!==to.category||
       to.category==="temperature"||to.category==="time"&&!/[-+]|minus|eksi|arti|加|减/u.test(join))return;
    const f=(n:number)=>showNumber(locale,n);
    const left=number(x)*first.factor/to.factor, right=number(y)*second.factor/to.factor;
    const subtract=/minus|eksi|-|减/u.test(join);
    const result=left+(subtract?-right:right);
    if(!Number.isFinite(result)||Math.abs(result)>Number.MAX_SAFE_INTEGER)return;
    return {answer:f(left)+" "+to.label+(subtract?" − ":" + ")+f(right)+" "+to.label+" = "+f(result)+" "+to.label};
  }
  const direct = parseConversion(text);
  const conversion = direct ?? (history.length ? parseConversion(text, recentConversion(history)) : undefined);
  if (conversion) {
    if (unclear(text)) return {answer: ambiguous[locale]};
    return {answer: convert(conversion, locale), usedContext: !direct};
  }
  return statistics(text, locale);
}

export function listStatistic(input:string,locale:Locale,operation:string){
  if(input.length>200 || /[\r\n]/u.test(input))return;
  return statistics(normalize(input),locale,operation);
}

function statistics(text: string, locale: Locale, override?:string) {
  const request = text.replace(/^(?:what is the |calculate the |hesapla |berechne den |求)/u,"")
    .replace(/ sayilarinin | degerlerinin /u," ").replace("aritmetik ortalama","ortalama")
    .replace(/(?: kac(?:tir)?| nedir| hesapla|是多少)$/u,"");
  const prefix = request.match(/^(ortalama|medyan|toplam|mod|mode|modus|average|mean|median|sum|minimum|maximum|range|durchschnitt|summe|spannweite)(?: of| von)?[: ]+(.+)$/u);
  const suffix = request.match(/^(.+?)(?:['’]?(?:nin|nun|in|un))?(?: |的)?(modu|en buyugu|en kucugu|众数|ortalamasi|medyani|toplami|minimumu|maksimumu|acikligi|平均值|平均数|中位数|总和|最大值|最小值|极差)$/u);
  const operation = prefix?.[1] ?? suffix?.[2];
  const raw = prefix?.[2] ?? suffix?.[1];
  if (!operation || !raw) return;
  const metric=override??operation;
  const median = /medyan|median|中位数/u.test(metric);
  // A comma adjoining digits may be a decimal separator. Accept unambiguous lists only.
  const parts = /^[-+]?\d+(?:,[-+]?\d+){2,}$/u.test(raw)
    ? raw.split(",")
    : raw.split(/,\s+|\s*[;、]\s*|\s+(?:ve|and|und)\s+|\s+|和/u);
  if (parts.length > 100 || parts.length < 2 || parts.some(token => !/^[+-]?\d+(?:[.,]\d+)?$/u.test(token))) return;
  if (unclear(raw)) return {answer: ambiguous[locale]};
  const nums = parts.map(number);
  const fmt = (n: number) => showNumber(locale,n);
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  if(/^(?:mod[eu]?s?|众数)$/u.test(metric)){
    const freq=new Map<number,number>();
    for(const n of nums)freq.set(n,(freq.get(n)??0)+1);
    const max=Math.max(...freq.values());
    const most=[...freq].filter(([,n])=>n===max).map(([n])=>fmt(n));
    return {answer:most.length===freq.size?
      l("Tüm değerler aynı sıklıkta. Tek bir mod yok.","All values occur equally often. There is no unique mode.","Alle Werte sind gleich häufig. Kein eindeutiger Modus.","各值频数相同，没有唯一众数。"):
      l("Mod","Mode","Modus","众数")+" = "+most.join(" · ")+" ("+max+"×)"};
  }
  const lo=Math.min(...nums),hi=Math.max(...nums);
  if(/minimum|en kucu[kg]|最小值/u.test(metric))return {answer:l("En küçük","Minimum","Minimum","最小值")+" = "+fmt(lo)};
  if(/maximum|maksimum|en buyu[kg]|最大值/u.test(metric))return {answer:l("En büyük","Maximum","Maximum","最大值")+" = "+fmt(hi)};
  if(/range|aciklik|acikligi|spannweite|极差/u.test(metric))return {answer:l("Açıklık","Range","Spannweite","极差")+" = "+fmt(hi)+" − "+fmt(lo)+" = "+fmt(hi-lo)};
  if(/sum|toplam|总和/u.test(metric))return {answer:l("Toplam","Sum","Summe","总和")+" = "+fmt(nums.reduce((a,b)=>a+b,0))};
  if (median) {
    nums.sort((a,b) => a-b);
    const i = Math.floor(nums.length / 2);
    const result = nums.length % 2 ? nums[i] : (nums[i-1]+nums[i])/2;
    const title = {tr:"Medyan",en:"Median",de:"Median",zh:"中位数"}[locale];
    return {answer:title + " = " + fmt(result) + "\n" + nums.map(fmt).join(" · ")};
  }
  const sum = nums.reduce((a,b) => a+b, 0);
  const title = {tr:"Ortalama",en:"Average",de:"Durchschnitt",zh:"平均值"}[locale];
  return {answer:title + " = " + fmt(sum / nums.length) + "\n" + fmt(sum) + " ÷ " + nums.length + " = " + fmt(sum / nums.length)};
}

export function percentageChange(text: string, locale: Locale) {
  if (text.length > 180 || /\d{13}/u.test(text)) return;
  const patterns = {
    tr: /^(\d+(?:[.,]\d+)?)\s*(?:tl|lira)?['’]?(?:dan|den|tan|ten)?\s+(\d+(?:[.,]\d+)?)\s*(?:tl|lira)?['’]?(?:y?[ae])?(?: oldu| cikti| dustu| yukseldi)?[ ,]+(?:yuzde kac|%\s*kac|yuzdesel)(?: (?:artis|artti|artar|degisim|degisti|azaldi|azalis|dusus|zam|dustu|indirim))?$/u,
    en: /^(?:what (?:is|was) the )?percent(?:age)? (?:change|increase|decrease) from (\d+(?:[.,]\d+)?) to (\d+(?:[.,]\d+)?)$/u,
    de: /^(?:prozentuale anderung|prozentuale steigerung|prozentuale veranderung) von (\d+(?:[.,]\d+)?) auf (\d+(?:[.,]\d+)?)$/u,
    zh: /^从\s*(\d+(?:[.,]\d+)?)\s*到\s*(\d+(?:[.,]\d+)?)\s*(?:变化|增加|减少|增长)(?:了)?百分之几$/u,
  };
  const spoken=normalize(text).match(/^(?:\p{L}{2,24} )?(\d+(?:[.,]\d+)?) (lira|tl|euro|dolar|kg|kilo|metre)(?:dan|den) (\d+(?:[.,]\d+)?) \2(?:ya|ye|a|e)? (?:cikarsa|duserse|yukselirse|cikti|dustu|olursa) yuzde kac (?:artar|azalir|degisir|artti|azaldi)$/u);
  const match = spoken?[spoken[0],spoken[1],spoken[3]]:normalize(text).replace(/(\d) sayisi /u,"$1 ").replace(/\. (?=yuzde )/u," ").match(patterns[locale]);
  if (!match) return;
  if (unclear(text)) return {answer: ambiguous[locale]};
  const a = number(match[1]), b = number(match[2]);
  const fmt = (n: number) => showNumber(locale,n);
  const tool = "yuzde-degisim-hesaplayici";
  if (a === 0) return {tool,answer:{
    tr:"Başlangıç sıfırken göreli değişim tanımsız. Mutlak fark ",
    en:"Percentage change from zero is undefined. Absolute difference ",
    de:"Bei einem Startwert von null ist die prozentuale Änderung undefiniert. Absolute Differenz ",
    zh:"初始值为零时，百分比变化无定义。绝对差为",
  }[locale] + fmt(b) + "."};
  const change = (b-a)/a*100;
  const label = {tr:["artış","azalış","değişim"],en:["increase","decrease","change"],de:["Anstieg","Rückgang","Änderung"],zh:["上升","下降","变化"]}[locale][b > a ? 0 : b < a ? 1 : 2];
  const rate = fmt(Math.abs(change));
  const result = locale === "tr" ? "%" + rate + " " + label : locale === "zh" ? label + rate + "%" : rate + "% " + label;
  return {tool,answer:result + "\n(" + fmt(b) + " − " + fmt(a) + ") ÷ " + fmt(a) + " × 100 = " + fmt(change)};
}

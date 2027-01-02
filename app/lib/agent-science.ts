import type { Locale } from "./site";
import { fold } from "./search-text";
import { showNumber } from "./agent-math";

// Approximate standard atomic weights for introductory examples. Unknown
// elements, charges, hydrates and isotope notation must not be guessed.
const weights: Record<string, number> = {
  H:1.008, He:4.0026, Li:6.94, Be:9.0122, B:10.81, C:12.011, N:14.007,
  O:15.999, F:18.998, Ne:20.18, Na:22.99, Mg:24.305, Al:26.982, Si:28.085,
  P:30.974, S:32.06, Cl:35.45, Ar:39.948, K:39.098, Ca:40.078, Ti:47.867,
  Cr:51.996, Mn:54.938, Fe:55.845, Co:58.933, Ni:58.693, Cu:63.546,
  Zn:65.38, Br:79.904, Ag:107.868, I:126.904, Ba:137.327, Au:196.967,
  Hg:200.592, Pb:207.2, Sn:118.71, Pt:195.084,
};

function composition(formula: string) {
  if (!formula || formula.length > 64) return;
  const tokens = formula.match(/[A-Z][a-z]?|\d+|[()]/g);
  if (!tokens || tokens.join("") !== formula) return;
  let pos = 0;
  function group(depth: number): Map<string, number> | undefined {
    const counts = new Map<string, number>();
    while (tokens && pos < tokens.length && tokens[pos] !== ")") {
      const symbol = tokens[pos++];
      const unit = symbol === "(" && depth < 4 ? group(depth + 1)
        : Object.hasOwn(weights, symbol) ? new Map([[symbol, 1]]) : undefined;
      if (!unit?.size || (symbol === "(" && tokens[pos++] !== ")")) return;
      const amount = tokens[pos] && /^\d/.test(tokens[pos]) ? tokens[pos++] : "1";
      if (!/^[1-9]\d{0,2}$/.test(amount)) return;
      for (const [element, count] of unit) counts.set(element, (counts.get(element) ?? 0) + count * Number(amount));
    }
    return counts;
  }
  const counts = group(0);
  return pos === tokens.length && counts?.size ? counts : undefined;
}

const substances: [RegExp, string, string[]][] = [
  [/^(?:su(?:yun)?|water|wasser|水)$/u, "H2O", ["su", "water", "Wasser", "水"]],
  [/^(?:karbondioksit(?:in)?|carbon dioxide|kohlendioxid|二氧化碳)$/u, "CO2", ["karbondioksit", "carbon dioxide", "Kohlendioxid", "二氧化碳"]],
  [/^(?:sofra tuzu(?:nun)?|sodyum klorur(?:un)?|tuzun|table salt|sodium chloride|kochsalz|natriumchlorid|食盐|氯化钠)$/u, "NaCl", ["sodyum klorür", "sodium chloride", "Natriumchlorid", "氯化钠"]],
  [/^(?:glikoz(?:un)?|glukoz(?:un)?|glucose|glukose|葡萄糖)$/u, "C6H12O6", ["glikoz", "glucose", "Glukose", "葡萄糖"]],
  [/^(?:metan(?:in)?|methane?|甲烷)$/u, "CH4", ["metan", "methane", "Methan", "甲烷"]],
  [/^(?:amonyak|amonyagin|ammonia|ammoniak|氨)$/u, "NH3", ["amonyak", "ammonia", "Ammoniak", "氨"]],
];

function chemicalAnswer(input: string, locale: Locale) {
  const norm = input.normalize("NFKC").trim().replace(/[?？.。]+$/u,"");
  const conversion = norm.match(/^(\d+(?:[.,]\d+)?)\s*(g|gram|mol)\s+(.+?)\s+(?:kaç|kac)\s+(mol|gram|g)(?:dür|dur|dır|dir)?$/iu);
  const question = fold(conversion ? conversion[3] + " mol kütlesi" : norm);
  const task = /(?:mol(?:ar)? (?:kutle(?:si)?|agirligi|mass|masse)|molekul (?:kutlesi|agirligi)|molecular (?:weight|mass)|molmasse|摩尔质量|分子量|(?:kimyasal )?formul[u]?|(?:chemical )?formula|summenformel|化学式|kac atom|atom sayisi|how many atoms|wie viele atome|几个原子)/u;
  const match = question.match(task);
  if (!match && !/^(?:h2o|nacl|co2|ch4|nh3|c6h12o6)(?: nedir)?$/.test(question)) return;
  const stem = question.replace(task, " ").replace(/^(?:what is|what's|was ist|how many|kac|hesapla|calculate|berechne|计算|求)\s*/u, "")
    .replace(/\b(?:the|of|in|von|die|der|icin|icinde|icerir|bulunur|vardir|var|nedir|kac(?:tir)?|hesapla|bul|g\/mol)\b|的|是多少|有/gu," ")
    .replace(/['’](?:nin|nun|in|un|de|da|te|ta)\b/gu,"").replace(/[:\s]+/g," ").trim();
  const known = substances.find(([re,formula]) => re.test(stem) || (formula.toLowerCase() === stem && (norm.includes(formula) || !/[A-Z]/.test(norm))));
  const raw = (conversion?.[3] ?? norm).match(/(?<![\p{L}\d(])(?:[A-Z][a-z]?\d*|\([A-Za-z\d()]+\)\d*)+(?![\p{L}\d)])/gu);
  const formula = known?.[1] ?? raw?.find(token => fold(token) === stem);
  const counts = formula && composition(formula);
  if (!counts || !formula) {
    if (match && !/formul|化学式/u.test(match[0]) && !/[\n]/.test(input))
      return {tr:"Desteklenen tek bir bileşiği doğru büyük/küçük harflerle yazın. Örnek: Ca(OH)2 mol kütlesi. İyonlar ve hidratlar kapsam dışı.",en:"Use one supported neutral formula with exact casing, e.g. molar mass of Ca(OH)2. Ions and hydrates are unsupported.",de:"Eine unterstützte neutrale Formel mit korrekter Schreibweise eingeben, z. B. Molmasse von Ca(OH)2. Keine Ionen oder Hydrate.",zh:"请输入单个受支持的中性化学式并注意大小写，例如 Ca(OH)2 的摩尔质量。不支持离子或水合物。"}[locale];
    return;
  }
  const fmt = (n:number) => showNumber(locale,n);
  const parts = [...counts];
  const total = parts.reduce((sum,[,n]) => sum+n,0);
  const mass = parts.reduce((sum,[key,n]) => sum+weights[key]*n,0);
  if (conversion) {
    const value = Number(conversion[1].replace(",","."));
    const toGrams = conversion[2].toLowerCase() === "mol";
    if (!Number.isFinite(value) || toGrams === (conversion[4].toLowerCase() === "mol")) return;
    return formula + " · M ≈ " + fmt(mass) + " g/mol\n" + (toGrams
      ? "m = n × M = " + fmt(value) + " × " + fmt(mass) + " ≈ " + fmt(value*mass) + " g"
      : "n = m / M = " + fmt(value) + " ÷ " + fmt(mass) + " ≈ " + fmt(value/mass) + " mol");
  }
  const name = known?.[2][["tr","en","de","zh"].indexOf(locale)];
  const atoms = {tr:"Formül birimindeki atom sayısı",en:"Atoms per formula unit",de:"Atome pro Formeleinheit",zh:"每个化学式单位的原子数"}[locale];
  const breakdown = parts.map(([key,n]) => `${key} × ${n}`).join(" + ");
  const label = {tr:"Mol kütlesi",en:"Molar mass",de:"Molmasse",zh:"摩尔质量"}[locale];
  return `${formula}${name ? " · "+name : ""}\n${atoms}: ${total} (${breakdown})\n${label}: ${parts.map(([key,n])=>`${n} × ${fmt(weights[key])}`).join(" + ")} ≈ ${fmt(mass)} g/mol`;
}

function physicsAnswer(text: string, locale: Locale) {
  const fmt = (v:number) => showNumber(locale,v);
  const numbers = text.replace(/m\s*\/\s*s(?:\^?2|²)/gu,"acc").replaceAll("cm3","ml");
  const normalized = numbers.replace(/(?<=\d),(?=\d)/gu,".");
  const count = normalized.match(/\d+(?:\.\d+)?/gu);
  if (count?.length !== 2 || /[-−]\s*\d/.test(normalized) || count.some(n=>n.length > 14)) return;
  const value = (unit:string) => {
    const match = normalized.match(new RegExp("([0-9]+(?:[.][0-9]+)?)\\s*(?:"+unit+")(?![a-z0-9/])","u"));
    return match ? Number(match[1]) : undefined;
  };
  const kg = value("kg|kilogram|千克"), g = value("g|gr|gram|grams|gramm|克");
  const acc = value("acc"), speed = value("m/s"), volume = value("ml|cm³|毫升");
  const volts = value("v|volt|伏"), amps = value("a|amper|ampere|安"), ohms = value("ohm|ω|欧姆");
  const km = value("km|kilometre|kilometers?|千米"), m = value("m|metre|meters?|米");
  const hours = value("saat(?:te|lik)?|h|hours?|stunden?|小时"), minutes = value("dakika(?:da)?|dk|min|minutes?|minuten|分钟"), seconds = value("saniye(?:de)?|s|seconds?|sekunden|秒");
  const divide = (name:string,a:number,b:number,unit:string) => b===0
    ? {tr:"Payda sıfır olamaz. Verilen değerleri kontrol edin.",en:"The denominator cannot be zero. Check the values.",de:"Der Nenner darf nicht null sein. Prüfe die Werte.",zh:"分母不可为零，请核对数值。"}[locale]
    : `${name} = ${fmt(a)} ÷ ${fmt(b)} = ${fmt(a/b)} ${unit}`;
  const force=value("newtons?|n|牛顿"),kph=value("km/(?:h|sa|saat|stunde)|千米/小时");
  if(force!=null && kg!=null && /ivme|acceleration|beschleunigung|加速度/u.test(text))
    return divide("a = F / m",force,kg,"m/s²");
  if(force!=null && acc!=null && /kutle|mass|质量/u.test(text))
    return divide("m = F / a",force,acc,"kg");
  if((speed!=null || kph!=null) && (seconds!=null || minutes!=null || hours!=null) &&
      /yol|mesafe|kac (?:kilo)?metre|kac km|distance|how far|strecke|wie weit|路程|多远/u.test(text) &&
      !/ivme|hizlan|accelerat|beschleunig|加速/u.test(text)){
    const v=speed??kph!/3.6;
    const sec=seconds??(minutes!=null?minutes*60:hours!*3600);
    const distance=v*sec;
    return "d = v × t = "+fmt(v)+" m/s × "+fmt(sec)+" s = "+fmt(distance)+" m"+
      (distance>=1000 || /km|kilometre/u.test(text)?" = "+fmt(distance/1000)+" km":"");
  }
  if (kg != null && acc != null && /kuvvet|force|kraft|力/u.test(text))
    return `F = m × a = ${fmt(kg)} × ${fmt(acc)} = ${fmt(kg*acc)} N`;
  if (kg != null && speed != null && /kinetik|kinetic|kinetische|动能/u.test(text))
    return `Eₖ = ½ × m × v² = ½ × ${fmt(kg)} × ${fmt(speed)}² = ${fmt(kg*speed**2/2)} J`;
  if (g != null && volume != null && /yogunlu[kğg]|ozkutle|density|dichte|密度/u.test(text))
    return divide("ρ = m / V",g,volume,"g/cm³");
  if (volts!=null && ohms!=null && /akim|current|strom|电流/u.test(text)) return divide("I = U / R",volts,ohms,"A");
  if (volts!=null && amps!=null && /direnc|resistance|widerstand|电阻/u.test(text)) return divide("R = U / I",volts,amps,"Ω");
  if (amps!=null && ohms!=null && /gerilim|volt|spannung|电压/u.test(text))
    return `U = I × R = ${fmt(amps)} × ${fmt(ohms)} = ${fmt(amps*ohms)} V`;
  if ((km!=null || m!=null) && (hours!=null || minutes!=null || seconds!=null) && /hiz|surat|speed|geschwindigkeit|速度/u.test(text)) {
    const distance = km != null ? km*1000 : m!;
    const time = hours != null ? hours*3600 : minutes != null ? minutes*60 : seconds!;
    const result = divide("v = d / t", distance, time, "m/s");
    return time ? `${result} = ${fmt(distance/time*3.6)} km/h` : result;
  }
}

export function scienceAnswer(input: string, locale: Locale) {
  if (input.length > 180 || /[\n;]/.test(input)) return;
  const text = fold(input.trim());
  if (/\b(?:pdf|csv|json|excel|sql)\b/.test(text)) return;
  return physicsAnswer(text,locale) ?? chemicalAnswer(input,locale);
}

// Preserve case (Co and CO differ). Only carry a formula between adjacent
// questions about composition, never infer it from an unrelated number.
export function formulaReply(goals:string[],locale:Locale) {
  let current:{formula:string;counts:Map<string,number>;mass:boolean;factor:number}|undefined;
  let usedContext=false;
  for(const goal of goals){
    const input=goal.normalize("NFKC").trim().replace(/[?？.。]+$/u,"");
    const t=fold(input);
    if(/[+·→=\[\]\n]|izotop|isotope|atom numarasi|atomic number|iyon|oksid|tepkime/u.test(t) || input.length>135){
      current=undefined;continue;
    }
    const mass=/mol(?:ar|are)? (?:kutle|mass)|molmasse|摩尔质量|bir mol .*kac gram/u.test(t);
    const count=/atom(?:lari|e|s| sayi| adedi|dan|u)?\b|原子/u.test(t) && /kac|toplam|say|adedi|count|many|wie viel|多少/u.test(t);
    const matches=[...input.matchAll(/(?<![a-zA-Z0-9])(\d{1,3})?((?:[A-Z][a-z]?\d*|\([A-Za-z\d()]+\)\d*)+)(?![a-zA-Z0-9])/gu)]
      .filter(m=>composition(m[2]) && (m[2].length>1 || input.startsWith(m[0]+" ")));
    const again=/^(?:peki|ya |what about|and |und |那)/u.test(t);
    const previous=current;
    current=undefined;
    if(matches.length>1 || (!mass&&!count&&!(again&&previous)))continue;
    const hit=matches[0];
    if(!hit && !/^(?:peki |ya |and |und )?(?:(?:toplam )?atom sayisi|mol(?:ar)? kutlesi|molar mass|number of atoms|molmasse|原子数|摩尔质量)(?: kac| nedir)?$/u.test(t))continue;
    if(hit && /\d/u.test(input.replace(hit[0],"")))continue;
    const formula=hit?.[2]??previous?.formula;
    const factor=hit?Number(hit[1]??1):previous?.factor??1;
    const counts=formula?composition(formula):undefined;
    if(!formula || !counts || factor<1 || (mass && factor!==1))continue;
    usedContext=!hit || !(mass||count);
    current={formula,factor,counts,mass:mass||(!count && !!previous?.mass)};
  }
  if(!current)return;
  const {counts,mass,formula,factor}=current;
  const fmt=(n:number)=>showNumber(locale,n);
  const items=[...counts];
  const amount=items.reduce((total,[symbol,n])=>total+n*factor*(mass?weights[symbol]:1),0);
  if(!Number.isSafeInteger(Math.round(amount)))return;
  const breakdown=items.map(([key,n])=>key+" = "+fmt(n*factor)+(mass?" × "+fmt(weights[key]):"")).join(" · ");
  return {answer:(factor>1?factor+" × ":"")+formula+(mass?" ≈ ":" = ")+fmt(amount)+(mass?" g/mol":" "+({tr:"atom",en:"atoms",de:"Atome",zh:"个原子"})[locale])+"\n"+breakdown,usedContext};
}

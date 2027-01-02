import { fold } from "./search-text";
import type { Locale } from "./site";

export const showNumber = (locale: Locale, value: number) =>
  new Intl.NumberFormat(locale, { maximumSignificantDigits: 12 }).format(Object.is(value, -0) ? 0 : value);

// Consume the entire input. Substring matching can silently drop a final
// exponent or evaluate a fragment of an unsupported formula.
function evaluate(source: string) {
  const tokens = source.match(/\d+(?:\.\d+)?|[^\s]/gu) ?? [];
  let index = 0;
  const take = (token: string) => {
    if (tokens[index] !== token) return false;
    index++;
    return true;
  };
  function primary(): number {
    if (take("(")) {
      const value = sum();
      if (!take(")")) throw Error("syntax");
      return value;
    }
    if (take("√")) {
      const value = primary();
      if (value < 0) throw Error("root");
      return Math.sqrt(value);
    }
    if (take("π")) return Math.PI;
    const token = tokens[index++];
    if (!token || !/^\d/.test(token)) throw Error("syntax");
    return Number(token);
  }
  function factor(): number {
    if (take("-")) return -factor();
    if (take("+")) return factor();
    let value = primary();
    if (take("%")) value /= 100;
    else if (take("!")) {
      if (!Number.isInteger(value) || value < 0 || value > 170) throw Error("factorial");
      let product = 1;
      for (let n = 2; n <= value; n++) product *= n;
      value = product;
    }
    if (take("^")) {
      const power = factor();
      if (value === 0 && power <= 0) throw Error("range");
      value **= power;
    }
    if (!Number.isFinite(value)) throw Error("range");
    return value;
  }
  function term() {
    let value = factor();
    while (index < tokens.length) {
      if (take("*")) value *= factor();
      else if (take("/")) {
        const divisor = factor();
        if (!divisor) throw Error("zero");
        value /= divisor;
      } else if (["(", "π", "√"].includes(tokens[index])) value *= factor();
      else break;
    }
    return value;
  }
  function sum() {
    let value = term();
    while (index < tokens.length) {
      if (take("+")) value += term();
      else if (take("-")) value -= term();
      else break;
    }
    return value;
  }
  const value = sum();
  if (index !== tokens.length) throw Error("syntax");
  if (!Number.isFinite(value)) throw Error("range");
  return value;
}

function linearSide(side: string) {
  // ax+b or b. Do not coerce any non-linear terms to a coefficient.
  const match = side.match(/^([+-]?)(?:(\d+(?:\.\d+)?)\*?)?x(?:([+-]\d+(?:\.\d+)?))?$/);
  if (match) return [(match[1] === "-" ? -1 : 1) * Number(match[2] ?? 1), Number(match[3] ?? 0)];
  if (/^[+-]?\d+(?:\.\d+)?$/.test(side)) return [0, Number(side)];
}

function solve(input: string, locale: Locale): string | { expression: string; value: number } | undefined {
  if (!input.trim() || input.length > 160 || /[\n\r]/.test(input)) return;
  const l = (tr:string, en:string, de:string, zh:string) => ({tr,en,de,zh})[locale];
  const fmt = (n: number) => showNumber(locale, n);
  let text = fold(input.trim().replaceAll("²","^2").replaceAll("³","^3"))
    .replace(/[?？。]+$/u,"").trim()
    .replace(/^(?:(?:lutfen|please|bitte)\s+)?(?:hesapla|islem|sonucu|coz|calculate|compute|solve|what is|what's|how much is|berechne|wie viel ist|was ist|lose|计算|求解|求)\s*[:：]?\s*/u,"")
    .replace(/[,;]\s*(?=(?:x kac|find x|solve for x|x nedir|was ist x|求x)$)/u," ")
    .replace(/(?:solve for x|was ist x|求x)$/u,"")
    .replace(/\s*(?:(?:isleminin )?sonucu\s*)?(?:(?:ise\s+)?x\s+)?(?:kac(?:tir| eder| yapar| olur)?|nedir|esittir|hesapla|coz|denklemini coz|find x|是多少|等于多少|等于几)\s*$/u,"")
    .replace(/\s*=\s*$/,"").trim()
    .replace(/(?<=\d),(?=\d)/g,".").replace(/[−–]/g,"-").replace(/[×·]/g,"*").replace(/÷/g,"/");
  if (!text || /\d{16}/.test(text) || !/[\dπ]/u.test(text) || /^\d{4}-\d\d?-\d\d?$/.test(text)) return;
  const percentage = text.match(/^(\d+(?:\.\d+)?)\s*(tl|lira)?['’]?(?:nin|nun|in|un)?\s*(?:yuzde\s*|%\s*)(\d+(?:\.\d+)?)['’]?(?:si|su|i|u)?$/u);
  if (percentage) {
    const [, amount, currency, rate] = percentage;
    const result = Number(amount) * Number(rate) / 100;
    return fmt(Number(amount)) + " × " + fmt(Number(rate)) + " ÷ 100 = " + fmt(result) + (currency ? " TL" : "");
  }
  const geometry = text.match(/^(?:(?:bir )?(?:kenari|kenar uzunlugu|yaricapi|capi) )?(\d+(?:\.\d+)?)\s*(cm|m|mm)?(?: olan)? (?:bir )?(kare|daire|cember)(?:nin|in)? (alani|cevresi)$/u);
  if (geometry) {
    const [,raw, unit = "", shape, operation] = geometry;
    if (raw.length > 12) return;
    const n = Number(raw), square = shape === "kare", area = operation === "alani";
    if (square && /cap/.test(text)) return;
    if (!square && !/cap/.test(text)) return;
    const radius = /^(?:bir )?capi /u.test(text) ? n/2 : n;
    const formula = square ? (area ? "a²" : "4 × a") : (area ? "π × r²" : "2 × π × r");
    const answer = square ? (area ? n*n : 4*n) : (area ? Math.PI*radius**2 : 2*Math.PI*radius);
    return formula + (square ? " = " : " ≈ ") + fmt(answer) + (unit ? " "+unit+(area?"²":"") : "");
  }
  if (text.includes("=") && text.includes("x") && !/\d\s+\d/.test(text)) {
    const sides = text.replace(/\s+/g,"").split("=");
    if (sides.length !== 2) return;
    const left = linearSide(sides[0]), right = linearSide(sides[1]);
    if (!left || !right) return;
    const a = left[0] - right[0], b = right[1] - left[1];
    if (!a) return b ? l("Çözüm yok.", "No solution.", "Keine Lösung.", "无解。")
      : l("Her gerçek sayı çözümdür.", "All real numbers are solutions.", "Alle reellen Zahlen sind Lösungen.", "任意实数都满足该方程。");
    if (!Number.isFinite(b / a)) return;
    return `${text}\n${fmt(a)}x = ${fmt(b)}\nx = ${fmt(b)} ÷ (${fmt(a)}) = ${fmt(b / a)}`;
  }
  text = text.replace(/(\d+(?:\.\d+)?)['’]?(?:nin|nun|in|un)?\s*(karesi|kupu|karekoku|faktoriyel[i]?)/gu,
      (_, n, op) => op === "karesi" ? n+"^2" : op === "kupu" ? n+"^3" : op === "karekoku" ? "√"+n : n+"!")
    .replace(/kare\s*kok(?:u)?|sqrt|(?:the )?square root of|(?:quadrat)?wurzel (?:aus )?|根号/gu,"√")
    .replace(/(\d+)的平方根/gu,"√$1").replace(/(\d+)的平方/gu,"$1^2")
    .replace(/(?<=[\d)])\s*x\s*(?=[\d(])/gu,"*")
    .replace(/\bpi\b/gu,"π").replace(/\*\*|ussu|uzeri|hoch|to the power of/gu,"^")
    .replace(/carpi|times|mal|乘以/gu,"*").replace(/bolu|divided by|geteilt durch|除以/gu,"/")
    .replace(/arti|plus|加/gu,"+").replace(/eksi|minus|减/gu,"-");
  if (!/^[\d\s.π√+\-*/^()%!]+$/u.test(text) || !/[π√+\-*/^()!]/u.test(text) ||
      /^[+-]?\s*\d+(?:\.\d+)?%?$/.test(text)) return;
  try {
    const value = evaluate(text);
    return { expression: text, value };
  } catch (error) {
    switch ((error as Error).message) {
      case "zero": return l("Sıfıra bölme tanımsızdır.", "Division by zero is undefined.", "Division durch null ist nicht definiert.", "除数不能为零。");
      case "root": return l("Negatif sayıların gerçek karekökü yoktur.", "A negative number has no real square root.", "Negative Zahlen haben keine reelle Quadratwurzel.", "负数没有实数平方根。");
      case "factorial": return l("Faktöriyel için 0–170 arası bir tam sayı girin.", "Use an integer from 0 to 170 for factorials.", "Für Fakultäten eine ganze Zahl von 0 bis 170 eingeben.", "阶乘请输入 0 至 170 的整数。");
      case "range": return l("Sonuç gerçek sayı aralığının dışında.", "No finite real result.", "Kein endliches reelles Ergebnis.", "没有有限实数结果。");
      default: return l("İşlemi ve parantezleri kontrol edin. Örnek: (2 + 3) × 4", "Check the expression and brackets. Example: (2 + 3) × 4", "Ausdruck und Klammern prüfen. Beispiel: (2 + 3) × 4", "请检查算式和括号，例如 (2 + 3) × 4");
    }
  }
}

function formatCalculation(locale: Locale, result: { expression: string; value: number }) {
  const value = showNumber(locale, result.value);
  return { tr:"Sonuç", en:"Result", de:"Ergebnis", zh:"结果" }[locale] + ": " + value + "\n\n" + result.expression + " = " + value;
}

export function mathAnswer(input: string, locale: Locale) {
  const result = solve(input, locale);
  return result && typeof result === "object" ? formatCalculation(locale, result) : result;
}

const followUps = {
  tr:["Bunu 2 ile çarp", "Bunu 2'ye böl", "Sonuca 10 ekle"],
  en:["Multiply it by 2", "Divide it by 2", "Add 10 to the result"],
  de:["Multipliziere das mit 2", "Teile das durch 2", "Addiere 10 zum Ergebnis"],
  zh:["结果乘以2", "结果除以2", "结果加10"]
};

function nextStep(input: string) {
  const text = fold(input.trim()).replace(/[?？.。]+$/u,"").replace(/(?<=\d),(?=\d)/gu,".");
  const short=text.match(/^(?:(add|subtract|multiply by|divide by|plus|minus|mal|geteilt durch|加|减去?|乘以?|除以?)\s*(-?\d+(?:\.\d+)?)|(-?\d+(?:\.\d+)?)\s*(?:ile |['’]?(?:ye|ya) )?(carp|bol|ekle|cikar))$/u);
  if(short)return {n:Number(short[2]??short[3]),op:short[4]??(/^(?:add|plus|加)/u.test(text)?"ekle":/^(?:subtract|minus|减)/u.test(text)?"cikar":/^(?:mal|multiply|乘)/u.test(text)?"carp":"bol")};
  if(/^(?:ikiyle|iki ile) carp$/u.test(text))return {n:2,op:"carp"};
  const match = text.match(/^(?:bunu|sonuc[au]|sonuctan)\s+(-?\d+(?:\.\d+)?)['’]?(?:yi|yu|ye|ya|e|a|le|la| ile)?\s*(carp|bol|ekle|cikar)$/u);
  if (match) return { n:Number(match[1]), op:match[2] };
  const other = text.match(/^(multiply (?:it|that|the result) by |divide (?:it|that|the result) by |multipliziere das mit |teile das durch |结果乘以|结果除以|结果加|结果减)(-?\d+(?:\.\d+)?)$/u);
  if (other) return { n:Number(other[2]), op:/^(multi|结果乘以)/u.test(other[1]) ? "carp" : other[1]==="结果加" ? "ekle" : other[1]==="结果减" ? "cikar" : "bol" };
  const add = text.match(/^(?:add (-?\d+(?:\.\d+)?) to the result|addiere (-?\d+(?:\.\d+)?) zum ergebnis)$/u);
  if (add) return { n:Number(add[1] ?? add[2]), op:"ekle" };
}

// Replay only the adjacent arithmetic requests. Never extract numbers from a
// translated answer, a file name or a different task.
export function arithmeticChain(turns: { goal: string }[], locale: Locale) {
  let i = turns.length - 1;
  while (i >= 0 && nextStep(turns[i].goal)) i--;
  if (i < 0) return;
  const initial = solve(turns[i].goal, locale);
  if (!initial || typeof initial !== "object") return;
  let value = initial.value;
  for (const turn of turns.slice(i+1)) {
    const step = nextStep(turn.goal);
    if (!step) return;
    value = apply(value, step.op, step.n);
    if (!Number.isFinite(value)) return;
  }
  return { value, suggestions:followUps[locale] };
}

function apply(value: number, op: string, n: number) {
  if (op === "carp") return value*n;
  if (op === "bol") return value/n;
  return op === "ekle" ? value+n : value-n;
}

export function arithmeticReply(input:string, turns:{goal:string}[], locale:Locale) {
  const step = nextStep(input);
  if (!step) return;
  const prior = arithmeticChain(turns,locale);
  if (!prior) return;
  const {op,n} = step;
  if (op==="bol" && !n) return mathAnswer("1/0",locale);
  const value = apply(prior.value,op,n);
  if (!Number.isFinite(value)) return;
  const sign = op==="carp" ? "×" : op==="bol" ? "÷" : op==="ekle" ? "+" : "−";
  return formatCalculation(locale, {expression: [showNumber(locale,prior.value),sign,showNumber(locale,n)].join(" "), value});
}

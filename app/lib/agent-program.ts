import type {Locale} from "./site";
import {fold} from "./search-text";

type Program={
  language:"python"|"javascript"; parity?:"even"|"odd"; sign?:string; unique?:boolean;
  square?:boolean; order?:"desc"|"asc"|"reverse"; aggregate?:"sum"|"count"|"min"|"max"|"mean";
};
const language=(t:string)=>/\bpython\b|python(?=对|求|用)/u.test(t)?"python":/\b(?:js|javascript)\b/u.test(t)?"javascript":undefined;
const operation=(t:string)=>{
  if(/ortalama|average|mean|mittelwert|平均/u.test(t))return "mean";
  if(/topla|\bsum(?:me)?\b|的和|求和/u.test(t))return "sum";
  if(/say$|count|anzahl|个数/u.test(t))return "count";
  if(!/sirala|sort|排序/u.test(t)){
    if(/en kucuk|minimum|smallest|kleinste|最小/u.test(t))return "min";
    if(/en buyuk|maximum|largest|grosste|最大/u.test(t))return "max";
  }
};
function program(text:string,previous?:Program):Program|undefined {
  const t=fold(text).trim().replace(/[.?!。？！]+$/u,"");
  if(t.length>190 || /[<>{}@\n]|https?:|(?:^|\s)(?:not|degil|nicht|except|haric|dosya|file|url|script|shell|import|random|rastgele|async|sql|csv|json)\b|不要/u.test(t))return;
  if(/karek[oö]k|square root|cube|kupunu|asal say|prime|faktori|factorial|fibonacci|but not|exclude|remove (?:the )?(?:odd|even|positive|negative)|(?:cift|tek|pozitif|negatif)\w* (?:sayilari )?(?:cikar|sil|at)|without (?!mutation\b|mutating\b|changing the original\b|duplicates\b)|hari[cç]|olmadan|largest \d|smallest \d|\d+ (?:en buyuk|en kucuk)/u.test(t))return;
  if(/\b(?:even|cift\w*|gerade)\b/u.test(t) && /\b(?:odd|tek\w*|ungerade)\b/u.test(t))return;
  const lang=language(t);
  const revision=previous && t.length<58 && !/\b(?:liste\w*|dizi\w*|list|array|numbers?|sayilar\w*|zahlen)\b|\b(?:nedir|ne|neden|hangi|what|why|is|wie)\b/u.test(t) && /^(?:(?:simdi |now |bir de |ayrica |bu kez |peki |and |then )?(?:javascript|python|js|toplam|cift|tek|pozitif|negatif|ortalama|karelerini|kucukten|buyukten|in |sum |count |sort |even |odd |remove duplicate|reverse |auf |用|再|改成))/u.test(t);
  if(!(lang||revision) || (!revision && !/tekrar|yinelen|liste|dizi|array|list|sayilar|numbers?|zahlen|列表|数组/u.test(t)))return;
  const p:Program=revision?{...previous}:{language:lang!};
  if(lang)p.language=lang;
  const test=t.match(/(-?\d+)['’]?(?:dan|den|ten|tan) (buyuk|kucuk)/u)??t.match(/(greater|less) than (-?\d+)/u);
  if(/\d/u.test(t) && !test)return;
  if(test){
    const value=Number(test[1])||Number(test[2])||0;
    if(!Number.isSafeInteger(value))return;
    p.sign=(/buyuk|greater/u.test(test[0])?"> ":"< ")+value;
  }else if(/pozitif|positive|positiv|正数/u.test(t))p.sign="> 0";
  else if(/negatif|negative|negativ|负数/u.test(t))p.sign="< 0";
  if(/\bcift|\beven\b|\bgerade|偶数/u.test(t))p.parity="even";
  if(/\btek(?:ler| say)|\bodd\b|ungerade|奇数/u.test(t))p.parity="odd";
  if(/tekrar|yinelen|benzersiz|duplicate|unique|duplikat|去重/u.test(t))p.unique=true;
  if(/kare|square|quadrat|平方/u.test(t))p.square=true;
  if(/buyukten|azalan|descending|absteigend|降序/u.test(t))p.order="desc";
  else if(/kucukten|artan|ascending|aufsteigend|升序/u.test(t))p.order="asc";
  else if(/ters|reverse|umkehr|反转/u.test(t))p.order="reverse";
  p.aggregate=operation(t)??p.aggregate;
  return p.aggregate||p.parity||p.sign||p.order||p.square||p.unique?p:undefined;
}
function generate(p:Program){
  const python=p.language==="python";
  const parts=[p.sign?"x "+p.sign:"",p.parity?"x % 2 "+(p.parity==="even"?"==":"!=")+(python?"":"=")+" 0":""].filter(Boolean);
  const lines:string[]=[];
  if(python){
    if(parts.length)lines.push("xs = [x for x in xs if "+parts.join(" and ")+"]");
    if(p.unique)lines.push("xs = list(dict.fromkeys(xs))");
    if(p.square)lines.push("xs = [x ** 2 for x in xs]");
    if(p.order)lines.push(p.order==="reverse"?"xs = xs[::-1]":"xs = sorted(xs"+(p.order==="desc"?", reverse=True":"")+")");
    const returns={sum:"sum(xs)",mean:"sum(xs) / len(xs) if xs else None",count:"len(xs)",min:"min(xs, default=None)",max:"max(xs, default=None)"};
    lines.push("return "+(p.aggregate?returns[p.aggregate]:"xs"));
    return "def transform(xs):\n    "+lines.join("\n    ");
  }
  if(parts.length)lines.push("xs = xs.filter(x => "+parts.join(" && ")+");");
  if(p.unique)lines.push("xs = [...new Set(xs)];");
  if(p.square)lines.push("xs = xs.map(x => x ** 2);");
  if(p.order)lines.push(p.order==="reverse"?"xs = [...xs].reverse();":"xs = [...xs].sort((a, b) => "+(p.order==="desc"?"b - a":"a - b")+");");
  const sum="xs.reduce((a, b) => a + b, 0)";
  const returns={sum,mean:"xs.length ? "+sum+" / xs.length : null",count:"xs.length",min:"xs.length ? xs.reduce((a, b) => Math.min(a, b)) : null",max:"xs.length ? xs.reduce((a, b) => Math.max(a, b)) : null"};
  lines.push("return "+(p.aggregate?returns[p.aggregate]:"xs")+";");
  return "function transform(xs) {\n  "+lines.join("\n  ")+"\n}";
}

export function programReply(goals:string[],locale:Locale){
  const last=goals.at(-1)??"";
  if(last.length>190)return;
  const t=fold(last);
  if(language(t)){
    const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
    if(/keyerror/u.test(t))return {answer:l("Sözlükte aranan anahtar yok. Yokluğu bekleniyorsa get() kullan.","The key is absent. Use get() for an optional value.","Der Schlüssel fehlt. Bei optionalen Werten hilft get().","字典中没有该键。可选值可以用 get()。")+"\n\n\x60\x60\x60python\nvalue = data.get(key, None)\n\x60\x60\x60"};
    if(/indexerror/u.test(t))return {answer:l("İndeks dizinin dışında. Boş listeyi ve negatif indeksleri kontrol et.","The index is out of range. Check empty lists and negative indices.","Index außerhalb der Liste. Auch negative Indizes prüfen.","索引越界，检查空列表和负索引。")+"\n\n\x60\x60\x60python\nif -len(xs) <= i < len(xs):\n    print(xs[i])\n\x60\x60\x60"};
    if(/zerodivisionerror/u.test(t))return {answer:l("Payda sıfır. Bölmeden önce kontrol et.","The denominator is zero. Check the divisor before dividing.","Der Nenner ist null. Vorher prüfen.","分母为零，除法前应先检查。")+"\n\n\x60\x60\x60python\nresult = a / b if b != 0 else None\n\x60\x60\x60"};
    if(/referenceerror/u.test(t))return {answer:l("Değişken tanımlanmadan veya kapsamı dışında kullanılmış olabilir. İsmi ve bildirim sırasını kontrol et.","Check spelling, scope and use before initialization.","Schreibweise, Gültigkeitsbereich und Initialisierung prüfen.","检查变量名称、作用域和初始化顺序。")+"\n\n\x60\x60\x60javascript\nconst items = [];\nconsole.log(items.length);\n\x60\x60\x60"};
  }
  let current:Program|undefined;
  let prior:Program|undefined;
  for(const goal of goals){prior=current;current=program(goal,current);}
  if(!current)return;
  const note=current.order==="reverse" && current.language==="python"?
    ({tr:"Dilimleme yeni liste verir. xs.reverse() ise asıl listeyi değiştirir.",en:"Slicing copies the list. xs.reverse() mutates it.",de:"Der Slice kopiert die Liste. xs.reverse() ändert das Original.",zh:"切片返回副本，xs.reverse() 会修改原列表。"})[locale]+"\n":"";
  const sample=({tr:"Sayılardan oluşan bir liste için örnek çağrı",en:"Example call with a list of numbers",de:"Beispiel mit einer Zahlenliste",zh:"数字列表示例"})[locale];
  return {answer:"\x60\x60\x60"+current.language+"\n"+generate(current)+"\n\x60\x60\x60\n\n"+note+sample+" · transform([4, -3, 2, 4, 11])",usedContext:!!prior && !program(last)};
}

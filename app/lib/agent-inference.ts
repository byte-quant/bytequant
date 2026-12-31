import {fold} from "./search-text";
import type {Locale} from "./site";
import {showNumber,mathAnswer} from "./agent-math";
import type {QuickResult} from "./agent-scenarios";

const label=(locale:Locale)=>(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
const value=(n:string)=>Number(n.replace(",","."));
const numbers=/\d+(?:[.,]\d+)?/gu;
const ambiguous=/-\s*\d|−|\d[.,]\d{3}\b|\d{10}|(?:\d\s*[/:%°]\s*\d)/u;
const integer=(x:number)=>Number.isSafeInteger(x)&&x>0;
const words:Record<string,number>={bir:1,iki:2,uc:3,dort:4,bes:5,alti:6,yedi:7,sekiz:8,dokuz:9,on:10};
const count=(s:string)=>Number(s)||words[s]||0;

// A strict comparison is a directed edge. A single winner can be inferred
// only if the relation is consistent and reaches every other participant.
function ranking(text:string,locale:Locale,raw:string){
  const parts=text.split(/\s*[,.;，。]\s*| ve | and | und /u);
  if(parts.length<2 || parts.length>12)return;
  const question=parts.pop()!;
  if(!/kim|who|wer|谁/u.test(question))return;
  const properties=[
    [/uzun|tall|larger in height|grosser|grosst|高/u,/kisa|short|kleiner|kleinst|矮/u],
    [/buyuk|yasli|older|oldest|alter|altest|年长|年纪大/u,/kucuk|genc|younger|youngest|junger|jungst|年轻|年纪小/u],
    [/hizli|faster|fastest|schnell|快/u,/yavas|slow|langsam|慢/u],
    [/agir|heavier|heaviest|schwer|重/u,/hafif|lighter|lightest|leicht|轻/u],
  ];
  const axis=properties.find(([up,down])=>up.test(question)!==down.test(question));
  if(!axis || !/en |est\b|sten?\b|ste\b|最/u.test(question))return;
  const [up,down]=axis;
  const original=new Map([...raw.matchAll(/\p{L}+/gu)].map(m=>[fold(m[0]),m[0]]));
  const graph=new Map<string,Set<string>>();
  const names=new Map<string,string>();
  for(const part of parts){
    const western=part.match(/^(\p{L}+) (?:is |ist )?(\p{L}+) (?:than|als) (\p{L}+)$/u);
    const m=part.match(/^(\p{L}+) (\p{L}+?)['’]?(?:dan|den|tan|ten) (?:daha )?(\p{L}+)$/u)
      ??(western?[part,western[1],western[3],western[2]]:undefined)
      ??part.match(/^(\p{L}+)比(\p{L}+?)(年长|年轻|快|慢|重|轻|高|矮)$/u);
    if(!m || up.test(m[3])===down.test(m[3]) || /degil|not|nicht|不/u.test(part))return;
    const reverse=up.test(m[3])!==up.test(question);
    const [a,b]=reverse?[m[2],m[1]]:[m[1],m[2]];
    for(const name of [a,b]) {
      if(!graph.has(name))graph.set(name,new Set());
      names.set(name,original.get(name)??name);
    }
    graph.get(a)!.add(b);
  }
  const order:string[]=[];
  let uncertain=false;
  while(graph.size){
    const incoming=new Set([...graph.values()].flatMap(s=>[...s]));
    const roots=[...graph.keys()].filter(k=>!incoming.has(k));
    if(!roots.length)return label(locale)("Karşılaştırmalar çelişiyor. Aynı kişiye geri dönen bir sıralama var.","The comparisons form a cycle.","Die Vergleiche sind widersprüchlich.","比较关系形成了矛盾的循环。");
    if(!order.length && roots.length>1)uncertain=true;
    order.push(roots.map(k=>names.get(k)).join(" / "));
    for(const k of roots)graph.delete(k);
  }
  const evidence=parts.join(" · ");
  if(uncertain)return label(locale)("Tek bir kişi belirlenemiyor. Adaylar","No unique answer. Candidates","Nicht eindeutig. Kandidaten","无法唯一确定，候选人")+" · "+order[0]+"\n"+evidence;
  return order[0]+".\n"+(order.length===names.size?order.join(" → "):evidence);
}

function sequence(t:string,x:number[],locale:Locale){
  if(x.length<3 || !/dizi|oruntu|sequence|folge|数列|规律/u.test(t) ||
    !/siradaki|sonraki|devam|next|nachst|下一/u.test(t) || /kacinci|hari[cç]|except|exclude/u.test(t))return;
  const [a,b]=x, d=b-a, r=b/a;
  const linear=x.slice(1).every((n,i)=>Math.abs(n-x[i]-d)<1e-9);
  if(!linear && (!a || !x.slice(1).every((n,i)=>Math.abs(n-x[i]*r)<1e-9)))return;
  const f=(n:number)=>showNumber(locale,n);
  const last=x.at(-1)!;
  const rule=linear?(d>=0?" + ":" − ")+f(Math.abs(d)):" × "+f(r);
  const next=linear?last+d:last*r;
  if(Math.abs(next)>Number.MAX_SAFE_INTEGER)return;
  const more=t.match(/(?:sonraki|next|nachsten|接下来)\s*(iki|uc|dort|bes|two|three|four|five|zwei|drei|vier|funf|[2-5])\b/u);
  const terms=[next];
  if(more){
    const size=Number(more[1])||count(more[1]);
    for(let i=1;i<size;i++){
      const last=terms.at(-1)!;
      terms.push(linear?last+d:last*r);
    }
    if(terms.some(v=>!Number.isFinite(v)||Math.abs(v)>Number.MAX_SAFE_INTEGER))return;
  }
  const l=label(locale);
  return l("Olası devam","One possible continuation","Eine mögliche Fortsetzung","一种可能的延续")+" · "+terms.map(f).join(", ")+"\n"+
    l("Her adımda","At each step","Pro Schritt","每一步")+rule+" → "+f(last)+rule+" ≈ "+f(next)+".";
}

const shapeFollow=/^(?:peki |ya |what about (?:the )?|and |und |那)?(?:cevre(?:si)?|alan[i]?|kosegeni|perimeter|area|diagonal|umfang|flache|diagonale|面积|周长|对角线)(?: kac(?:tir)?| nedir|呢)?$/u;
function shape(t:string,locale:Locale,previous:string[]):QuickResult|undefined{
  const follow=shapeFollow.test(t);
  const source=follow?previous.findLast(p=>!shapeFollow.test(p))??"":t;
  if(!/kare(?:nin| )|square|quadrat|正方形|dikdortgen|rectang|rechteck|矩形|长方形|kup|cube|wurfel|立方体|ucgen|triangle|dreieck|三角形/u.test(source) ||
    ambiguous.test(source) || /fiyat|tutar|cost|preis|hesaba|paint|film|boya|degil|not |nicht|价格/u.test(source))return;
  const units=[...source.matchAll(/(\d+(?:[.,]\d+)?)\s*(km|cm|mm|m\b|厘米|毫米|千米|米)([23])?/gu)];
  const x=(source.replace(/(cm|mm|km|m)[23]\b/gu,"$1").match(numbers)??[]).map(value);
  if(!x.length || x.some(n=>n<=0||n>1e6)||units.some(m=>m[2]!==units[0][2]))return;
  const [a,b,c]=x;
  const unit=units.length?" "+units[0][2]:"";
  const l=label(locale), f=(n:number)=>showNumber(locale,n);
  const result=(answer:string)=>({answer,usedContext:follow});
  const area=/alan|area|flache|面积/u.test(t);
  const perimeter=/cevre|perimeter|umfang|周长/u.test(t);
  const diagonal=/kosegen|diagonal|对角线/u.test(t);
  const rectangle=/dikdortgen|rectang|rechteck|矩形|长方形/u.test(source);
  const triangle=/ucgen|triangle|dreieck|三角形/u.test(source);
  const square=/kare(?:nin| )|square\b|quadrat\b|正方形/u.test(source);
  if(Number(square)+Number(rectangle)+Number(triangle)>1)return;
  if(rectangle && units.some(u=>u[3]==="2") && units.length===2 && x.length===2 && !perimeter && !diagonal &&
    /kenar|side|width|length|seite|breite|边|宽/u.test(t)){
    const surface=units.find(m=>m[3]==="2")!,side=units.find(m=>!m[3]);
    if(!side)return;
    const total=value(surface[1]),known=value(side[1]);
    return result(f(total)+unit+"² ÷ "+f(known)+unit+" = "+f(total/known)+unit);
  }
  if(units.some(u=>u[3]))return;
  if((rectangle && x.length===2 && follow && units.length===2 || square && x.length===1 &&
      /kenar|side|seite|边长/u.test(source) && !/kosegen|diagonal|对角线/u.test(source))&&(area||perimeter||diagonal)){
    const width=square?a:b, parts=[];
    if(area)parts.push(l("Alan","Area","Fläche","面积")+" · "+f(a)+" × "+f(width)+" = "+f(a*width)+(unit?unit+"²":""));
    if(perimeter)parts.push(l("Çevre","Perimeter","Umfang","周长")+" · 2 × ("+f(a)+" + "+f(width)+") = "+f(2*(a+width))+unit);
    if(diagonal)parts.push("√("+f(a)+"² + "+f(width)+"²) ≈ "+f(Math.hypot(a,width))+unit);
    return result(parts.join("\n"));
  }
  if(!triangle && !square && !rectangle && x.length===1 && /ayrit|kenar|edge|side|kante|棱长/u.test(t) && /hacmi?|volume|volumen|体积/u.test(t))
    return result(f(a)+" × "+f(a)+" × "+f(a)+" = "+f(a**3)+(unit?unit+"³":""));
  if(!triangle || follow)return;
  if(x.length===2 && !unit && /acisi|aci|angle[s]?\b|winkel|内角/u.test(t.replace(/triangle/gu,"")) && /derece|°|degree|grad|度/u.test(t)){
    if(a+b>=180)return result(l("İki açının toplamı 180°'den küçük olmalı.","The two angles must add to less than 180°.","Die Winkelsumme muss unter 180° liegen.","两角之和必须小于180°。"));
    return result("180° − "+f(a)+"° − "+f(b)+"° = "+f(180-a-b)+"°");
  }
  if(x.length===2 && /hipotenus|hypotenuse|斜边/u.test(t) && /dik kenar|legs|katheten|直角边/u.test(t))
    return result("√("+f(a)+"² + "+f(b)+"²) ≈ "+f(Math.hypot(a,b))+unit);
  if(x.length===3 && (area||perimeter) && !/aci|yukse|taban|base|height|angle\b|winkel|hohe|角|高/u.test(t.replace(/triangle/gu,"")) &&
     /kenar|side|seiten|边/u.test(t)){
    const [p,q,r]=[a,b,c].sort((i,j)=>i-j);
    if(p+q-r<1e-9)return result(l("Bu kenarlarla üçgen oluşmaz.","These sides cannot form a triangle.","Die Seiten bilden kein Dreieck.","这些边长无法构成三角形。"));
    const sum=a+b+c,half=sum/2;
    const parts=[];
    if(perimeter)parts.push(f(a)+" + "+f(b)+" + "+f(c)+" = "+f(sum)+unit);
    if(area)parts.push("s = ("+f(a)+" + "+f(b)+" + "+f(c)+") ÷ 2 = "+f(half)+unit,
      "Heron · √(s × (s − "+f(a)+") × (s − "+f(b)+") × (s − "+f(c)+")) ≈ "+f(Math.sqrt(half*(half-a)*(half-b)*(half-c)))+(unit?unit+"²":""));
    return result(parts.join("\n"));
  }
  if(x.length===3 && !/aci|°|angle\b|winkel|内角/u.test(t.replace(/triangle/gu,"")) && /olus|mumkun|form|possible|moglich|组成|构成/u.test(t)){
    const [p,q,r]=[a,b,c].sort((u,v)=>u-v);
    return result((p+q-r>1e-9?l("Evet.","Yes.","Ja.","可以。"):l("Hayır.","No.","Nein.","不可以。"))+" "+l("İki kısa kenarın toplamı en uzun kenarı aşmalı.","The two shorter sides must add to more than the longest.","Die beiden kürzeren Seiten müssen zusammen länger als die längste sein.","较短两边之和必须大于最长边。")+"\n"+f(p)+" + "+f(q)+(p+q-r>1e-9?" > ":" ≤ ")+f(r));
  }
}


// Parse only complete quantity relationships. Decline if there are unbound
// numbers, conflicting constraints or a missing base for a ratio.
function quantities(t:string,locale:Locale){
  if(!/\d/u.test(t)||ambiguous.test(t)||/kurus|kalan para|indirim|discount|kdv|tax|rabatt|折扣/u.test(t))return;
  const x=(t.match(numbers)??[]).map(value);
  if(!x.length||x.some(n=>!Number.isFinite(n)))return;
  const [a,b,c]=x, f=(n:number)=>showNumber(locale,n), l=label(locale);
  const series=sequence(t,x,locale);
  if(series)return series;
  const equation=t.match(/^(?:bir )?sayinin (\d+|\p{L}+) katinin (\d+) (fazlasi|eksigi) (\d+)(?: ise)?[., ]+(?:bu )?sayi kac(?:tir)?$/u);
  if(equation && count(equation[1]))return mathAnswer(count(equation[1])+"x "+(equation[3]==="fazlasi"?"+":"-")+" "+equation[2]+" = "+equation[4],locale);
  if(x.length===2 && x.every(integer) && /ebob|ekok|ortak bolen|ortak kat|common divisors|gemeinsame teiler|公因数|gcd|lcm|greatest common (?:divisor|factor)|least common multiple|ggt|kgv|最大公因数|最小公倍数/u.test(t)){
    let m=Math.max(a,b),n=Math.min(a,b);
    const steps=[];
    while(n){
      steps.push(m+" = "+Math.floor(m/n)+" × "+n+" + "+(m%n));
      [m,n]=[n,m%n];
    }
    if(m<=1e9 && /ortak bolenler|common divisors|gemeinsame teiler|公因数/u.test(t) && !/en buyuk|greatest|grosst|最大|ebob|ekok/u.test(t)){
      const factors=[];
      for(let d=1;d*d<=m;d++)if(m%d===0){
        factors.push(d);
        if(d*d!==m)factors.push(m/d);
      }
      return l("Ortak bölenler","Common divisors","Gemeinsame Teiler","公因数")+" · "+factors.sort((p,q)=>p-q).join(", ");
    }
    const multiple=/ekok|ortak kat|lcm|least common multiple|kgv|最小公倍数/u.test(t);
    if(multiple&&!integer(a/m*b))return;
    const proof=steps.length<=6?"\n"+steps.join("\n"):"";
    return l("EBOB","GCD","ggT","最大公因数")+" = "+m+
      (multiple?"\n"+l("EKOK","LCM","kgV","最小公倍数")+" = "+a+" ÷ "+m+" × "+b+" = "+f(a/m*b):"")+proof;
  }
  if(x.length>=4 && x.length%2===0 && /agirli|weight|gewicht|权重/u.test(t) && /ortalama|average|mean|durchschnitt|平均/u.test(t)){
    const rates=Array.from(t.matchAll(/(?:%|yuzde )\s*(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)\s*%/gu));
    if(rates.length*2!==x.length)return;
    const weights=rates.map(m=>value(m[1]??m[2]));
    const scores=(t.replace(/(?:%|yuzde )\s*\d+(?:[.,]\d+)?|\d+(?:[.,]\d+)?\s*%/gu,"").match(numbers)??[]).map(value);
    const positions=Array.from(t.matchAll(numbers),m=>m.index);
    if(!rates.every((r,i)=>r.index>=positions[i+scores.length]-1) && !rates.every((r,i)=>r.index>=positions[2*i+1]-1 && r.index<(positions[2*i+2]??Infinity)))return;
    const sum=weights.reduce((s,n)=>s+n,0);
    if(Math.abs(sum-100)>1e-8)return l("Ağırlıkların toplamı %100 olmalı.","Weights must sum to 100%.","Die Gewichte müssen zusammen 100 % ergeben.","权重之和应为100%。")+" ("+f(sum)+"%)";
    const average=scores.reduce((s,n,i)=>s+n*weights[i]/100,0);
    return "("+scores.map((n,i)=>f(n)+" × "+f(weights[i])).join(" + ")+") ÷ 100 = "+f(average);
  }
  if(/hafta|week|woche|周/u.test(t) && /sayfa|pages?|seiten?|页/u.test(t) && /gunde|per day|daily|pro tag|每天/u.test(t)){
    const weeks=t.match(/(\d+|\p{L}+) (?:hafta|weeks?|wochen?)/u)?.[1]??t.match(/(\d+)周/u)?.[1];
    const pages=t.match(/(\d+)\s*(?:sayfa|pages?|seiten?|页)/u)?.[1];
    if(!weeks||!pages||!count(weeks)||!count(pages)||x.length!==(words[weeks]?1:2)||/hafta son|gun haric|except|weekend|wochenende|周末/u.test(t))return;
    const days=count(weeks)*7, n=count(pages);
    return l("Günlük hedef","Daily goal","Tagesziel","每日目标")+" · "+f(Math.ceil(n/days))+" "+l("sayfa","pages","Seiten","页")+
      "\n"+n+" ÷ ("+count(weeks)+" × 7) ≈ "+f(n/days);
  }
  if(x.length===2 && a>0 && b>0){
    const price=t.match(/(\d+(?:[.,]\d+)?)\s*(tl|₺|eur|€|usd|gbp|元)/u);
    if(price && value(price[1])===b && /gram|ml|mililitre|毫升|克/u.test(t)){
      const mass=/\bgram|克/u.test(t) && /kilo|kg|千克/u.test(t);
      const volume=/ml|mililitre|毫升/u.test(t) && /(?:^|\s)litre|per l|pro l|每升/u.test(t);
      if(mass||volume)return f(b)+" ÷ "+f(a)+" × "+f(1000)+" = "+f(b/a*1000)+" "+price[2].toUpperCase()+"/"+(mass?"kg":"L");
    }
    const buy=t.match(/^bir (\p{L}+) (\d+(?:[.,]\d+)?)\s*(tl|₺|eur|€|usd)\b[., ]+(\d+) (?:adet )?\1 (?:al|icin).*(?:toplam|kac|ne kadar)/u);
    if(buy&&integer(b)&&Number.isSafeInteger(Math.round(a*b*100)))return f(b)+" × "+f(a)+" = "+f(a*b)+" "+buy[3].toUpperCase();
    if(!price && /oran|yuzde kac|olasilig|probability|chance|percentage|wahrscheinlichkeit|prozent|概率|百分比/u.test(t) &&
      !/daha|fazla|azal|artis|eksik|less|more|mehr|weniger|少|多|art arda|iki top/u.test(t)){
      const groups=[...t.matchAll(/\d+\s+(\p{L}{3,})/gu)];
      if(groups.length!==2 || !x.every(integer) || groups[0][1]===groups[1][1] || !/var|vardir|there are|contains|gibt es/u.test(t))return;
      const tail=t.slice(groups[1].index+groups[1][0].length);
      const selected=groups.map(g=>new RegExp("\\b"+g[1]+"(?:lar|ler|nin|in|lerin|larin|s)?\\b","u").test(tail));
      if(selected[0]===selected[1] || /toplam|total|out of|tumu|of which|kalan|of them/u.test(t))return;
      const n=selected[0]?a:b;
      return l("İki grubun tamamı","Both groups","Beide Gruppen","两组总数")+" · "+f(a)+" + "+f(b)+" = "+f(a+b)+"\n"+f(n)+" / "+f(a+b)+" ≈ "+f(100*n/(a+b))+"%";
    }
  }
  const box=t.match(/^her (\p{L}+?)(?:da|de|ta|te) (\d+) (\p{L}+) var[., ]+(\d+) \1(?:dan|den|tan|ten) (\d+) \3 (?:kullan|sat|al[iu]n|cikar|harca)\p{L}* kac \3 kal/u);
  if(locale==="tr" && box && x.length===3 && x.every(integer) && a*b>=c && integer(a*b))return f(b)+" × "+f(a)+" − "+f(c)+" = "+f(a*b-c)+" "+box[3];
  if(locale==="tr" && /yolcu|otobus|tren|vagon|minibus/u.test(t) && /kac (?:yolcu|kisi)/u.test(t) && x.every(integer)){
    const start=t.match(/(\d+) (?:yolcu|kisi) var/u);
    const updates=Array.from(t.matchAll(/(\d+) (?:kisi |yolcu )?(indi|bindi|ayrildi|katildi)\b/gu));
    if(!start||start[1]!==String(a)||updates.length!==x.length-1||!updates.length||updates[0].index<start.index!)return;
    let n=a,eq=f(n);
    for(const m of updates){
      const down=m[2]==="indi"||m[2]==="ayrildi";
      n+=(down?-1:1)*Number(m[1]);
      if(n<0)return;
      eq+=(down?" − ":" + ")+f(Number(m[1]));
    }
    return eq+" = "+f(n)+" "+l("yolcu","passengers","Fahrgäste","名乘客");
  }
}

function logic(t:string,locale:Locale){
  const l=label(locale);
  if(/(?:^| )(?:(?:bir|1) )?zar (?:ati|atild|atars)|(?:a|one) (?:fair )?(?:die|dice) |einen wurfel |掷一[枚个]骰子/u.test(t) &&
    /olasil|probabil|chance|wahrscheinlichkeit|概率/u.test(t) && !/hileli|iki|twice|weighted|zweimal|偏|两|[2-9] zar/u.test(t)){
    const even=/cift|even|gerade zahl|偶数/u.test(t),odd=/\btek (?:sayi|gel)|odd|ungerade|奇数/u.test(t);
    if(even!==odd && !/\d| veya | or | oder |或/u.test(t)){
      return l("Adil, altı yüzlü bir zar varsayarsak","Assuming a fair six-sided die","Bei einem fairen sechsseitigen Würfel","假设是均匀的六面骰子")+" · "+
        (even?"{2, 4, 6}":"{1, 3, 5}")+"\n3 / 6 = 1 / 2 = 50%";
    }
  }
  const race=t.match(/^(?:bir )?yarista (?:benden onceki )?(birinci|ikinci|ucuncu|dorduncu|besinci|altinci|yedinci|sekizinci|dokuzuncu|onuncu|\d+\.)(?:yi|yu| siradaki(?: kisiyi)?| olan kisiyi) gec(?:ersem|tim)[, ]+kacinci (?:olurum|oldum|siradayim)$/u);
  if(race&&locale==="tr")return "Geçtiğin kişinin yerini alırsın. Bu yüzden "+(race[1].replace("ucuncu","üçüncü").replace("dorduncu","dördüncü").replace("besinci","beşinci").replace("altinci","altıncı"))+" sıraya geçersin.";
  // A universal implication permits a forward inference, never its converse.
  const rule=t.match(/^(?:tum|butun|her) ([a-z]+?)(?:ler|lar)? ([a-z]+?)(?:dir|dur|tir|tur)[.,] ([a-z]+) (?:bir )?([a-z]+?)(?:dir|dur|tir|tur)[.,] (.+)$/u);
  if(rule && locale==="tr"){
    const [,subset,group,subject,member,question]=rule;
    const asked=question.match(/^([a-z]+) (?:bir )?([a-z]+) m(?:i|u)(?:dir|dur)?$/u)
      ??question.match(/^(?:bu bilgilerden )?([a-z]+?)(?:nin|nun|in|un) ([a-z]+) oldugunu (?:cikarabilir miyiz|soyleyebilir miyiz)$/u);
    if(!asked||asked[1]!==subject)return;
    if(member===subset&&asked[2]===group)return "Evet, verilen öncüllere göre bu sonuç çıkar.\n"+subject+" → "+subset+" → "+group;
    if(member===group&&asked[2]===subset)return "Hayır, bu bilgiler yetmez. İlk önerme yalnızca bir yönde geçerli.\n"+subset+" → "+group+"\n"+group+" grubunun başka üyeleri de olabilir.";
  }
}


export function infer(text:string,locale:Locale,prior:string[],input=text):QuickResult|undefined{
  if(!text || /https|pdf|json|csv|dosya|tablo|grafik|cevir|translate|code|kodla|haber|today|bugun|yarin|heute|今天/u.test(text))return;
  const geometry=shape(text,locale,prior);
  if(geometry)return geometry;
  const answer=logic(text,locale)??ranking(text,locale,input)??quantities(text,locale);
  return answer?{answer}:undefined;
}

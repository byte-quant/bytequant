import {showNumber} from "./agent-math";
import type {Locale} from "./site";

function gcd(a:number,b:number){
  while(b)[a,b]=[b,a%b];
  return a||1;
}

function fractions(t:string){
  const pair=t.match(/^(\d{1,6})\s*\/\s*(\d{1,6})\s*(?:ile|ve|and|und|和)\s*(\d{1,6})\s*\/\s*(\d{1,6})(?:'?[iıuün]+)?\s*(toplam\w*|fark\w*|carpim\w*|bolum\w*|sum|difference|product|quotient|summe|differenz|produkt|的和|的差|的积)(?: kac\w*| nedir)?$/u);
  if(!pair)return;
  const [a,b,c,d]=pair.slice(1,5).map(Number);
  const op=pair[5];
  if(!b||!d)return;
  const [n,m,sign]:[number,number,string]=/fark|differ|差/u.test(op)?[a*d-b*c,b*d,"−"]:
    /carp|prod|积/u.test(op)?[a*c,b*d,"×"]:/bolum|quotient/u.test(op)?[a*d,b*c,"÷"]:[a*d+b*c,b*d,"+"];
  if(!m)return;
  const factor=gcd(Math.abs(n),m);
  return a+"/"+b+" "+sign+" "+c+"/"+d+" = "+(factor>1?n+"/"+m+" = ":"")+(n/factor)+(m===factor?"":"/"+(m/factor));
}

function hands(t:string,lang:Locale){
  if(!/akrep.*yelkovan|yelkovan.*akrep|clock hands|uhrzeiger|时针.*分针/u.test(t)||
     !/aci|derece|angle|winkel|夹角/u.test(t)||/buyuk aci|reflex|uberstumpf|优角/u.test(t))return;
  const match=t.match(/\b([01]?\d|2[0-3])(?:[:.]([0-5]\d))?\b/u);
  if(!match || /\d/u.test(t.replace(match[0],"")))return;
  const h=Number(match[1])%12,m=Number(match[2]??0);
  const hour=h*30+m/2,minute=m*6;
  const delta=Math.abs(hour-minute),f=(n:number)=>showNumber(lang,n);
  return ({tr:"Küçük açı",en:"Smaller angle",de:"Kleiner Winkel",zh:"较小夹角"})[lang]+" · "+f(Math.min(delta,360-delta))+"°\n\n"+
    "30° × "+h+" + 0.5° × "+m+" = "+f(hour)+"°\n6° × "+m+" = "+f(minute)+"°";
}

function everyday(t:string,lang:Locale){
  if(!/\d/u.test(t)||t.length>160||/[-−]|(?:^|\s)eksi |negativ|https|(?:\d{10})/u.test(t))return;
  const fixed=fractions(t)??hands(t,lang);
  if(fixed)return fixed;
  const f=(v:number)=>showNumber(lang,v);
  const x=(t.match(/\d+(?:[.,]\d+)?/gu)??[]).map(v=>Number(v.replace(",",".")));
  if(x.some(n=>n>1e8)||/\d[.,]\d{3}\b/u.test(t))return;
  if(/^(?:sayilarin )?(?:ortanca(?:si)?|medyan(?:i)?|median|medianwert|中位数)(?: nedir| kac)?\s*[:=]?\s*\d[\d.,\s]*$/u.test(t)&&x.length>1&&x.length<=50&&!/\d,\d,\d/u.test(t)){
    const sorted=x.slice().sort((a,b)=>a-b),m=Math.floor(x.length/2);
    return ({tr:"Medyan",en:"Median",de:"Median",zh:"中位数"})[lang]+" · "+f((sorted[m]+sorted[sorted.length-1-m])/2)+"\n"+sorted.map(f).join(" · ");
  }
  if(lang!=="tr")return;
  const [a,b]=x;
  if(x.length===1){
    const unit=t.match(/^(?:bir )?(saat|gun|hafta)(?:de|da|te|ta) (\d+(?:[.,]\d+)?)\s*(litre|ml|adet|sayfa|km|metre|dakika|saat|bardak|tl|lira|kelime)(?: [a-z]+){0,3}? (gun|hafta)(?:de|da|lik|luk) kac /u);
    if(unit){
      const factor=unit[1]==="saat"?(unit[4]==="gun"?24:168):unit[1]==="gun"&&unit[4]==="hafta"?7:0;
      if(factor)return f(a)+" × "+factor+" = "+f(a*factor)+" "+unit[3];
    }
  }
  if(x.length===2){
    if(/sayinin (?:yuzde |%)\s*\d.*\d.*sayi (?:kac|ne)/u.test(t)&&a>0)return "x × "+f(a)+" / 100 = "+f(b)+"\nx = "+f(b)+" × 100 ÷ "+f(a)+" = "+f(100*b/a);
    if(/(?:kisi|arkadas|ogrenci|dost).*?(?:hesab|ucret|para|tutar|esit).*?(?:bol|payla|kisi basi)/u.test(t)
      && /^\d+\s*(?:kisi|arkadas|ogrenci|dost)/u.test(t)&&Number.isInteger(a)&&a>0&&/tl|lira|₺/u.test(t)){
      const cents=Math.round(b*100);
      if(Math.abs(b*100-cents)>.0001)return;
      const pay=Math.floor(cents/a),r=cents%a;
      return f(b)+" TL ÷ "+a+(r?" ≈ ":" = ")+f(Math.round(cents/a)/100)+" TL"+
        (r?"\nKuruşu dengelemek için "+r+" kişi "+f((pay+1)/100)+" TL, "+(a-r)+" kişi "+f(pay/100)+" TL ödeyebilir.":"");
    }
    if(!x.every(Number.isInteger))return;
    const total=t.match(/\b(\d+) (kiz|erkek|kadin|yetiskin|cocuk|ogrenci|ogretmen)[, ]+(?:ve )?(\d+) (kiz|erkek|kadin|yetiskin|cocuk|ogrenci|ogretmen)\b/u);
    if(total&&total[2]!==total[4]&&/toplam|hepsi|kac kisi/u.test(t)&&!/haric|disinda|fazla|eksi[kğ]/u.test(t))
      return a+" + "+b+" = "+(a+b)+" "+(/kac ogrenci/u.test(t)&&/kiz|erkek/u.test(total[2])?"öğrenci":"kişi");
    if(a>=b && /^\d+ \p{L}+(?:un|in|dan|den|tan|ten) \d+['’]?(?:u|i|si|su)? (?:kacti|gitti|ayrildi|satildi|eksildi|dustu|kayboldu)\b/u.test(t)&&/kac .*kal/u.test(t))return a+" − "+b+" = "+(a-b);
  }
  // Apply each percentage to the new balance (and keep the original for comparison).
  if(x.length===3&&/^\d+(?:[.,]\d+)?\s*(?:lira|tl|₺)/u.test(t)){
    const rates=[...t.matchAll(/(?:yuzde\s*|%\s*)(\d+(?:[.,]\d+)?)\s*(zam|art|yuksel|indirim|dus|azal)/gu)];
    if(rates.length!==2)return;
    let value=a;
    const work=[];
    for(const [,num,verb]of rates){
      const factor=1+Number(num.replace(",","."))*(/zam|art|yuksel/u.test(verb)?1:-1)/100;
      if(factor<0||!Number.isSafeInteger(Math.round(value*100)))return;
      const updated=value*factor;
      work.push(f(value)+" × "+f(factor)+" = "+f(updated)+" TL");
      value=updated;
    }
    return work.join("\n")+"\nFark · "+f(value-a)+" TL";
  }
}

export function wordProblem(t:string,locale:Locale,raw:string){
  const answer=everyday(t,locale);
  if(answer)return {answer};
  if(locale!=="tr")return;
  const [premise,ask,...rest]=t.split(/[.]\s*/u);
  const wanted=ask?.match(/^hangisi ([a-z]+)$/u);
  if(!wanted||rest.length)return;
  const clauses=premise.split(/, | ve /u);
  if(clauses.length<2 || !clauses.every(c=>/^[a-z]+ [a-z]+(?: degil)?$/u.test(c)))return;
  const candidates=clauses.filter(c=>c.split(" ")[1]===wanted[1]&&!c.endsWith(" degil")).map(c=>c.split(" ")[0]);
  if(candidates.length!==1||clauses.some(c=>c===candidates[0]+" "+wanted[1]+" degil"))return;
  return {answer:raw.split(/[.,] | ve /u)[clauses.indexOf(candidates[0]+" "+wanted[1])].replace(/[.?!]$/u,"")+"."};
}

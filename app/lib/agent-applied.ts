import type {Locale} from "./site";
import {showNumber} from "./agent-math";

const days={
  tr:"pazartesi sali carsamba persembe cuma cumartesi pazar",
  en:"monday tuesday wednesday thursday friday saturday sunday",
  de:"montag dienstag mittwoch donnerstag freitag samstag sonntag",
  zh:"星期一 星期二 星期三 星期四 星期五 星期六 星期日",
};
function elapsed(t:string,locale:Locale){
  const times=[...t.matchAll(/(?:^|[^\d:])([01]?\d|2[0-3]):([0-5]\d)(?![:\d])/gu)];
  if(times.length!==2||!/(?:sure|kac (?:saat|dakika)|ne kadar|how long|minutes|hours|wie lang|minuten|stunden|多久|分钟)/u.test(t)||
     /[-+]|mola|break|pause|gun sonra|next day|erken|gecik|休息/u.test(t)||t.replace(/\d+:\d+/gu,"").match(/\d/u))return;
  const [a,b]=times.map(m=>Number(m[1])*60+Number(m[2]));
  const total=(b-a+1440)%1440;
  if(!total)return;
  const unit={tr:"dakika",en:"min",de:"Minuten",zh:"分钟"}[locale];
  const clock=(n:number)=>String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
  return clock(a)+" → "+clock(b)+(b<a?" (+1)":"")+" = "+total+" "+unit+" ("+Math.floor(total/60)+" h "+total%60+" min)";
}

function calendar(t:string,locale:Locale){
  t=t.replace(/年2月/u,"年二月").replace("多少天","几天");
  if(/artik yil|leap year|schaltjahr|闰年|subat|februar|二月/u.test(t)){
    const year=t.match(/\b(1[6-9]\d\d|[2-9]\d{3})\b/u);
    if(!year||t.replace(year[1],"").match(/\d/u)||!/(?:kac gun|artik yil|leap year|how many days|schaltjahr|wie viele tage|闰年|几天)/u.test(t))return;
    const y=Number(year[1]);
    const leap=y%4===0 && (y%100!==0||y%400===0);
    return ({tr:y+(leap?" artık yıldır.":" artık yıl değildir.")+" Şubat "+(leap?29:28)+" gün sürer.",
      en:y+(leap?" is a leap year.":" is not a leap year.")+" February has "+(leap?29:28)+" days.",
      de:y+(leap?" ist ein Schaltjahr.":" ist kein Schaltjahr.")+" Der Februar hat "+(leap?29:28)+" Tage.",
      zh:y+(leap?" 年是闰年，二月有29天。":" 年是平年，二月有28天。")})[locale]+" "+({
        tr:"4’e bölünen yıllar artık yıldır. Yüzyıl başlarında 400’e de bölünmek gerekir.",
        en:"Leap years are divisible by 4. Century years must also be divisible by 400.",
        de:"Durch 4 teilbare Jahre sind Schaltjahre. Volle Jahrhunderte müssen auch durch 400 teilbar sein.",
        zh:"年份能被4整除，整百年还须能被400整除。"
      })[locale];
  }
  if(!/hangi gun|what day|welcher tag|星期几/u.test(t)||/is gun|workday|werktag|工作日/u.test(t))return;
  const matches=days[locale].split(" ").map((name,i)=>({name,i})).filter(({name})=>t.includes(name) && !(name==="pazar" && t.includes("pazartesi")) && !(name==="cuma" && t.includes("cumartesi")));
  const nums=t.match(/\d+/gu)??[];
  if(matches.length!==1||nums.length>1)return;
  const ago=/once|ago|vor |前/u.test(t);
  if(nums.length&&!/(?:\d+ (?:gun|days?|tage)|\d+天)/u.test(t))return;
  const n=Number(nums[0]??0);
  if(n>100000)return;
  const source=/^(?:eger |if )?(?:dun |yesterday |gestern |昨天)/u.test(t)?-1:/^(?:yarin |tomorrow |morgen |明天)/u.test(t)?1:0;
  const dest=/yarindan sonra|day after tomorrow|ubermorgen|后天/u.test(t)?2:/\byarin\b|tomorrow|明天/u.test(t)?1:/\bdun\b|yesterday|昨天/u.test(t)?-1:0;
  const delta=(n?(ago?-n:n):dest)-source;
  if(!delta)return;
  const fmt=(i:number)=>new Intl.DateTimeFormat(locale,{weekday:"long",timeZone:"UTC"}).format(new Date(Date.UTC(2024,0,1+i)));
  return fmt(matches[0].i)+(delta>0?" + ":" − ")+Math.abs(delta)+" → "+fmt(matches[0].i+delta);
}

// Guard each formula by both its operands and the requested output.
// Refuse mixed units and extra numbers rather than evaluate a substring.
function formula(t:string,locale:Locale){
  if(t.length>128||/[-+%]|eksi|negative|negativ|负|tahmin|tarih/u.test(t))return;
  const raw=t.replace(/([a-z])\^?2\b/gu,"$1²");
  const nums=(raw.match(/\d+(?:[.,]\d+)?/gu)??[]).map(v=>Number(v.replace(",",".")));
  if(!nums.length||nums.length>3||nums.some(n=>n>1e8))return;
  const [a,b,c]=nums;
  const f=(n:number)=>showNumber(locale,n);
  const result=(work:string,n:number,unit="")=>work+" = "+f(n)+(unit?" "+unit:"");
  if(nums.length===1){
    if(/(?:^\d+\s*!|faktoriyel|factorial|fakultat|阶乘)/u.test(t)&&Number.isInteger(a)&&a<=18){
      let total=1;
      for(let i=2;i<=a;i++)total*=i;
      return result(a+"!",total);
    }
    if(/romen rakam|roman numeral|romisch\w* zahl|罗马数字/u.test(t)&&Number.isInteger(a)&&a>0&&a<4000){
      let n=a,roman="";
      for(const [v,s] of [[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]] as const){
        while(n>=v){roman+=s;n-=v;}
      }
      return a+" = "+roman;
    }
    if(/(?:asal mi|is .*prime|primzahl|质数)/u.test(t)&&Number.isInteger(a)&&a>1){
      for(let i=2;i*i<=a;i++)if(a%i===0)return a+" = "+i+" × "+a/i+" · "+({tr:"Asal değil.",en:"Composite.",de:"Keine Primzahl.",zh:"合数。"})[locale];
      return a+" · "+({tr:"Asal sayı. Pozitif bölenleri 1 ve kendisi.",en:"Prime. Its only positive divisors are 1 and itself.",de:"Primzahl. Nur durch 1 und sich selbst teilbar.",zh:"质数，正因数只有1和它本身。"})[locale];
    }
  }
  if(nums.length===3){
    if(/yas fark|age difference|altersunterschied|年龄差/u.test(t)&&/sonra|in \d+ years|in \d+ jahren|年后/u.test(t))return result("|"+f(a+c)+" − "+f(b+c)+"|",Math.abs(a-b),({tr:"yıl",en:"years",de:"Jahre",zh:"年"})[locale]);
    if(/tuketim|yakit|consumption|verbrauch|油耗/u.test(t)&&a&&/km.*(?:litre|liter|\bl\b).*km.*(?:litre|liter|\bl\b)/u.test(t))return result(f(c)+" ÷ "+f(a)+" × "+f(b),c/a*b,"L");
    if(/saat.*parca.*saat.*parca/u.test(t)&&a)return result(f(b)+" ÷ "+f(a)+" × "+f(c),b/a*c,"parça");
    if(/kisi.*indi.*bindi/u.test(t)&&a>=b)return result(a+" − "+b+" + "+c,a-b+c,"kişi");
    return;
  }
  const lengths=[...raw.matchAll(/\d\s*(km|cm|mm|m|metre|meter|米|厘米)(?:²|\b)/gu)].map(m=>m[1]);
  if(new Set(lengths).size>1)return;
  const unit=lengths[0]??"";
  const area=unit?unit+"²":"";
  const pair=f(a)+" × "+f(b);
  if(nums.length===1&&/yaricap|radius|半径/u.test(t)&&/daire|circle|kreis|圆/u.test(t)&&/alan|area|flache|面积/u.test(t))return "π × "+f(a)+"² ≈ "+f(Math.PI*a*a)+(area?" "+area:"");
  if(nums.length!==2)return;
  if(/ucgen|triangle|dreieck|三角/u.test(t)){
    if(/hipotenus|hypotenuse|斜边/u.test(t))return result("√("+f(a)+"² + "+f(b)+"²)",Math.hypot(a,b),unit);
    if(/taban|base|grundseite|底/u.test(t)&&/yukseklik|yukseklig|height|hohe|高/u.test(t)&&/alan|area|flache|面积/u.test(t))return result(pair+" ÷ 2",a*b/2,area);
  }
  if(/dikdortgen|rectangle|rechteck|矩形/u.test(t)&&!/kosegen|diagonal|oran|ratio|对角/u.test(t)){
    if(/cevre|perimeter|umfang|周长/u.test(t)&&!/alan|area|flache|面积/u.test(t))return result("2 × ("+f(a)+" + "+f(b)+")",2*(a+b),unit);
    if(/alan|area|flache|面积/u.test(t)&&!/cevre|perimeter|umfang|周长/u.test(t))return result(pair,a*b,area);
  }
  if(/\d\s*(?:volt|v)\b/u.test(t)&&/\d\s*(?:amper|ampere|a)\b/u.test(t)&&/watt|guc|power|leistung|功率/u.test(t)&&!/\bac\b|alternatif/u.test(t))return result("P = U × I = "+pair,a*b,"W");
  if(/\d\s*kg\b/u.test(t)&&/m\/s²/u.test(raw)&&/kuvvet|force|kraft|力/u.test(t))return result("F = m × a = "+pair,a*b,"N");
  if(/\d\s*kg.*\d\s*m\/s\b/u.test(t)&&/kinetik enerji|kinetic energy|kinetische energie|动能/u.test(t))return result("E = ½ × "+f(a)+" × "+f(b)+"²",a*b*b/2,"J");
  if(/km\b.*\d\s*km\/(?:sa|h)\b/u.test(t)&&b>0&&/kac saat|how many hours|wie viele stunden|几小时/u.test(t)&&!/mola|break|pause|rest|休息/u.test(t))return result(f(a)+" ÷ "+f(b),a/b,"h");
  if(/dakikada.*kelime.*dakika.*kelime/u.test(t))return result(pair,a*b,"kelime");

}

export function applied(t:string,locale:Locale){
  if(!/\d|hangi gun|what day|welcher tag|星期几/u.test(t))return;
  const answer=elapsed(t,locale)??calendar(t,locale)??formula(t,locale);
  if(answer)return {answer};
}

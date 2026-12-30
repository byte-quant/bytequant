import { fold } from "./search-text";
import { showNumber } from "./agent-math";
import type { Locale } from "./site";

const say = (locale:Locale) => (tr:string,en:string,de:string,zh:string) => ({tr,en,de,zh})[locale];
const num = (v:string) => Number(v.replace(",","."));
const zones = [
  ["istanbul|ankara|izmir|turkiye|turkey|伊斯坦布尔|安卡拉|土耳其","Europe/Istanbul"],
  ["london|londra|伦敦","Europe/London"], ["berlin|柏林","Europe/Berlin"],
  ["paris|巴黎","Europe/Paris"], ["roma|rome|rom|罗马","Europe/Rome"],
  ["new york|纽约","America/New_York"], ["los angeles|洛杉矶","America/Los_Angeles"],
  ["tokyo|tokio|东京","Asia/Tokyo"], ["dubai|迪拜","Asia/Dubai"],
  ["beijing|pekin|peking|北京|上海|shanghai","Asia/Shanghai"],
  ["moscow|moskau|moskova|莫斯科","Europe/Moscow"], ["sydney|悉尼","Australia/Sydney"],
  ["delhi|mumbai|德里|孟买","Asia/Kolkata"], ["toronto|多伦多","America/Toronto"],
];

function calendar(t:string,lang:Locale,now:Date) {
  const l=say(lang);
  const formatted=(when:Date,timeZone?:string,clock=false)=>new Intl.DateTimeFormat(lang,{
    dateStyle:"full", timeStyle:clock?"short":undefined, timeZone
  }).format(when);
  const day=t.match(/^(?:bugunden |bundan |in |vor |what (?:date|day) (?:is it |will it be )?in |welcher tag ist in |从今天起)?(\d{1,5})\s*(?:gun|days?|tage?n?|天)\s*(sonra|once|ago|from now|from today|后|前)?(?: hangi gun| tarih ne| ne zaman| hangi tarih| hangi gune denk gelir|是几号|是星期几|是什么日期)?$/u);
  if (day && (day[2] || /\b(?:in|vor) /u.test(t))) {
    const date=new Date(now);
    date.setDate(date.getDate()+Number(day[1])*(/once|ago|^vor |前/u.test(t)?-1:1));
    return formatted(date);
  }
  if (/yasindayim|yasinda(?:yim)?\b|how old|wie alt|几岁|多大|hangi gun|day of the week|what day|wochentag|星期几/u.test(t)) {
    const parts=t.match(/\b(\d{4}|\d{1,2})[-./年](\d{1,2})[-./月](\d{4}|\d{1,2})日?/u);
    if (parts && (t.match(/\d+/g)??[]).length===3 && !/goz|until|kadar|difference|fark|zwischen|相差/u.test(t)) {
      const [year,month,date]=parts[1].length===4?[+parts[1],+parts[2],+parts[3]]:[+parts[3],+parts[2],+parts[1]];
      const start=new Date(year,month-1,date,12);
      if (year<1000 || start.getMonth()!==month-1 || start.getDate()!==date) return l("Tarihi YYYY-AA-GG biçiminde kontrol edin.","Check the date using YYYY-MM-DD.","Prüfe das Datum im Format JJJJ-MM-TT.","请检查日期，使用年-月-日格式。");
      if (/hangi gun|what day|wochentag|星期几/u.test(t)) return formatted(start);
      const age=now.getFullYear()-year-Number(now.getMonth()+1<month || (now.getMonth()+1===month && now.getDate()<date));
      if (age<0) return l("Doğum tarihi gelecekte.","That birth date is in the future.","Das Geburtsdatum liegt in der Zukunft.","出生日期晚于今天。");
      return formatted(start)+" → "+l("Tam yaş","Age in complete years","Alter in vollen Jahren","周岁")+" · "+age;
    }
  }
  const clock=t.match(/^(?:(?:saat |at |um )?([01]?\d|2[0-3]):([0-5]\d)(?:['’]?(?:dan|den|tan|ten))?\s*)?(?:what time (?:will it be |is it )?in |in |wie spat ist es in |现在起)?(\d{1,5})\s*(dakika|dk|saat|minutes?|mins?|hours?|minuten|stunden?|分钟|小时)\s*(sonra|once|ago|later|from now|后|前)?(?: saat kac(?: olur)?|几点|是几点)?$/u);
  if (clock && (clock[5] || /\bin /u.test(t))) {
    const start=new Date(now);
    if (clock[1]) start.setHours(+clock[1],+clock[2],0,0);
    const mins=+clock[3]*(/saat|hour|stunde|小时/u.test(clock[4])?60:1)*(/once|ago|前/u.test(t)?-1:1);
    return formatted(new Date(start.getTime()+mins*60000),undefined,true);
  }
  const city = t.match(/^(.+?)(?:['’]?(?:da|de|ta|te))? (?:su an )?saat kac$/u)?.[1]
    ?? t.match(/^(?:what(?:'s| is) the time in|what time is it in|wie spat ist es in|wie viel uhr ist es in) (.+)$/u)?.[1]
    ?? t.match(/^(.+?)(?:现在)?几点(?:了)?$/u)?.[1];
  if (city && !/^(su an|simdi|bugun|yerel|现在|当地)$/u.test(city)) {
    const zone=zones.find(([names])=>names.split("|").includes(city));
    return zone ? zone[1]+" · "+formatted(now,zone[1],true)
      : l("Bu şehrin saat dilimini doğrulayamadım.","I cannot verify that city’s time zone.","Die Zeitzone dieses Orts ist mir nicht bekannt.","我无法确认这座城市的时区。");
  }
}

// Split integer minor units. The first few shares carry the remainder so the
// displayed amounts always add up to the rounded bill, including the tip.
function finances(t:string,lang:Locale) {
  const l=say(lang);
  if (/[+\-−]|\d[.,]\d{3}|\d[.,]\d+[.,]\d/u.test(t)) return;
  const rate=t.match(/(?:yuzde |(?<!\d)%)\s*(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)\s*%(?!\d)/u);
  if (!rate || (t.match(/%|yuzde/gu)??[]).length!==1) return;
  const pct=num(rate[1]??rate[2]);
  const rest=t.replace(rate[0]," ");
  const tip=/bahsis|\btip\b|trinkgeld|小费/u.test(t);
  const tax=/\b(?:kdv|vat|mwst|mehrwertsteuer)\b|增值税/u.test(t);
  if (tip===tax || pct>100 || /discount|indirim|rabatt|折扣|without|haric tut|ohne trinkgeld|不要/u.test(t)) return;
  const people=rest.match(/(\d+)\s*(?:kisi|people|persons?|personen|人)/u);
  const amounts=rest.replace(people?.[0]??"","").match(/\d+(?:[.,]\d+)?/gu);
  if (!amounts || amounts.length!==1 || num(amounts[0])>1e10) return;
  const value=Math.round(num(amounts[0])*100);
  const currency=t.match(/₺|\btl\b|lira|€|eur(?:o)?|\$|usd|¥|元/u)?.[0];
  const money=(c:number)=>(c/100).toLocaleString(lang,{minimumFractionDigits:2,maximumFractionDigits:2})+(currency?" "+currency.toUpperCase():"");
  const total=l("Toplam","Total","Gesamt","总计");
  if (tax && !people) {
    const included=/dahil|included|inclusive|incl\.?|gross|brutto|inkl|含税/u.test(t) && !/不含税/u.test(t);
    if (!included && !/haric|ekle|add|excluding|before tax|netto|zzgl|不含税|加税/u.test(t))
      return l("Tutar KDV dahil mi, hariç mi?","Is the amount before or after VAT?","Ist der Betrag brutto oder netto?","金额含税还是未税？");
    const net=included?Math.round(value*100/(100+pct)):value;
    const gross=included?value:value+Math.round(value*pct/100);
    return l("Vergisiz","Net","Netto","未税")+" · "+money(net)+"\n"+l("KDV","VAT","MwSt.","增值税")+" · "+money(gross-net)+"\n"+total+" · "+money(gross);
  }
  if (!tip) return;
  return splitBill(value,pct,people?Number(people[1]):undefined,currency??"",lang);
}

// All shares are in integer minor units, including any one-cent remainder.
export function splitBill(value:number,pct:number,people:number|undefined,currency:string,lang:Locale){
  const n=people??1;
  const l=say(lang);
  const money=(c:number)=>(c/100).toLocaleString(lang,{minimumFractionDigits:pct?2:0,maximumFractionDigits:2})+(currency?" "+currency.toUpperCase():"");
  const total=l("Toplam","Total","Gesamt","总计");
  if (!Number.isSafeInteger(n)||n<1) return l("Kişi sayısı en az 1 olmalı.","At least one person is required.","Mindestens eine Person ist nötig.","人数至少为一。");
  const extra=Math.round(value*pct/100), due=value+extra, restCents=due%n, share=Math.floor(due/n);
  const parts=restCents?restCents+" × "+money(share+1)+" + "+(n-restCents)+" × "+money(share):money(share);
  const tip=l("Bahşiş","Tip","Trinkgeld","小费")+" · "+money(extra)+"\n";
  return (pct?tip:"")+total+" · "+money(due)+(people?"\n"+l("Kişi başı","Per person","Pro Person","每人")+" · "+parts:"");
}

function proportions(t:string,lang:Locale) {
  const nums=t.match(/\d+(?:[.,]\d+)?/gu)?.map(num)??[];
  if (nums.length!==3 || /[-+%]|\d[.,]\d{3}/u.test(t) || nums.some(n=>n>1e9)) return;
  const fmt=(x:number)=>showNumber(lang,x);
  const l=say(lang);
  const people=[...t.matchAll(/(\d+)\s*(?:kisi|people|servings?|persons?|portionen|personen|人|份)/gu)];
  const amount=t.match(/(\d+(?:[.,]\d+)?)\s*(kg|gramm?s?|grams?|ml|litre[s]?|liters?|克|千克|毫升|升|g\b|l\b)/u);
  if (people.length===2 && amount && !/maliyet|fiyat|ucret|cost|price|preis|kostet|费用|价格|多少钱|分钟|dakika|minute|birlikte|toplam|combined|together|insgesamt|zusammen|一共/u.test(t)) {
    if (people.some(p=>/[.,]/u.test(t[p.index-1]??""))) return;
    const [from,to]=people.map(p=>+p[1]);
    if (!from || !to || !Number.isInteger(from)||!Number.isInteger(to)) return;
    const q=num(amount[1]);
    return l(fmt(to)+" kişi için ", "For "+fmt(to)+" servings, use ", "Für "+fmt(to)+" Portionen brauchst du ", fmt(to)+" 份需要 ")+
      fmt(q*to/from)+" "+amount[2]+".\n"+fmt(q)+" × "+fmt(to)+" ÷ "+fmt(from)+" = "+fmt(q*to/from);
  }
  const km=[...t.matchAll(/(\d+(?:[.,]\d+)?)\s*(?:km|kilomet(?:re|er)|公里|千米)/gu)];
  if (km.length===2 && amount && /^(?:litre|liter|l$|升)/u.test(amount[2])) {
    const perHundred=km.findIndex(k=>num(k[1])===100);
    if (perHundred<0) return;
    const distance=num(km[1-perHundred][1]), consumption=num(amount[1]);
    if (/maliyet|fiyat|ne kadar tutar|cost|kostet|费用|价格/u.test(t)) return;
    return l("Tahmini yakıt","Estimated fuel","Geschätzter Verbrauch","预计油耗")+" · "+fmt(distance*consumption/100)+" L\n"+
      fmt(distance)+" km × "+fmt(consumption)+" L / 100 km";
  }
}

// Fixed country facts. Locale-specific country names come from the platform's CLDR data.
const capitals = [
  "TR|Ankara|Ankara|Ankara|安卡拉","FR|Paris|Paris|Paris|巴黎","DE|Berlin|Berlin|Berlin|柏林","CN|Pekin|Beijing|Peking|北京",
  "US|Washington, DC|Washington, DC|Washington, D.C.|华盛顿哥伦比亚特区","GB|Londra|London|London|伦敦",
  "JP|Tokyo|Tokyo|Tokio|东京","CA|Ottawa|Ottawa|Ottawa|渥太华","AU|Kanberra|Canberra|Canberra|堪培拉",
  "IT|Roma|Rome|Rom|罗马","ES|Madrid|Madrid|Madrid|马德里","PT|Lizbon|Lisbon|Lissabon|里斯本",
  "IN|Yeni Delhi|New Delhi|Neu-Delhi|新德里","BR|Brasília|Brasília|Brasília|巴西利亚",
  "RU|Moskova|Moscow|Moskau|莫斯科","GR|Atina|Athens|Athen|雅典","AR|Buenos Aires|Buenos Aires|Buenos Aires|布宜诺斯艾利斯",
  "AZ|Bakü|Baku|Baku|巴库","AT|Viyana|Vienna|Wien|维也纳","BE|Brüksel|Brussels|Brüssel|布鲁塞尔",
  "NL|Amsterdam|Amsterdam|Amsterdam|阿姆斯特丹","KR|Seul|Seoul|Seoul|首尔","EG|Kahire|Cairo|Kairo|开罗",
  "MX|Meksiko|Mexico City|Mexiko-Stadt|墨西哥城","PL|Varşova|Warsaw|Warschau|华沙",
  "DK|Kopenhag|Copenhagen|Kopenhagen|哥本哈根","SE|Stockholm|Stockholm|Stockholm|斯德哥尔摩",
  "NO|Oslo|Oslo|Oslo|奥斯陆","FI|Helsinki|Helsinki|Helsinki|赫尔辛基","IE|Dublin|Dublin|Dublin|都柏林",
  "NZ|Wellington|Wellington|Wellington|惠灵顿","IR|Tahran|Tehran|Teheran|德黑兰","IQ|Bağdat|Baghdad|Bagdad|巴格达",
  "PK|İslamabad|Islamabad|Islamabad|伊斯兰堡","SA|Riyad|Riyadh|Riad|利雅得","AE|Abu Dabi|Abu Dhabi|Abu Dhabi|阿布扎比",
  "BG|Sofya|Sofia|Sofia|索非亚","CZ|Prag|Prague|Prag|布拉格","RO|Bükreş|Bucharest|Bukarest|布加勒斯特",
  "HU|Budapeşte|Budapest|Budapest|布达佩斯","UA|Kyiv|Kyiv|Kyjiw|基辅","GE|Tiflis|Tbilisi|Tiflis|第比利斯",
  "TH|Bangkok|Bangkok|Bangkok|曼谷","VN|Hanoi|Hanoi|Hanoi|河内","KE|Nairobi|Nairobi|Nairobi|内罗毕"
].map(line=>line.split("|"));

function capital(t:string,lang:Locale) {
  const question=t.match(/^(?:(?:what(?:'s| is) (?:the )?|the )?capital (?:city )?of (?:the )?|(?:was ist die |wie heisst die )?hauptstadt (?:von |der |des )?)(.+)$/u)
    ?? t.match(/^(.+?)(?:['’]?(?:nin|nun|in|un))? baskenti(?: ne| nedir| neresi| neresidir| hangi sehir| nerede)?$/u)
    ?? t.match(/^(.+?)的?首都(?:是哪里|在哪|是什么|是哪个城市)?$/u);
  if (!question) return;
  const name=question[1];
  const aliases:Record<string,string>={usa:"US",abd:"US",us:"US",uk:"GB",turkey:"TR",turkiye:"TR",ingiltere:"GB",england:"GB",amerika:"US",grossbritannien:"GB","vereinigten staaten":"US"};
  const display=new Intl.DisplayNames([lang],{type:"region"});
  const row=capitals.find(([code])=>fold(display.of(code)??"")===name || aliases[name]===code || code.toLowerCase()===name);
  if (row) return display.of(row[0])+" · "+say(lang)("Başkent","Capital","Hauptstadt","首都")+" — "+row[{tr:1,en:2,de:3,zh:4}[lang]];
}

export function dailyAnswer(input:string,lang:Locale,now=new Date()) {
  if (input.length>220 || /[\n{}]/u.test(input)) return;
  const t=fold(input).trim().replace(/\s+/gu," ").replace(/[.?!。？！]+$/u,"").trim()
    .replace(/^(?:lutfen |please |bitte |请问|请)/u,"");
  if (/yapma\b|istemiyorum|don't|do not|nicht\b|不要|instead|sonra da|and then|然后/u.test(t)) return;
  return calendar(t,lang,now) ?? finances(t,lang) ?? proportions(t,lang) ?? capital(t,lang);
}

// Only accept a standalone replacement for a known field in the preceding
// fast conversation. Recompute from the original quantities, not rounded text.
export function dailyFollowUp(input:string,lang:Locale,previous:string) {
  const edit=fold(input.trim()).replace(/[.!?。？！]+$/u,"").trim();
  const change=edit.match(/^(?:peki |ya |what about |how about |and |und |fur |那|如果是)?(\d{1,5})\s*(kisi(?:lik)?|people|persons?|servings?|personen|portionen|人|份)(?: olursa| icin| instead| dann|呢)?$/u);
  const source=fold(previous);
  if (change) {
    const people=Array.from(source.matchAll(/(\d+)\s*(?:kisi|people|persons?|servings?|personen|portionen|人|份)/gu));
    const field=people.at(-1);
    if (!field || !dailyAnswer(previous,lang) || Number(change[1])<1) return;
    const newGoal=source.slice(0,field.index)+change[1]+source.slice(field.index+field[1].length);
    return dailyAnswer(newGoal,lang);
  }
  const place=edit.match(/^(?:peki |ya |what about |how about |and |und |那)([\p{L} ]{2,40}?)(?:['’](?:da|de|ta|te|nin|nun|in|un)|呢)?$/u)?.[1];
  if (!place) return;
  if (capital(source.replace(/[.!?。？！]+$/u,""),lang)) return capital("capital of "+place,lang);
  if (zones.some(([names])=>names.split("|").includes(place)) && /saat kac|time in|time is it in|spat ist es in|uhr ist es in|几点/u.test(source)) {
    return calendar("what time is it in "+place,lang,new Date());
  }
}

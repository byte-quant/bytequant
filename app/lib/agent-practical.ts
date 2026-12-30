import {fold} from "./search-text";
import {showNumber} from "./agent-math";
import type {Locale} from "./site";

const dayMs=86_400_000;
const positive=(value:string)=>Number(value.replace(",","."));
const dateToken=/(\d{4})[-./年](\d{1,2})[-./月](\d{1,2})日?|(\d{1,2})[./](\d{1,2})[./](\d{4})/gu;

// Use UTC for civil day arithmetic. A daylight-saving change between the
// endpoints must not insert or remove a day.
export function practicalAnswer(input:string,locale:Locale,now=new Date()) {
  if (input.length>180 || /[\n{}@]/u.test(input)) return;
  const t=fold(input).trim().replace(/[?!。？！.]+$/u,"");
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const fmt=(n:number)=>showNumber(locale,n);
  if(/gecerli|valid (?:date|calendar)|gultig|有效日期/u.test(t)){
    const dates=Array.from(t.matchAll(dateToken));
    if(dates.length!==1 || /\d/u.test(t.replace(dateToken,"")))return;
    const [,y,m,d,a,b,c]=dates[0];
    const year=Number(y??c),month=Number(m??b),day=Number(d??a);
    if(year<1000)return;
    const date=new Date(Date.UTC(year,month-1,day));
    if(date.getUTCMonth()!==month-1 || date.getUTCDate()!==day)
      return l("Geçersiz tarih.","Invalid date.","Ungültiges Datum.","无效日期。")+
        (month>=1 && month<=12?" "+year+"-"+String(month).padStart(2,"0")+" · "+new Date(Date.UTC(year,month,0)).getUTCDate()+" "+l("gün","days","Tage","天"):"");
    return l("Geçerli tarih","Valid date","Gültiges Datum","有效日期")+" · "+date.toLocaleDateString(locale,{timeZone:"UTC",dateStyle:"full"});
  }
  if (/kac gun|gun fark|how many days|days (?:between|until)|wie viele tage|tage (?:bis|zwischen)|相差几天|还有几天|多少天/u.test(t)
    && !/is gun|hafta ici|working|business|workday|weekday|werktag|arbeitstag|工作日|haric|dahil|inclus|einschliess|包含/u.test(t)){
    const dates=Array.from(t.matchAll(dateToken));
    if (!dates.length || dates.length>2 || t.replace(dateToken,"").match(/\d/u)) return;
    const times=dates.map(m=>{
      const [y,mo,d]=m[1]?[+m[1],+m[2],+m[3]]:[+m[6],+m[5],+m[4]];
      const date=new Date(Date.UTC(y,mo-1,d));
      return y>=1000 && date.getUTCMonth()===mo-1 && date.getUTCDate()===d ? date.valueOf() : NaN;
    });
    if (!times.every(Number.isFinite)) return l("Bu takvim tarihi geçersiz.","Invalid calendar date.","Ungültiges Kalenderdatum.","日期无效。");
    if (times.length===1) times.unshift(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()));
    const days=(times[1]-times[0])/dayMs;
    const unit=l("gün",Math.abs(days)===1?"day":"days",Math.abs(days)===1?"Tag":"Tage","天");
    const label=times.map(x=>new Date(x).toLocaleDateString(locale,{timeZone:"UTC",dateStyle:"medium"})).join(" → ");
    const past=dates.length===1 && days<0 ? l("Geçen süre","Elapsed","Vergangen","已过去")+" · ":"";
    return past+fmt(Math.abs(days))+" "+unit+"\n"+label;
  }

  if (/\d/u.test(t) && !/[-+−]|\d[.,]\d{3}|\d+[.,]\d+[.,]\d/u.test(t)) {
    const values=t.match(/\d+(?:[.,]\d+)?/gu)??[];
    const power=t.match(/(\d+(?:[.,]\d+)?)\s*(kw\b|watt\b|w\b|千瓦|瓦)(?!h|时)/u);
    const hours=t.match(/(\d+(?:[.,]\d+)?)\s*(saat|hours?\b|stunden?\b|小时)/u);
    const days=t.match(/(?<![\d.,])(\d+)\s*(gun|days?|tage?|天)/u);
    if (power && hours && values.length===(days?3:2) && /kwh|kilovat|tuket|consum|electricity|energy|strom|verbrauch|千瓦时|耗电/u.test(t)
      && !/fiyat|maliyet|ucret|cost|price|kosten|preis|费用|电费|dakika|minute|分钟/u.test(t)) {
      const watts=positive(power[1])*(/kw|千瓦/u.test(power[2])?1000:1);
      const h=positive(hours[1]),n=days?+days[1]:1;
      if (watts>1e9 || h>1e5 || n>1e5 || (days && (h>24 || !/gunde|her gun|a day|per day|daily|taglich|pro tag|每天/u.test(t)))) return;
      return fmt(watts*h*n/1000)+" kWh\n"+fmt(watts/1000)+" kW × "+fmt(h)+" h"+(days?" × "+n:"")+"\n"+
        l("Bu tahmin, gücün çalışma boyunca sabit kaldığını varsayar.","This estimate assumes steady power while running.","Die Schätzung setzt eine gleichbleibende Leistung voraus.","估算假设运行时功率不变。");
    }

    const edges=Array.from(t.matchAll(/(\d+(?:[.,]\d+)?)\s*(cm|mm|km|m\b|米|厘米|毫米|千米)/gu));
    if (edges.length===2 && values.length===2 && edges[0][2]===edges[1][2] && !/fiyat|kenarini bul|cost|price|preis|价格/u.test(t)) {
      const [a,b]=edges.map(e=>positive(e[1]));
      if (!a || !b || Math.max(a,b)>1e7) return;
      const unit=edges[0][2];
      const area=/alan|area|flache|面积/u.test(t);
      const perimeter=/cevre|perimeter|umfang|周长/u.test(t);
      const diagonal=/kosegen|diagonal|对角线/u.test(t);
      const rectangle=/dikdortgen|rectangle|rectangular|rechteck|长方形|矩形/u.test(t);
      const triangle=/ucgen|triangle|dreieck|三角形/u.test(t);
      if (rectangle && !triangle && (area||perimeter||diagonal)) {
        const parts=[];
        if (area) parts.push(l("Alan","Area","Fläche","面积")+" · "+fmt(a)+" × "+fmt(b)+" = "+fmt(a*b)+" "+unit+"²");
        if (perimeter) parts.push(l("Çevre","Perimeter","Umfang","周长")+" · 2 × ("+fmt(a)+" + "+fmt(b)+") = "+fmt(2*(a+b))+" "+unit);
        if (diagonal) parts.push(l("Köşegen","Diagonal","Diagonale","对角线")+" · √("+fmt(a)+"² + "+fmt(b)+"²) ≈ "+fmt(Math.hypot(a,b))+" "+unit);
        return parts.join("\n");
      }
      if (triangle && !rectangle && area && !perimeter && /taban|base|grundseite|底/u.test(t) && /yuksekli[kg]|height|hohe|高/u.test(t))
        return fmt(a)+" × "+fmt(b)+" ÷ 2 = "+fmt(a*b/2)+" "+unit+"²";
    }
  }
  if (/^(?:wifi|wi-fi|internet)(?: baglantim)? (?:calismiyor|yok|kopuyor|baglanmiyor)(?: ne yapmaliyim)?$|^(?:my )?(?:wifi|wi-fi|internet) (?:is not working|isn't working|keeps dropping)$|^(?:mein )?(?:wlan|internet) (?:geht|funktioniert) nicht$|^(?:wifi|网络|无线网)(?:连不上|断了|不能用)$/u.test(t))
    return l("1. Aynı ağa ikinci bir cihaz bağlayın.\n2. Yalnızca bir cihazda sorun varsa Wi-Fi’yi kapatıp açın. Ağı unutmadan önce parolaya erişebildiğinizi kontrol edin.\n3. Hiçbir cihaz bağlanamıyorsa modemin internet ışığını ve sağlayıcının kesinti duyurularını kontrol edin.",
      "1. Try a second device on the same network.\n2. If only one device fails, toggle Wi-Fi. Check that you have the password before forgetting the network.\n3. If all devices fail, check the router’s Internet light and your provider’s outage notices.",
      "1. Teste ein zweites Gerät im selben Netz.\n2. Ist nur ein Gerät betroffen, schalte WLAN aus und wieder ein. Prüfe vor dem Löschen des Netzes, ob du das Passwort hast.\n3. Bei mehreren Geräten prüfe die Internetleuchte am Router und die Störungsmeldungen des Anbieters.",
      "1. 用另一台设备连接同一网络。\n2. 若只有一台出错，先关闭再打开 Wi-Fi。忘记网络前请确认知道密码。\n3. 若所有设备都无法连接，检查路由器的网络指示灯和运营商的故障公告。");
}

import {fold} from "./search-text";
import type {Locale} from "./site";

const day=86400000;
function calendarDate(raw:string,locale:Locale) {
  const t=fold(raw).trim().replace(/[,?.？]/gu,"");
  const year=t.match(/(?<!\d)([1-9]\d{3})(?!\d)/u)?.[0];
  if(!year||+year<1600)return;
  const iso=t.match(/\b\d{4}-(\d{1,2})-(\d{1,2})\b|年(\d{1,2})月(\d{1,2})日/u);
  let month=+(iso?.[1]??iso?.[3]??0);
  let date=+(iso?.[2]??iso?.[4]??0);
  if(!iso){
    if(!/hangi gun|weekday|which day|what day|wochentag|星期|周几/u.test(t))return;
    const formatter=new Intl.DateTimeFormat(locale,{timeZone:"UTC",month:"long"});
    for(let i=0;i<12;i++){
      const label=fold(formatter.format(Date.UTC(2024,i,1)));
      if(t.split(/\s+/u).includes(label))month=i+1;
    }
    date=Number(t.replace(year,"").match(/\b\d{1,2}\b/u)?.[0]);
  }
  const value=new Date(Date.UTC(+year,month-1,date));
  if(!month||!date||value.getUTCMonth()!==month-1||value.getUTCDate()!==date)return;
  return value;
}
export function calendarReply(question:string,locale:Locale){
  const t=fold(question);
  if(t.length>125 || /is gun|workday|business|werktag|工作日/u.test(t))return;
  const a=calendarDate(question,locale);
  if(!a)return;
  const amount=t.match(/(\d{1,5})\s*(?:gun|days?|tage?|天)\s*(ekle|sonra|once|cikar|hinzu|spater|后|前|later|before)?/u);
  const intent=amount?.[2]??t.match(/\b(add|subtract|minus|plus)\b/u)?.[0];
  if(amount&&intent){
    const n=Number(amount[1])*(/once|cikar|before|minus|subtract|前/u.test(intent)?-1:1);
    a.setTime(a.getTime()+n*day);
  }else if(!/hangi gun|weekday|what day|which day|wochentag|星期几|周几/u.test(t))return;
  return {answer:new Intl.DateTimeFormat(locale,{dateStyle:"full",timeZone:"UTC"}).format(a)+" · "+a.toISOString().slice(0,10)};
}

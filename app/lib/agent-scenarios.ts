import {comparePlans} from "./agent-plans";
import {fieldGuide} from "./agent-field-guide";
import { findEvidence } from "./agent-evidence";
import { everydayScience } from "./agent-everyday-science";
import { atlasAnswer } from "./agent-atlas-tr";
import { languageHelp } from "./agent-language-tr";
import { fieldNotes } from "./agent-field-notes-tr";
import { wordProblem } from "./agent-word-problems";
import { facts } from "./agent-facts";
import { cook } from "./agent-kitchen";
import { localNote } from "./agent-notes";
import { explainConcept } from "./agent-concepts";
import { practicalTips } from "./agent-advice";
import { infer } from "./agent-inference";
import type { Locale } from "./site";
import { fold } from "./search-text";
import { showNumber } from "./agent-math";
import { splitBill } from "./agent-daily";
import { listStatistic } from "./agent-quantities";
import { dailyIdeas } from "./agent-ideas";

type Bill={kind:"bill";amount:number;currency:string;people:number;tip:number};
type Trip={kind:"trip";distance:number;rate:number;price?:number;currency:string};
type Sale={kind:"sale";amount:number;currency:string;rates:number[]};
type Clock={kind:"clock";start:number;offset:number};
type Case=Bill|Trip|Sale|Clock;
type Turn={goal:string;mode?:string;intent?:string;locale:Locale;tools?:string[];web?:unknown;lookup?:unknown};
export type QuickResult={answer:string;usedContext?:boolean;suggestions?:string[]};

const number=(s:string)=>Number(s.replace(",","."));
const currency=/₺|\b(?:tl|lira|eur|euro|usd|gbp)\b|€|\$|£|¥|元/u;
const amount=/\d+(?:[.,]\d+)?/gu;
const percent=/(?:%|yuzde\s*)\s*(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)\s*%/gu;
const person=/(\d+)\s*(?:kisi|people|persons?|personen|leute|人)/u;
const normalize=(s:string)=>fold(s.trim()).replace(/[?.!。？！]+$/u,"").replace(/\s+/gu," ");
const clean=(s:string)=>s.replace(/^(?:peki |ya |and |what about |how about |und |那)/u,"");
const unit=(s:string)=>s.match(currency)?.[0].toUpperCase().replace(/^LIRA$/u,"TL")??"";

function clock(t:string,prior?:Case):Clock|undefined {
  const time=t.match(/(?:^|[^\d:])(\d{1,2}):(\d{2})(?![:\d])/u);
  const rest=time?t.replace(time[0]," "):t;
  const hours=rest.match(/(\d{1,3})\s*(?:saat|hours?|std\.?|stunden?|小时|h\b)/u);
  const mins=rest.match(/(\d{1,4})\s*(?:dakika|dk|minutes?|minuten|min\b|分钟)/u);
  if(!hours&&!mins || !/sonra|once|ekle|geri|ileri|cikar|after|later|before|add |subtract|fruher|spater|nach |vor |后|前|加上|减去/u.test(t))return;
  if(/(?:^|[\s\d])(?:am|pm)\b|utc|gmt|mola|break|pause|休息|[+-]\s*\d/u.test(t))return;
  if(/\d/u.test(rest.replace(hours?.[0]??"","").replace(mins?.[0]??"","")))return;
  const start=time?Number(time[1])*60+Number(time[2]):prior?.kind==="clock"?prior.start+prior.offset:undefined;
  if(start===undefined || time&&(+time[1]>23||+time[2]>59))return;
  const before=/once|geri|cikar|before|subtract|fruher|vor |前|减去/u.test(t);
  if(before&&/sonra|ekle|ileri|after|later|add |spater|nach |后|加上/u.test(t))return;
  const direction=before?-1:1;
  return {kind:"clock",start:(start%1440+1440)%1440,offset:direction*(+(hours?.[1]??0)*60+ +(mins?.[1]??0))};
}

function parse(t:string,prior?:Case):Case|undefined {
  if(t.length>200||/[\n\r@{}=]|[−+-]\s*\d|\d[.,]\d{3}|\d{11}|\d[.,]\d+[.,]\d|istemiyorum|yapma\b|do not|don't|nicht\b|不要/u.test(t))return;
  const time=clock(t,prior);
  if(time)return time;
  const units=t.match(/(\d+(?:[.,]\d+)?)\s*(?:litres?|liters?|litre|l\b|升)/u);
  const distances=[...t.matchAll(/(\d+(?:[.,]\d+)?)\s*(?:km|kilometre|kilometers?|公里|千米)/gu)].map(m=>number(m[1]));
  const price=/litresi|litre fiyati|litre basi|per lit|per l\b|\/l\b|pro liter|每升/u.test(t);
  if(units&&distances.length===2&&distances.includes(100)){
    const extra=t.replace(units[0],"").replace(/\d+(?:[.,]\d+)?\s*(?:km|kilometre|kilometers?|公里|千米)/gu,"").match(amount)??[];
    if(extra.length>1||extra.length===1&&(!price||!unit(t)))return;
    if(!extra.length&&/maliyet|tutar|fiyat|cost|preis|kosten|费用|价格/u.test(t))return;
    const rate=number(units[1]);
    if(rate<=0||rate>500)return;
    return {kind:"trip",distance:distances.find(d=>d!==100)??100,rate,price:extra[0]?number(extra[0]):undefined,currency:unit(t)};
  }
  if(prior?.kind==="trip"&&t.length<75&&(t.match(amount)??[]).length===1){
    if(price&&unit(t))return {...prior,price:number(t.match(amount)![0]),currency:unit(t)};
    if(distances.length===1&&/^\d+(?:[.,]\d+)?\s*(?:km|公里)(?: olsa| ise| instead| stattdessen|呢)?$/u.test(clean(t)))return {...prior,distance:distances[0]};
  }
  if(/kdv|verg[i]|vat\b|mwst|tax\b|税|enflasyon|faiz|interest|zins|利息|zam\b|increase|artis|erhoh|上涨/u.test(t))return;
  const rates=[...t.matchAll(percent)].map(m=>number(m[1]??m[2]));
  if(rates.some(r=>r>100)||(t.match(/%|yuzde/gu)??[]).length!==rates.length)return;
  const rest=t.replace(percent," ");
  const values=(rest.match(amount)??[]).map(number);
  if(rates.length>=2&&rates.length<=5&&values.length===1&&
     /indirim|iskonto|discount|\boff\b|rabatt|降价|优惠|折扣/u.test(t)&&
     /sonra|ardisik|ust uste|ardindan|then|followed|successive|danach|anschlie|dann|nacheinander|再|连续/u.test(t)&&
     !/orijinal|ilk fiyat|onceki fiyat|original|ursprung|原价|mi |yoksa|versus/u.test(t))
    return {kind:"sale",amount:values[0],currency:unit(t),rates};
  if(prior?.kind==="sale"&&rates.length===1&&!values.length&&t.length<60){
    const index=/\bilk\b|birinci|first|erst|第一/u.test(t)?0:/ikinci|second|zweit|第二/u.test(t)?1:/\bson\b|last|letzt|最后/u.test(t)?prior.rates.length-1:-1;
    if(index>=0)return {...prior,rates:prior.rates.map((v,i)=>index===i?rates[0]:v)};
  }
  const people=rest.match(person);
  const parts=rest.replace(people?.[0]??""," ").match(amount)??[];
  const tip=/bahsis|\btip\b|trinkgeld|小费/u.test(t);
  if(people&&(+people[1]<1||+people[1]>100000||/[,.]\d+\s*(?:kisi|people|personen|人)/u.test(t)))return;
  if(rates.length>1 || tip!==!!rates.length || /indirim|discount|without|haric|dahil|inklusive|included|\bohne\b|含小费/u.test(t))return;
  if(people&&parts.length===1&&unit(t)&& (tip||/bolus|paylas|kisi basi|hesab[i]? |split|share|divide|per person|teilen|pro person|平分|均分|每人/u.test(t))){
    return {kind:"bill",amount:number(parts[0]),currency:unit(t),people:+people[1],tip:rates[0]??0};
  }
  if(prior?.kind==="bill"&&!parts.length&&t.length<68){
    if(tip&&!people)return {...prior,tip:rates[0]};
    if(people&&!tip&&/^\d+\s*(?:kisi|people|persons?|personen|leute|人)(?: olsak| olsa| olursa| olsun| icin| instead| stattdessen|呢)?$/u.test(clean(t)))return {...prior,people:+people[1]};
  }
}

function describe(item:Case,locale:Locale):QuickResult|undefined {
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const fmt=(n:number)=>showNumber(locale,n);
  if(item.kind==="clock"){
    const {start,offset}=item;
    const stamp=(n:number)=>[Math.floor(n/60),n%60].map(v=>String(v).padStart(2,"0")).join(":");
    const day=Math.floor((start+offset)/1440);
    const shift=day===0?"":day===1?l("ertesi gün","next day","am Folgetag","次日"):day===-1?l("önceki gün","previous day","am Vortag","前一天"):
      (day>0?"+":"")+day+" "+l("gün","days","Tage","天");
    const result=stamp(start+offset-day*1440);
    return {answer:result+(shift?" · "+shift:"")+"\n"+stamp(start)+(offset<0?" − ":" + ")+fmt(Math.abs(offset))+" "+l("dk","min","Min.","分钟")+" = "+result,
      suggestions:[l("15 dakika daha ekle","Add 15 minutes","15 Minuten später","再加上15分钟")]};
  }
  if(item.kind==="bill"){
    const answer=splitBill(Math.round(item.amount*100),item.tip,item.people,item.currency,locale);
    return {answer,
      suggestions:item.tip&&item.people===4?[]:[item.tip?l("4 kişi olsak?","What about 4 people?","Und 4 Personen?","那4人呢？"):l("%10 bahşiş ekle","Add a 10% tip","10% Trinkgeld","加10%小费")]};
  }
  const money=(v:number)=>v.toLocaleString(locale,{maximumFractionDigits:2})+(item.currency?" "+item.currency:"");
  if(item.kind==="trip"){
    const {distance,rate,price}=item;
    const liters=distance*rate/100;
    const cost=price===undefined?"":"\n"+l("Yakıt maliyeti","Fuel cost","Kraftstoffkosten","燃油费用")+" · "+fmt(liters)+" L × "+money(price)+" = "+money(liters*price);
    return {answer:l("Tahmini yakıt","Estimated fuel","Geschätzter Verbrauch","预计油耗")+" · "+fmt(liters)+" L\n"+fmt(distance)+" km × "+fmt(rate)+" L / 100 km"+cost};
  }
  const {rates,amount:base}=item;
  let step=base;
  const lines=rates.map(rate=>{
    const before=step;
    step*=1-rate/100;
    return money(before)+" × "+fmt(1-rate/100)+" = "+money(step);
  });
  return {answer:l("Son fiyat","Final price","Endpreis","最终价格")+" · "+money(step)+"\n"+lines.join("\n")+
    "\n"+l("Toplam indirim","Total discount","Gesamtrabatt","共节省")+" · "+money(base-step)+(base>0?" ("+fmt((1-step/base)*100)+"%)":"")};
}


// Reuse the existing number-list grammar. Only the operation changes across turns.
function stats(t:string,locale:Locale,previous:string[]):QuickResult|undefined{
  const operation=/^(?:peki |and |what about |und |那)?(?:the |der )?(modu?|mode|modus|众数|medyani?|median|ortalama(?:si)?|toplami?|minimumu?|maksimumu?|en buyuk|en kucuk|aciklik|acikligi|average|mean|sum|range|maximum|durchschnitt|summe|spannweite|中位数|平均值|最大值|最小值|总和|极差)(?: ne| nedir| kac|呢)?$/u;
  const follow=t.match(operation);
  if(!follow)return;
  let source="";
  for(const input of previous){
    if(operation.test(input))continue;
    source=input;
  }
  const result=listStatistic(source,locale,follow[1]);
  if(result)return {...result,usedContext:true};
}

export function quickScenario(input:string,locale:Locale,history:Turn[]):QuickResult|undefined{
  if(input.length>200||!input.trim()||/[\r\n@{}]|https?:|📎|🖼/iu.test(input))return;
  const text=normalize(input);
  const note=localNote(input,locale,history);
  if(note)return note;
  const direct=parse(text);
  if(direct)return describe(direct,locale);
  const prior:string[]=[];
  for(let i=history.length-1;i>=0&&prior.length<10;i--){
    const t=history[i];
    if(t.locale!==locale||t.mode!=="fast"||t.intent!=="conversation"||t.tools?.length||t.web||t.lookup||
      t.goal.length>200||/[📎🖼…\n\r@{}]|https?:/iu.test(t.goal))break;
    prior.unshift(normalize(t.goal));
  }
  if(prior.length){
    let last:Case|undefined;
    for(const t of prior)last=parse(t,last);
    const next=last&&parse(text,last);
    if(next){
      const reply=describe(next,locale);
      if(reply)return {...reply,usedContext:true};
    }
    const summary=stats(text,locale,prior);
    if(summary)return summary;
  }
  return comparePlans(text,prior,locale) ?? fieldGuide(text,locale,prior) ?? everydayScience(text,locale) ?? cook(text,locale,prior) ?? wordProblem(text,locale,input) ?? facts(text,locale,input) ??
    (locale==="tr" ? languageHelp(text,input,prior) ?? atlasAnswer(text) ?? fieldNotes(text) : undefined) ??
    infer(text,locale,prior,input) ?? explainConcept(text,locale,prior) ?? practicalTips(text,locale) ?? findEvidence(text,locale) ?? dailyIdeas(text,locale,prior);
}

import {linearReply} from "./agent-algebra";
import {programReply} from "./agent-program";
import {calendarReply} from "./agent-calendar";
import {seriesReply} from "./agent-series";
import {formulaReply} from "./agent-science";
import {placeReply} from "./agent-facts";
import {arithmeticReply,mathAnswer,showNumber} from "./agent-math";
import {quantityAnswer} from "./agent-quantities";
import {fold} from "./search-text";
import {taskBody} from "./agent-turn";
import {instructionInData} from "./agent-guard";
import type {Locale} from "./site";

type Context={locale:Locale;goal:string;intent?:string;tools?:string[];web?:unknown;lookup?:unknown;citation?:unknown;passage?:boolean;usedContext?:boolean};
type LocalResult={answer:string;usedContext?:boolean;tool?:string};
function measurements(input:string,locale:Locale):LocalResult|undefined{
  const t=fold(input).replace(/[?？.。]+$/u,"").trim();
  const fmt=(n:number)=>showNumber(locale,n);
  if(/(?:\d\s*|\s)(?:\w+\s*\/\s*\w+|mph|kmh|knots?|kph|knoten|[\w]+ per (?:hour|second)|米\/秒|公里\/小时|千米\/小时)/u.test(t)){
    const conversion=quantityAnswer(input,locale,[]);
    if(conversion)return conversion;
  }
  const duration=t.match(/^(bir|\d+) saat(?: (\d+) dakika)?(?: toplam)? kac (saniye|dakika)(?: eder)?$/u);
  if(duration){
    const min=(duration[1]==="bir"?1:+duration[1])*60+Number(duration[2]??0);
    return {answer:fmt(min)+" dakika = "+fmt(min*60)+" saniye"};
  }
  const mixed=t.match(/^(\d+) (metre|kilometre|kilogram|litre) (\d+) (santim|santimetre|metre|gram|mililitre) kac (\w+?)(?:dir|dur|tir|tur)?$/u);
  if(mixed && mixed[4]===mixed[5] && ["metre santim","metre santimetre","kilometre metre","kilogram gram","litre mililitre"].includes(mixed[2]+" "+mixed[4])){
    const scale=mixed[2]==="metre"?100:1000;
    return {answer:mixed[1]+" × "+scale+" + "+mixed[3]+" = "+fmt(+mixed[1]*scale + +mixed[3])+" "+mixed[4]};
  }
  const simple=t.match(/^(\d+(?:[,.]\d+)?) (duzine|milisaniye|inc|metre kare|santigrat derece) kac (tane|saniye|santimetre|santimetre kare|fahrenheit)(?:dir|ye esittir)?$/u);
  if(simple){
    const amount=Number(simple[1].replace(",","."));
    const pairs:Record<string,[number,number]>={"duzine tane":[12,0],"milisaniye saniye":[.001,0],"inc santimetre":[2.54,0],"metre kare santimetre kare":[10000,0],"santigrat derece fahrenheit":[1.8,32]};
    const pair=pairs[simple[2]+" "+simple[3]];
    if(pair)return {answer:fmt(amount)+" × "+fmt(pair[0])+(pair[1]?" + "+pair[1]:"")+" = "+fmt(amount*pair[0]+pair[1])+" "+simple[3]};
  }
  const speed=t.match(/^(?:saatte )?(\d+) (?:km|kilometre) hizla (\d+) saatte kac (?:km|kilometre)(?: gidilir)?$/u);
  if(speed)return {answer:speed[1]+" km/h × "+speed[2]+" h = "+fmt(+speed[1]*+speed[2])+" km"};
  const rate=t.match(/^(\d+) (?:km|kilometre)(?:yi|'yi)? (\d+) saatte (?:gittim|gidilirse) ortalama hiz\w* kac$/u);
  if(rate&&+rate[2])return {answer:rate[1]+" km ÷ "+rate[2]+" h = "+fmt(+rate[1]/+rate[2])+" km/h"};
  const delta=t.match(/^(\d+) (?:lira|tl)dan (\d+) (?:liraya|tl'ye) (?:cikis|dusus|degisim) yuzde kac(?: artis| azalis)?$/u);
  if(delta && +delta[1])return {answer:"("+delta[2]+" − "+delta[1]+") ÷ "+delta[1]+" × 100 = %"+fmt((+delta[2]- +delta[1])*100/+delta[1])};
  const share=t.match(/^(\d+) sayisinin %(\d+(?:[.,]\d+)?)['’]?[iu](?: ne kadar)?$/u);
  const percent=t.match(/^(?:what is )?(\d+(?:\.\d+)?) percent of (\d+)$/u);
  if(share||percent){
    const n=Number(share?.[1]??percent?.[2]),p=Number((share?.[2]??percent?.[1]??"").replace(",","."));
    return {answer:fmt(n)+" × "+fmt(p)+" ÷ 100 = "+fmt(n*p/100)};
  }
  const normalized=t.replace(/^bir gunde /u,"1 gun ").replace(/ (?:bulunur|eder)$/u,"")
    .replace(/ (?:umrechnen)$/u,"").replace(/\?? ondalik birim kullan$/u,"").replace(/santimetreye esittir/u,"cm");
  if(normalized!==t)return quantityAnswer(normalized,locale,[]);
}

// Use the same resolver in a normal turn and for each independent subtask.
// Context never crosses a tool invocation, attachment, source or a new thread.
export function exactReply(input:string,locale:Locale,history:Context[]):LocalResult|undefined {
  if(input.length>480 || /[\n\r@{}<>]|https?:/iu.test(input) || instructionInData(input))return;
  const question=taskBody(input);
  const recent=history.slice(-8);
  const prior=recent.slice(recent.findLastIndex(row=>row.locale!==locale || row.intent==="workflow" ||
    row.tools?.length || row.web || row.lookup || row.citation || row.passage || row.goal.length>480 ||
    /[\n📎🖼]/u.test(row.goal) || instructionInData(row.goal))+1);
  const goals=[...prior.map(row=>taskBody(row.goal)),question];
  const answer=linearReply(goals,locale)??programReply(goals,locale)??formulaReply(goals,locale)??
    seriesReply(goals,locale)??placeReply(goals,locale)??calendarReply(question,locale)??measurements(question,locale);
  if(answer)return answer;
  if(/^(?:indirim yerine )?yuzde \d+ (?:zam|indirim)(?: yap)?$/u.test(fold(question))){
    for(const row of prior.slice().reverse()){
      const source=fold(row.goal).match(/^(\d+) (?:tl|lira).*(?:indirim|zam)/u);
      if(source){
        const percent=Number(question.match(/\d+/u)?.[0]);
        const amount=Number(source[1]);
        const plus=fold(question).includes("zam");
        return {answer:amount+" TL "+(plus?"+":"−")+" %"+percent+" = "+showNumber(locale,amount*(1+(plus?1:-1)*percent/100))+" TL",usedContext:true};
      }
      if(!/^(?:peki |ya )?(?:yuzde|%)/u.test(fold(row.goal)))break;
    }
  }
  const calc=arithmeticReply(question,prior,locale);
  if(calc)return {answer:calc,usedContext:true};
  const expression=fold(question).replace(/^(?:simdi|şimdi|now|jetzt|现在)\s*/iu,"").replace(/\s+(?:kac|hesapla)[?]?$/iu,"");
  if(/^[\d\s(),.+*/×÷−?？-]+$/u.test(expression)){
    const result=mathAnswer(expression,locale);
    if(result)return {answer:result};
  }
}

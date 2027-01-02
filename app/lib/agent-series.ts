import type {Locale} from "./site";
import {showNumber} from "./agent-math";
import {fold} from "./search-text";

const operations = [
  ["mean", /ortalama|\b(?:mean|average|mittelwert|durchschnitt)\b|平均数?/u, "Ortalama","Mean","Mittelwert","平均数"],
  ["median", /medyan|median|中位数?/u, "Medyan","Median","Median","中位数"],
  ["mode", /\bmod(?:u|e|us)?\b|众数/u, "Mod","Mode","Modus","众数"],
  ["min", /\ben kucug|\ben kucuk|\bmin(?:imum)?\b|最小/u, "En küçük","Minimum","Minimum","最小值"],
  ["max", /\ben buyug|\ben buyuk|\bmax(?:imum)?|maksimum\b|最大/u, "En büyük","Maximum","Maximum","最大值"],
  ["sum", /toplam|\b(?:sum|summe|total)\b|求和|总和/u, "Toplam","Sum","Summe","总和"],
  ["range", /aciklig|aciklik|\b(?:range|spannweite)\b|极差/u, "Açıklık","Range","Spannweite","极差"],
  ["variance", /varyans|variance|varianz|方差/u, "Varyans","Variance","Varianz","方差"],
  ["std", /standar[td] (?:sapma|deviation)|standardabweichung|标准差/u, "Standart sapma","Standard deviation","Standardabweichung","标准差"],
  ["asc", /kucukten buyuge|artan|ascending|aufsteigend|升序/u, "Artan","Ascending","Aufsteigend","升序"],
  ["desc", /buyukten kucuge|azalan|descending|absteigend|降序/u,"Azalan","Descending","Absteigend","降序"],
  ["unique", /farkli deger sayisi|unique count|count distinct|verschiedene werte|不同值/u,"Farklı değer sayısı","Distinct values","Verschiedene Werte","不同值数量"],
] as const;
type Op=typeof operations[number];
type Series={data:number[];ops:Op[];sample:boolean;above?:number};
const number=(x:string)=>Number(x.replace(",","."));
const picks=(text:string)=>operations.filter(([,rule])=>rule.test(text));
function parse(text:string,prior?:Series):Series|undefined{
  const ops=picks(text);
  const sample=/orneklem|sample|stichprobe|样本/u.test(text);
  // Numeric series have one contiguous region. Measurements and word
  // problems must keep their units and go to the appropriate solver.
  const threshold=text.match(/(-?\d+(?:[.,]\d+)?)['’]?(?:dan|den|tan|ten) buyuk kac/u);
  const rest=threshold?text.replace(threshold[0]," "):text;
  const seq=rest.match(/-?\d+(?:[.,]\d+)?(?:[\s,;、，]+-?\d+(?:[.,]\d+)?)+/u)?.[0];
  if(seq && !/[,;、，]\s*[,;、，]|\d-\d|[*/^+=%]|geometrik|harmonik|geometric|harmonic|moving average|agirlik/u.test(rest) && (ops.length||threshold) && !/\d|[+*=/%:]|eksi|km|saat|yas|dakika|yuzde|agirlik|weighted|\byil|year|age\b|hour|kg|hiz|speed|sure|gunluk|ucret|fiyat|tl\b/u.test(rest.replace(seq,"").replace(/[:：]/gu,""))){
    const data=seq.split(/[,;、，\s]+/u);
    const values=seq.includes(";")?seq.split(/\s*;\s*/u).map(number):
      seq.includes(", ")||!/,\d/u.test(seq)||!/\s/u.test(seq)?data.map(Number):seq.split(/\s+/u).map(number);
    if(values.length<2 || values.length>100 || values.some(x=>!Number.isFinite(x)||Math.abs(x)>1e12))return;
    return {ops:[...ops],data:values,sample,above:threshold?number(threshold[1]):undefined};
  }
  if(!prior || text.length>70)return;
  const data=[...prior.data];
  const change=text.match(/^(-?\d+(?:[.,]\d+)?) yerine (-?\d+(?:[.,]\d+)?)(?: al| yaz)?$/u);
  const add=text.match(/^(?:add |ekle )?(-?\d+(?:[.,]\d+)?)(?: (?:da |de )?ekle| to the list)$/u);
  if(change && data.filter(v=>v===number(change[1])).length===1)data[data.indexOf(number(change[1]))]=number(change[2]);
  else if(add)data.push(number(add[1]));
  else if(/^(?:son (?:sayiyi|elemani) cikar|remove (?:the )?last(?: number)?|删除最后一个)$/u.test(text) && data.length>1)data.pop();
  else if(ops.length && !/\d/u.test(text)){
    const leftover=ops.reduce((s,op)=>s.replace(op[1]," "),text)
      .replace(/\b(?:peki|ya|ayni|bu|dizinin|listenin|bunlarin|ve|ile|sini|si|i|u|in|ini|larini|de|da|goster|simdi|yeni|nedir|ne|kac|hesapla|sirala|and|what|is|the|how|about|und|die|das|der|bitte)\b|呢|是多少/gu,"").trim();
    if(!leftover.replace(/\s+/gu,"").replace(/^(?:s?ini|larini|lari|unu|ugunu|ni|nu|u|i)$/u,""))return {ops:[...ops],data,sample:sample||prior.sample};
    return;
  }else return;
  if(data.length<=100 && data.every(n=>Number.isFinite(n)&&Math.abs(n)<=1e12))return {...prior,data};
}

export function seriesReply(goals:string[],locale:Locale){
  const clean=(q:string)=>fold(q).replace(/[?？!.。]+$/u,"").trim();
  const latest=clean(goals.at(-1)??"");
  let state=parse(latest);
  const usedContext=!state;
  if(!state){
    if(!picks(latest).length && !/yerine|ekle|cikar|remove|to the list|删除/u.test(latest))return;
    for(const q of goals)state=parse(clean(q),state);
  }
  if(!state)return;
  const {ops,data,sample,above}=state;
  const fmt=(v:number)=>showNumber(locale,v);
  const n=data.length;
  const sorted=[...data].sort((a,b)=>a-b);
  const sum=data.reduce((a,b)=>a+b,0);
  const mean=sum/n;
  const variance=data.reduce((a,b)=>a+(b-mean)**2,0)/(sample?n-1:n);
  const counts=new Map<number,number>();
  sorted.forEach(x=>counts.set(x,(counts.get(x)??0)+1));
  const peak=Math.max(...counts.values());
  const values={
    sum,mean,min:sorted[0],max:sorted[n-1],range:sorted[n-1]-sorted[0],
    median:(sorted[Math.floor(n/2)]+sorted[Math.floor((n-1)/2)])/2,unique:counts.size,
    variance,std:Math.sqrt(variance),
  };
  if(sample && n<2)return;
  const rows=ops.map(([key,,tr,en,de,zh])=>{
    const v=key==="mode"?peak===1?({tr:"tekrar yok",en:"no repeats",de:"keine Wiederholung",zh:"无重复"})[locale]:
      [...counts].filter(([,k])=>k===peak).map(([x])=>fmt(x)).join(" · ")+" (×"+peak+")":
      key==="asc"||key==="desc"?(key==="asc"?sorted:sorted.slice().reverse()).map(fmt).join(" · "):fmt(values[key]);
    const scope=key==="std" || key==="variance" ? (sample?" (n − 1)":" (n)"):"";
    return {tr,en,de,zh}[locale]+scope+" = "+v;
  });
  if(above!==undefined)rows.push("> "+fmt(above)+" → "+data.filter(n=>n>above).length+" "+({tr:"adet",en:"values",de:"Werte",zh:"个"})[locale]);
  if(usedContext && !ops.every(([op])=>op==="asc" || op==="desc"))rows.unshift(data.map(fmt).join(" · "));
  return {answer:rows.join("\n"),usedContext};
}

import type {Locale} from "./site";
import {showNumber} from "./agent-math";
import {fold} from "./search-text";

// A linear expression always has the form ax + b. Propagate coefficients
// through the parse tree. Never run user text as executable code.
type Linear=[number,number];
function side(expr:string,variable:string):Linear {
  const tokens=expr.match(/\d+(?:\.\d+)?|[^\s]/gu)??[];
  let i=0;
  function factor():Linear {
    const token=tokens[i++];
    if(token==="+"||token==="-"){
      const [a,b]=factor();
      return token==="+"?[a,b]:[-a,-b];
    }
    if(token==="("){
      const value=sum();
      if(tokens[i++]!==")")throw Error();
      return value;
    }
    if(token===variable)return [1,0];
    if(!token || !/^\d/u.test(token))throw Error();
    return [0,Number(token)];
  }
  function product():Linear {
    let [a,b]=factor();
    while(i<tokens.length && ["*","/",variable,"("].includes(tokens[i])){
      const op=tokens[i];
      if(op==="*"||op==="/")i++;
      const [c,d]=factor();
      if(op==="/"){
        if(c!==0||d===0)throw Error();
        a/=d;b/=d;
      }else{
        if(a*c!==0)throw Error();
        a=a*d+b*c;b*=d;
      }
    }
    return [a,b];
  }
  function sum():Linear {
    let [a,b]=product();
    while(tokens[i]==="+"||tokens[i]==="-"){
      const sign=tokens[i++]==="+"?1:-1;
      const [c,d]=product();a+=c*sign;b+=d*sign;
    }
    return [a,b];
  }
  const result=sum();
  if(i!==tokens.length||!result.every(n=>Number.isFinite(n) && Math.abs(n)<=1e12))throw Error();
  return result;
}
function equation(goal:string){
  const q=fold(goal).replace(/[×·]/gu,"*").replaceAll("÷","/").replaceAll("−","-")
    .replace(/(?<=\d),(?=\d)/gu,".").replace(/[?？.。]+$/u,"").trim()
    .replace(/^(?:solve(?: for [a-z])?|find [a-z] if|lose(?: die gleichung)?|denklemi coz|解方程|求解)[: ]*/u,"")
    .replace(/[, ]*(?:denklemi(?:nin cozum kumesi nedir|nde [a-z] kac|ni coz)|(?:is )?solvable|ise (?:[a-z] kac(?:tir)?|cozum var mi)|(?:islemini )?(?:adim adim )?coz|wie gross ist [a-z]|求\s*[a-z]|有解吗)$/u,"")
    .replace(/^is /u,"");
  if(q.length>120 || !/^[0-9a-z+*/.()\s-]+=[0-9a-z+*/.()\s-]+$/u.test(q)||/\d\s+\d|[a-z]\s*\d|\d\s*[a-z]\s*\d/u.test(q))return;
  const vars=new Set(q.match(/[a-z]/gu));
  if(vars.size!==1)return;
  const v=[...vars][0];
  const [left,right]=q.split("=");
  try{return {v,left,right,a:side(left,v),b:side(right,v)};}catch{return;}
}
export function linearReply(goals:string[],locale:Locale){
  let eq:ReturnType<typeof equation>;
  const last=fold(goals.at(-1)??"");
  if(!/=|sag taraf|sol taraf|kontrol et|check (?:the )?result|verify|prufe|验算/u.test(last))return;
  for(const raw of goals){
    const t=fold(raw).trim().replace(/[?？.。]+$/u,"");
    const correction=t.match(/^(sag|sol) taraf (-?\d+(?:[.,]\d+)?)(?: olsun)?$/u);
    if(correction && eq)eq=equation(correction[1]==="sag"?eq.left+"="+correction[2]:correction[2]+"="+eq.right);
    else if(!/^(?:(?:sonucu |bunu )?kontrol et|check (?:the )?result|verify|prufe|验算)$/u.test(t))eq=equation(raw);
  }
  if(!eq)return;
  const {v,a:[a,b],b:[c,d]}=eq;
  const k=a-c,n=d-b;
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const f=(x:number)=>showNumber(locale,x);
  const usedContext=!last.includes("=");
  if(![a,b,c,d,k,n].every(x=>Number.isFinite(x) && Math.abs(x)<=1e12) || (n!==0 && Math.abs(n)<1e-10))return;
  if(!k)return {usedContext,answer:"0 = "+f(n)+" · "+(n===0?l("Tüm gerçek sayılar çözümdür.","All real numbers are solutions.","Alle reellen Zahlen sind Lösungen.","所有实数都是解。"):l("Çözüm yok.","No solution.","Keine Lösung.","无解。"))};
  const result=n/k;
  if(Math.abs(k)<1e-10 || !Number.isFinite(result) || Math.abs(result)>1e12 || Math.abs(a*result+b-c*result-d)>1e-6)return;
  const answer=v+" = "+f(result);
  const step=f(k)+v+" = "+f(n);
  return {usedContext,answer:answer+"\n"+step+"\n"+l("Kontrol","Check","Probe","验算")+" · "+f(a*result+b)+" = "+f(c*result+d)};
}

import {privateOrInstruction} from "./agent-guard";
import {fold} from "./search-text";
import type {Locale} from "./site";
import {rankSentences} from "./agent-retrieval";

export type View = "table"|"list"|"json";
const marker=/^\s*(?:[-*•]|\d{1,3}[.)])\s+/u;
export function answerRows(text:string) {
  const lines=text.trim().split(/\n+/u);
  return (lines.length>1 ? lines : text.split(/(?<=[.!?])\s+|(?<=[。！？])/u)).map(line=>line.replace(marker,"").trim()).filter(Boolean);
}

export function formatAnswer(text:string,kind:View,locale:Locale) {
  if(!text.trim() || text.length>3000 || /\x60{3}|^\s*\|/mu.test(text))return;
  const rows=answerRows(text);
  if(rows.length>60 || rows.length===0)return;
  const pairs=rows.map(line=>line.match(/^([^:：·]{1,48})\s*[:：·]\s+(.+)$/u));
  const keyed=pairs.every(p=>p!==null);
  let value:string;
  if(kind==="json"){
    const items=keyed?pairs.map(p=>({label:p[1].trim(),value:p[2]})):rows;
    value="\x60\x60\x60json\n"+JSON.stringify(items,null,2)+"\n\x60\x60\x60";
  } else if(kind==="list")value=rows.map(row=>"- "+row).join("\n");
  else {
    if(text.includes("|"))return;
    const [key,column,content]={tr:["Alan","Değer","İçerik"],en:["Field","Value","Content"],de:["Feld","Wert","Inhalt"],zh:["字段","值","内容"]}[locale];
    value="| "+(keyed?key:"#")+" | "+(keyed?column:content)+" |\n| --- | --- |\n"+
      rows.map((row,i)=>"| "+(keyed?pairs[i]![1].trim():i+1)+" | "+(keyed?pairs[i]![2]:row)+" |").join("\n");
  }
  return value.length<=3000?value:undefined;
}

export function requestedView(request:string):View|undefined {
  const q=fold(request.trim().replace(/[.!?。！？]+$/u,""));
  const match=q.match(/^(?:(?:bunu|yaniti|cevabi|bu yaniti|sonucu|simdi) )?(tablo|liste|json)(?:(?:ya|ye|yi|'a|a|su|sine)? (?:olarak |halinde |formatinda )?(?:yap|ver|goster|cevir|donustur|yaz))$/u)
    ??q.match(/^(?:as (?:a )?|(?:turn|convert|format|put) (?:that|it|this|the answer) (?:as |into )(?:a )?|als (?:eine )?)(table|list|json|tabelle|liste)(?: bitte| anzeigen)?$/u)
    ??q.match(/^(?:把它|将其)?(?:做成|转为|转换为|用)(表格|列表|json)(?:表示|输出)?$/u);
  if(match)return match[1]==="json"?"json":/list|列表/u.test(match[1])?"list":"table";
}

export function replacePart(text:string,index:number,part:string){
  const rows=text.split("\n");
  if(index<0||index>=rows.length||!rows[index].trim()||!part.trim()||/[\r\n]/u.test(part))return;
  const prefix=rows[index].match(marker)?.[0]??"";
  rows[index]=prefix+part.trim().replace(marker,"");
  return rows.join("\n");
}

export function shorterPart(text:string,subject:string,locale:Locale) {
  const sentences=text.split(/(?<=[.!?])\s+|(?<=[。！？])/u).filter(Boolean);
  if(sentences.length<2)return;
  const best=rankSentences(sentences,subject,locale)[0];
  return sentences[best?.i??0];
}

export function validRewrite(before:string,part:string){
  const numbers=(s:string)=>(s.match(/\d+(?:[.,]\d+)?/gu)??[]).sort().join("|");
  return part.trim().length>=Math.max(2,before.length*.4) && part.trim()!==before.trim() && part.length<=700 && !/[\r\n<>{}]|\x60{3}|https?:\/\//iu.test(part) &&
    !privateOrInstruction(part) && numbers(before)===numbers(part);
}


export function validStructure(text:string) {
  if(/^\s*\x60{3}json\b/iu.test(text)){
    const data=text.trim().match(/^\x60{3}json\s*\n([\s\S]+)\n\x60{3}$/iu);
    if(!data)return false;
    try{JSON.parse(data[1]);}catch{return false;}
  }
  if(/^\s*\|/u.test(text)){
    const rows=text.trim().split("\n");
    return rows.length>=3 && /^\|(?:\s*:?-{3,}:?\s*\|)+$/u.test(rows[1]) &&
      rows.every(row=>row.startsWith("|")&&row.endsWith("|")&&row.split("|").length===rows[0].split("|").length);
  }
  return true;
}

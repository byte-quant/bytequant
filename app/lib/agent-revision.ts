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
  const words=(v:string)=>fold(v).match(/[\p{L}\d]+/gu)??[];
  const a=words(before),b=words(part);
  // A lone changed suffix or typo is not a useful rewrite.
  if(a.length===b.length && a.every((w,i)=>w===b[i] ||
    (Math.min(w.length,b[i].length)>=4 && (w.startsWith(b[i]) || b[i].startsWith(w) ||
      (a.length>2 && w.length<=8 && b[i].length<=8 && w.slice(0,4)===b[i].slice(0,4))))))return false;
  if(/\b(?:not|never|nicht|kein|degil|yok)\b|[不没]/u.test(fold(before)) !==
    /\b(?:not|never|nicht|kein|degil|yok)\b|[不没]/u.test(fold(part)))return false;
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

// A small, explicit plain-language pass. Preserve names, figures, negatives
// and quoted material. If no phrase applies, leave the section as written.
const concise:Record<Locale,[RegExp,string][]>={
  tr:[
    [/en kısa süre (?:içerisinde|içinde)/giu,"en kısa sürede"],
    [/en kısa sürede/giu,"bir an önce"],[/geri dönüş sağlamanız gerekiyor/giu,"yanıt vermeniz gerekiyor"],
    [/lütfen bir an önce yanıt vermeniz gerekiyor/giu,"lütfen bir an önce yanıt verin"],
    [/geri dönüş yapabilir misiniz/giu,"yanıt verebilir misiniz"],
    [/bu sebepten dolayı/giu,"bu yüzden"],[/bu nedenle/giu,"bu yüzden"],
    [/şu (?:an itibarıyla|anda)/giu,"şimdi"],[/[İi]lk olarak/giu,"önce"],
    [/daha sonrasında/giu,"sonra"],
    [/gerekli olan/giu,"gerekli"],[/mümkün olduğu kadar/giu,"olabildiğince"],
    [/kontrol ettiğinizden emin olun/giu,"kontrol edin"],[/bir araya getirin/giu,"birleştirin"],
    [/gerçekten çok/giu,"çok"],[/söz konusu olan/giu,"söz konusu"]
  ],
  en:[
    [/\bin order to\b/giu,"to"],[/\bat this point in time\b/giu,"now"],[/\bdue to the fact that\b/giu,"because"],
    [/\bin the event that\b/giu,"if"],[/\bprior to\b/giu,"before"],[/\bmake use of\b/giu,"use"],
    [/\bhas the ability to\b/giu,"can"],
    [/\bwith regard to\b/giu,"about"],[/\bon a daily basis\b/giu,"daily"]
  ],
  de:[
    [/\bzum jetzigen Zeitpunkt\b/giu,"jetzt"],[/\baus diesem Grund\b/giu,"deshalb"],
    [/\bim Hinblick auf\b/giu,"für"],[/\bin der Lage ist\b/giu,"fähig ist"],
    [/\baufgrund der Tatsache, dass\b/giu,"weil"],[/\bim Anschluss daran\b/giu,"danach"]
  ],
  zh:[[/在目前这个阶段/gu,"目前"],[/由于这个原因/gu,"因此"],[/在此之后/gu,"之后"],[/在这种情况下/gu,"此时"],[/有能力进行/gu,"能进行"]]
};

export function plainSection(text:string,locale:Locale) {
  if(!text || text.length>700 || /[\n\r"“”«»<>{}\x60]|https?:/iu.test(text) || privateOrInstruction(text))return;
  let value=text;
  for(const [pattern,word] of concise[locale]){
    value=value.replace(pattern,(found,offset)=>{
      if(locale!=="zh" && (/\p{L}/u.test(value[offset-1]??"") || /\p{L}/u.test(value[offset+found.length]??"")))return found;
      return /^\p{Lu}/u.test(found)?word[0].toLocaleUpperCase(locale)+word.slice(1):word;
    });
  }
  return value===text?undefined:value;
}

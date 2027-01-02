import {privateOrInstruction} from "./agent-guard";
import { fold } from "./search-text";
import type { Locale } from "./site";

// Small, bounded corpora only. Terms and postings never leave this tab.
const omit=/^(?:bir|olan|veya|icin|ama|gibi|ile|daha|nedir|hangi|neden|nerede|nereden|zaman|kac|kim|neydi|saat|yapilacak|nasil|olacak|peki|metne|gore|the|and|for|from|with|that|this|are|was|where|when|does|which|what|why|who|will|how|about|did|then|would|please|der|und|die|ein|das|ist|mit|eine|wann|findet|woher|wer|was|wie|dem|den|einer|laut|什么|哪里|何时|怎么|在哪|哪儿|时候|的是|根据|原文|为什么)$/u;

function terms(text:string) {
  const result:string[]=[];
  for(const word of fold(text).match(/[\p{Script=Latin}]+|\d+|\p{Script=Han}+/gu)??[]) {
    if(/^\p{Script=Han}/u.test(word)){
      for(let i=1;i<word.length;i++)result.push(word.slice(i-1,i+1));
    } else if(word.length>=3 || /^\d+$/u.test(word))result.push(word);
  }
  return result.filter(t=>!omit.test(t));
}

function same(a:string,b:string,locale:Locale){
  if(a===b)return true;
  if(Math.min(a.length,b.length)<4 || /\d/u.test(a+b))return false;
  const [short,long]=a.length<b.length?[a,b]:[b,a];
  if(!long.startsWith(short))return false;
  const suffix=long.slice(short.length);
  if(locale==="tr")return /^(?:(?:lar|ler)?(?:im|um|imiz|umuz)(?:de|da|den|dan|in|un|i|u)?|lar|ler|nin|nun|in|un|dan|den|de|da|te|ta|si|su|i|u|a|e|yi|yu|ya|ye|nde|nda|ini|unu|na|ne|dir|dur|tir|tur|yor|di|ti|acak|ecek)$/u.test(suffix);
  return locale==="en"?/^(?:s|es|d|ed|ing)$/u.test(suffix):locale==="de"&&/^(?:e|en|er|es|s|n)$/u.test(suffix);
}

// BM25 over sentences. Exact numeric identifiers are hard constraints for
// private documents. Rank a second time for each follow-up, never search
// the previous answer as though it were an original record.
export function rankSentences(lines:string[],query:string,locale:Locale){
  const keys=[...new Set(terms(query))].slice(0,32);
  if(!keys.length||!lines.length)return [];
  const docs=lines.map(terms);
  const average=docs.reduce((n,doc)=>n+doc.length,0)/docs.length||1;
  const freq=keys.map(k=>docs.map(doc=>doc.reduce((n,w)=>n+Number(same(k,w,locale)),0)));
  const idf=freq.map(column=>Math.log(1+(docs.length+.5)/(column.filter(Boolean).length+.5)));
  return docs.map((doc,i)=>{
    let score=0,hits=0,missingNumber=false;
    keys.forEach((key,j)=>{
      const n=freq[j][i];
      if(n) {
        hits++;
        score+=idf[j]*n*2.2/(n+1.2*(.45+.55*doc.length/average));
      }else if(/^\d+$/u.test(key))missingNumber=true;
    });
    return {i,score,hits,coverage:hits/keys.length,missingNumber,onlyDigits:hits && keys.some(k=>!/^\d+$/u.test(k)) && keys.every((k,j)=>/^\d+$/u.test(k)||!freq[j][i])};
  }).sort((a,b)=>b.score-a.score||a.i-b.i);
}

const prefix=/^(?:(?:bu )?metne göre|(?:based on|according to) (?:the|this) (?:text|passage)|laut (?:diesem |dem )?text|(?:根据|依据)(?:下文|下列文字|以下内容|这段文字|(?:这段|以下|给定的?)?文本|原文|材料|文章))[,， ]*\s*/iu;
const continuation=/^(?:peki|ya|aynı metinde|metinde|bu metinde|and|how about|what about|in the text|und|wie sieht es mit|im text)\s+|^(?:那|那么|文中)/iu;
const field=/^(?:nerede|ne zaman|hangi tarihte|kim|hangi gün|saat kaçta|when|where|who|wann|wo|wer|在哪里|何时|谁)$/iu;
const ordinals:Record<string,number>={
  ilk:1,birinci:1,first:1,erste:1,ersten:1,ikinci:2,second:2,zweite:2,zweiten:2,ucuncu:3,third:3,dritte:3,dritten:3,
  一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10
};
export function referenceNumber(key:string){
  return Object.hasOwn(ordinals,key)?ordinals[key]:Number(key);
}
function sentenceNumber(q:string){
  const t=fold(q);
  const key=t.match(/^\[(\d{1,3})\]$/u)?.[1]
    ??t.match(/^第(\d{1,3}|[一二三四五六七八九十])[句行](?:呢|是什么|说了什么)?$/u)?.[1]
    ??t.match(/^(\d{1,3}\.|ilk|birinci|ikinci|ucuncu)\s*(?:cumle|satir)(?:yi|i|de|da)?(?: ne diyor| ne yaziyor| neydi| goster)?$/u)?.[1]?.replace(".","")
    ??t.match(/^(?:show |what does )?(?:the )?(first|second|third) (?:sentence|line)(?: say| please)?$/u)?.[1]
    ??t.match(/^(?:zeig |was sagt )?(?:der |den |die )?(\d{1,3}\.|ersten?|zweiten?|dritten?)\s*(?:satz|zeile)(?: anzeigen| anschauen)?$/u)?.[1]?.replace(".","")
    ??t.match(/^(?:sentence|line|satz|zeile)\s*(\d{1,3})(?: please| anzeigen| anschauen)?$/u)?.[1];
  return key?referenceNumber(key):undefined;
}
type Reading={locale:Locale;lines:string[];query:string;selected:number[]};
export type ReadingSession=Reading & {time:number};
// Split on paragraphs, punctuation and word boundaries in that order.
// Preserve sentence numbering for ordinary passages. Bound the number
// of ranked records even for pasted logs containing thousands of lines.
export function passageChunks(value:string) {
  const parts:string[]=[];
  const rows=value.replace(/\r\n?/gu,"\n").split(/(?<=[.!?])\s+|(?<=[。！？])|\n+/u);
  for(const row of rows) {
    let rest=row.trim();
    if(!rest)continue;
    if(privateOrInstruction(rest)){parts.push("");continue;}
    while(rest.length>540){
      let cut=Math.max(rest.lastIndexOf(" ",540),rest.lastIndexOf("；",540),rest.lastIndexOf("，",540));
      if(cut<240)cut=/[\uD800-\uDBFF]/u.test(rest[539])?539:540;
      parts.push(rest.slice(0,cut).trim());
      rest=rest.slice(cut).trim();
    }
    if(rest)parts.push(rest);
  }
  if(parts.length<=320)return parts;
  const compact:string[]=[];
  for(const row of parts) {
    const i=compact.length-1;
    if(row && compact[i] && compact[i].length+row.length<300)compact[i]+="\n"+row;
    else if(row)compact.push(row);
  }
  return compact;
}

// For a model with little context, select cited excerpts instead of
// blindly truncating the beginning of a long attachment.
export function attachmentContext(text:string,goal:string,locale:Locale) {
  if(!text)return "";
  const safe=!privateOrInstruction(text);
  const question=/[?？]|\b(?:hangi|neden|kac|kim|when|what|where|which|wer|wann|welche)\b|多少|哪里/u.test(fold(goal));
  if(!question && safe)return text;
  const lines=passageChunks(text);
  if(!question)return lines.filter(Boolean).join("\n");
  const top=rankSentences(lines,goal,locale).filter(x=>!x.missingNumber&&!x.onlyDigits&&x.hits).slice(0,4);
  return top.map(({i})=>"["+(i+1)+"] "+lines[i]).join("\n");
}

// Compare two explicitly dated observations. Refuse ambiguous amounts,
// mixed units, or multiple candidates for the same year.
function comparison(lines:string[],query:string,locale:Locale) {
  const years=query.match(/\b(?:19|20)\d{2}(?=\D|$)/gu);
  if(years?.length!==2 || years[0]===years[1])return;
  const q=fold(query);
  const total=/toplam|sum\b|total|zusammen|summe|合计|总和/u.test(q);
  if(!total && !/fark|difference|differenz|差额|相差/u.test(q))return;
  const keys=terms(query.replace(/(\d{4})[’\x27](?:ten|tan|den|dan|e|a)\b/giu,"$1")).filter(k=>!/^\d+$|^toplam|^fark|^arasi|^ile$|^difference$|^between$|^total$|^sum$|^differenz$|^zusammen$|^summe$|^zwischen$|^und$|^years?$|^yil|^the$|^beiden$|^betragt$|相差|多少|差额|合计|总和/u.test(k));
  const observations=years.map(year=>lines.flatMap((line,i)=>{
    if(!line.includes(year) || line.match(/\d+/gu)?.length!==2 || /[−-]\s*\d|\d[.,]\d/u.test(line))return [];
    const amount=line.replace(year,"").match(/(\d{1,9})\s*(TL|TRY|EUR|USD|kg|km|euro[s]?|pounds?|dollars?|元|公斤|千米)(?!\p{Script=Latin})/iu);
    const words=terms(line);
    if(!amount || !keys.length || !keys.every(k=>words.some(w=>same(k,w,locale))))return [];
    return [{i,n:Number(amount[1]),unit:amount[2]}];
  }));
  if(observations.some(a=>a.length!==1))return;
  const [a,b]=observations.map(x=>x[0]);
  if(a.i===b.i || fold(a.unit)!==fold(b.unit))return;
  const [left,right]=total||a.n>b.n?[a,b]:[b,a];
  const equation=left.n+(total?" + ":" − ")+right.n+" = "+(total?a.n+b.n:left.n-right.n)+" "+a.unit;
  return {selected:[a.i,b.i],equation};
}

export function readAttachment(goal:string,text:string,locale:Locale) {
  if(!goal.trim() || goal.length>200 || !/[?？]|\b(?:hangi|nerede|kac|when|what|where|which|wer|wann|welche)\b|多少|哪里/u.test(fold(goal)))return;
  const query=goal.replace(/^(?:dosyaya göre|dosyada|according to the file|in the file|laut der datei|in der datei|根据文件|文件中)[,， ]*/iu,"").trim();
  return retrieve(passageChunks(text),query,locale,false);
}


export function readPassage(text:string,locale:Locale,previous?:Reading) {
  if(text.length>20000)return;
  const prefixed=prefix.test(text);
  const body=text.replace(prefix,"");
  const initial=prefixed && body.match(/^([^:：?\n？]{3,130})[?？:：\n]+\s*([\s\S]*\S)$/u);
  const prior=previous?.locale===locale?previous:undefined;
  let question:string,lines:string[],refs:number[]=[];
  if(initial){
    question=initial[1].trim();
    lines=passageChunks(initial[2]);
  } else {
    if(!prior || text.length>150 || /[\n\r@{}<>]|https?:/iu.test(text))return;
    const q=body.replace(continuation,"").replace(/[?？.!。]+$/u,"").trim().replace(/^(\d{4}) (?:için|icin)$/iu,"$1");
    const ref=sentenceNumber(q);
    const more=/^(?:başka hangi cümle|sıradaki cümle|sonraki cümle|next sentence|nächster satz|下一句)$/iu.test(q);
    if(!prefixed&&ref===undefined&&!more&&!/^\d{4}$/u.test(q)&&!field.test(q)&&!continuation.test(body)&&!(/呢$/u.test(q)&&locale==="zh"))return;
    lines=prior.lines;
    if(ref!==undefined||more){
      const n=ref!==undefined?ref-1:(prior.selected.at(-1)??lines.length)+1;
      refs=lines[n]?[n]:[];
      question=prior.query;
      return describe(lines,refs,question,locale,true);
    }
    const numbers=q.match(/\d+/gu)??[];
    const oldNumbers=prior.query.match(/\d+/gu)??[];
    const onlyValue=/^\d{1,6}(?:['’]?(?:te|ta|de|da|yılı|yılında)|年呢?|呢)?$/iu.test(q);
    const keepTerms=field.test(q)||onlyValue;
    const inherited=keepTerms?prior.query.replace(/\d+年?呢?/gu," "):"";
    const samePeriod=!prefixed&&!numbers.length&&oldNumbers.length===1&&/^(?:19|20)\d{2}$/u.test(oldNumbers[0]);
    question=[q,inherited,samePeriod?oldNumbers[0]:""].join(" ").trim().slice(0,200);
    if(!prefixed && !keepTerms && !numbers.length && !terms(q).some(k=>lines.some(line=>terms(line).some(w=>same(k,w,locale)))))return;
  }
  return retrieve(lines,question,locale,!initial);
}

function retrieve(lines:string[],question:string,locale:Locale,follow:boolean) {
  let refs:number[]=[];
  const result=comparison(lines,question,locale);
  if(result){
    const answer=describe(lines,result.selected,question,locale,follow);
    return {...answer,answer:result.equation+"\n\n"+answer.answer};
  }
  const ranked=rankSentences(lines,question,locale)
    .filter(r=>!r.missingNumber && !r.onlyDigits && r.hits && r.coverage>=(locale==="zh" ? .2 : .45));
  if(ranked.length){
    const best=ranked.filter(r=>r.score>=ranked[0].score*.90 && r.hits===ranked[0].hits);
    if(best.length<=3)refs=best.map(r=>r.i).sort((a,b)=>a-b);
  }
  return describe(lines,refs,question,locale,follow);
}

function describe(lines:string[],selected:number[],query:string,locale:Locale,follow:boolean){
  const title={tr:"Paylaştığın metindeki ilgili bölüm",en:"Relevant passage in your text",de:"Passende Textstelle",zh:"原文相关句子"}[locale];
  const missing={tr:"Bu metinde soruyu doğrulayacak açık bir bölüm bulamadım. Metindeki bir adla veya cümle numarasıyla sorabilirsin.",en:"I found no clear support in the text. Try a name from the passage or a sentence number.",de:"Im Text fehlt ein eindeutiger Beleg. Nenne einen Begriff oder die Satznummer.",zh:"原文中没有明确依据。可以用文中的名称或句子编号提问。"}[locale];
  const answer=selected.length?title+"\n"+selected.map(i=>"["+(i+1)+"] "+lines[i]).join("\n"):missing;
  return {answer,follow,reading:{lines,selected,query,locale}};
}

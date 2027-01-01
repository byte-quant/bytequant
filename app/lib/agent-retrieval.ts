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
  if(locale==="tr")return /^(?:lar|ler|nin|nun|in|un|dan|den|de|da|te|ta|si|su|i|u|a|e|yi|yu|ya|ye|nde|nda|ini|unu|na|ne|dir|dur|tir|tur|yor|di|ti|acak|ecek)$/u.test(suffix);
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

const prefix=/^(?:(?:bu )?metne göre|(?:based on|according to) (?:the|this) (?:text|passage)|laut (?:diesem |dem )?text|根据(?:下文|这段文字|原文))[,， ]*\s*/iu;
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
export function readPassage(text:string,locale:Locale,previous?:Reading) {
  if(text.length>20000)return;
  const prefixed=prefix.test(text);
  const body=text.replace(prefix,"");
  const initial=prefixed && body.match(/^([^:：?\n？]{3,130})[?？:：\n]+\s*([\s\S]*\S)$/u);
  const prior=previous?.locale===locale?previous:undefined;
  let question:string,lines:string[],refs:number[]=[];
  if(initial){
    question=initial[1].trim();
    lines=initial[2].split(/(?<=[.!?])\s+|(?<=[。！？])|\n+/u).map(x=>x.trim()).filter(Boolean);
  } else {
    if(!prior || text.length>150 || /[\n\r@{}<>]|https?:/iu.test(text))return;
    const q=body.replace(continuation,"").replace(/[?？.!。]+$/u,"").trim();
    const ref=sentenceNumber(q);
    const more=/^(?:başka hangi cümle|sıradaki cümle|sonraki cümle|next sentence|nächster satz|下一句)$/iu.test(q);
    if(!prefixed&&ref===undefined&&!more&&!field.test(q)&&!continuation.test(body)&&!(/呢$/u.test(q)&&locale==="zh"))return;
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
  if(lines.length>160||lines.some(line=>line.length>700))lines=[];
  const ranked=rankSentences(lines,question,locale)
    .filter(r=>!r.missingNumber && !r.onlyDigits && r.hits && r.coverage>=(locale==="zh" ? .2 : .45));
  if(ranked.length){
    const best=ranked.filter(r=>r.score>=ranked[0].score*.90 && r.hits===ranked[0].hits);
    if(best.length<=3)refs=best.map(r=>r.i).sort((a,b)=>a-b);
  }
  return describe(lines,refs,question,locale,!initial);
}

function describe(lines:string[],selected:number[],query:string,locale:Locale,follow:boolean){
  const title={tr:"Paylaştığın metindeki ilgili bölüm",en:"Relevant passage in your text",de:"Passende Textstelle",zh:"原文相关句子"}[locale];
  const missing={tr:"Bu metinde soruyu doğrulayacak açık bir bölüm bulamadım. Metindeki bir adla veya cümle numarasıyla sorabilirsin.",en:"I found no clear support in the text. Try a name from the passage or a sentence number.",de:"Im Text fehlt ein eindeutiger Beleg. Nenne einen Begriff oder die Satznummer.",zh:"原文中没有明确依据。可以用文中的名称或句子编号提问。"}[locale];
  const answer=selected.length?title+"\n"+selected.map(i=>"["+(i+1)+"] "+lines[i]).join("\n"):missing;
  return {answer,follow,reading:{lines,selected,query,locale}};
}

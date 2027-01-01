import { fold } from "./search-text";
import type { Locale } from "./site";

type Previous={locale:Locale;goal:string;web?:unknown;lookup?:unknown;transient?:boolean;passage?:boolean;citation?:unknown};
const style=/^(?:bunu |biraz |daha |make it |etwas |再){0,3}(resmi|samimi|kisa|kisalt|formal|friendlier|more formal|shorter|formeller|lockerer|kurzer|正式|自然|简短)(?: yaz| olsun| yap| formulieren|一点)?$/u;

// Realize the user's own refusal in direct speech. Preserve the predicate,
// avoid inventing excuses and reuse the same content only on an explicit edit.
function refusal(input:string,locale:Locale){
  if(input.length>190 || /[<>{}@:\n\d]|çevir|translate|übersetz|翻译/iu.test(input))return;
  const q=input.trim().replace(/[?？.!。]+$/u,"");
  const t=fold(q);
  if(locale==="tr" && /(?:nasil|kirmadan|nazik|kibar)/u.test(t) && /soyl|diy|yaz|ilet|anlat|belirt|bildir/u.test(t)){
    const verb=q.match(/([\p{L}]{1,28}?)(amayacağımı|emeyeceğimi)(?= )/iu);
    if(!verb)return;
    // Turkish stem-final consonant alternation is already in the input.
    if(verb.index && q[verb.index-1]!==" ")return;
    const root=verb[1].toLocaleLowerCase("tr");
    const prefix=q.slice(0,verb.index).trim().split(/\s+/u).at(-1)??"";
    const aux=/^(?:et|ed|ol)$/u.test(root) && /^(?:yardım|destek|eşlik|kabul|teslim|dahil|katkı|devam|iptal|kayıt|katkıda)$/iu.test(prefix);
    if(/^(?:ol|ed|et)$/u.test(root)&&!aux)return;
    return (aux?prefix.toLocaleLowerCase("tr")+" ":"")+root+(verb[2][0].toLowerCase()==="a"?"amayacağım":"emeyeceğim");
  }
  if(locale==="en"){
    const part=q.match(/^how (?:do|can|should) I .{0,70}?(?:that )?I (?:can['’]t|cannot|won['’]t be able to) ([\p{L} '’-]{2,62})$/iu)?.[1];
    if(part && /tell|say|explain/u.test(t))return "I won’t be able to "+part.replace(/\btheir\b/gu,"your").replace(/\bthem\b/gu,"you");
  }
  if(locale==="de"){
    const part=q.match(/^wie (?:kann|soll) ich .{0,65}?,? dass ich ([\p{L} -]{2,58}) kann$/iu)?.[1];
    if(part && /nicht|kein/iu.test(part))return "ich kann "+part;
  }
  if(locale==="zh"){
    const part=q.match(/^怎么.{0,24}?(?:说|告诉.{0,8}?[，,])我(不能|没法|无法)([\p{Script=Han}]{1,26})$/u);
    if(part)return "我"+part[1]+part[2];
  }
}

export function politeReply(input:string,locale:Locale,history:Previous[]){
  const t=fold(input.trim()).replace(/[?？.!。]+$/u,"");
  const edit=style.test(t);
  let original=input;
  if(edit){
    for(const turn of history.slice(-4).reverse()){
      if(turn.locale!==locale || turn.web || turn.lookup || turn.passage || turn.citation)return;
      if(style.test(fold(turn.goal).replace(/[?？.!。]+$/u,"")))continue;
      original=turn.goal;
      break;
    }
  }
  const clause=refusal(original,locale);
  if(!clause)return;
  const formal=/resmi|formal|formell|正式/u.test(t);
  const brief=/kisa|shorter|kurzer|简短/u.test(t);
  const line={
    tr:brief?"Üzgünüm, bu kez "+clause+".":formal?"Merhaba, ne yazık ki bu kez "+clause+". Planınızı buna göre yapabilmeniz için önceden haber vermek istedim.":"Keşke yapabilsem ama bu kez "+clause+". Seni son anda zor durumda bırakmamak için şimdiden söylemek istedim.",
    en:brief?"Sorry, "+clause+".":formal?"Unfortunately, "+clause+". I wanted to let you know early so you have time to make other arrangements.":"I’m sorry, "+clause+". I wanted to tell you now so you have time to make another plan.",
    de:brief?"Tut mir leid, "+clause+".":formal?"Leider "+clause.replace(/^ich kann/u,"kann ich")+". Ich möchte Ihnen rechtzeitig Bescheid geben, damit Sie anders planen können.":"Es tut mir leid, "+clause+". Ich sage dir gleich Bescheid, damit du noch umplanen kannst.",
    zh:brief?"抱歉，"+clause+"。":formal?"很抱歉，"+clause+"。提前告知您，方便您另作安排。":"真不好意思，"+clause+"。我想早点跟你说，好让你有时间做别的安排。"
  }[locale];
  return {kind:"imagine" as const,answer:line,usedContext:edit,exact:true};
}

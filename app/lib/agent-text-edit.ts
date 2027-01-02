import { privateOrInstruction } from "./agent-guard";
import type { LocalAIConversationTurn } from "./local-ai";
import type { Locale } from "./site";
import { fold } from "./search-text";

// Treat edits as transformations of the last authored text. Don't re-prompt
// a model with a document, tool result, citation or a different conversation.
export function reviseWriting(request:string,locale:Locale,last?:LocalAIConversationTurn) {
  if(!last || last.locale!==locale || last.intent!=="conversation" || last.tools?.length ||
    last.passage || last.lookup || last.web || last.citation || last.siteDestination || last.toolOutput || (last.transient && !last.offlineDraft) ||
    last.answer.length>2600 || !last.answer.trim() || /[📎🖼]/u.test(last.goal) ||
    /[\x60{}<>]|https?:|[=]|…$/u.test(last.answer) || privateOrInstruction(request) ||
    privateOrInstruction(last.goal) || privateOrInstruction(last.answer))return;
  const prior=last.answer.trim();
  const q=request.trim().replace(/[.?!。！？]+$/u,"");
  const phrase=q.match(/^[“"]([^"”\n]{1,70})[”"] yerine [“"]([^"”\n]{1,70})[”"](?: yaz| kullan| olsun)?$/iu)
    ??q.match(/^(?:replace|ersetze) [“"]([^"”\n]{1,70})[”"] (?:with|durch) [“"]([^"”\n]{1,70})[”"]$/iu)
    ??q.match(/^把[“"]([^"”\n]{1,70})[”"]替换为[“"]([^"”\n]{1,70})[”"]$/u);
  if(phrase && phrase[1].trim() && prior.includes(phrase[1]) && prior.indexOf(phrase[1])===prior.lastIndexOf(phrase[1]))
    return prior.replace(phrase[1],()=>phrase[2]);
  const creative=/masal|oyku|hikaye|siir|mesaj|taslak|e-?posta|mektup|davetiye|metin|slogan|story|poem|draft|message|email|letter|tale|gedicht|geschichte|entwurf|brief|nachricht|故事|童话|邮件|短信|诗/u;
  if(!creative.test(fold(last.goal)) && !(last.usedContext && creative.test(fold(q))))return;
  const fragment=q.match(/^(?:başına|sonuna|prepend|append|am anfang|am ende) [“"]([^"”\n]{1,120})[”"](?: ekle| hinzufügen)?$/iu)
    ??q.match(/^在(?:开头|结尾)加上[“"]([^"”\n]{1,120})[”"]$/u);
  if(fragment)return /^(?:basina|prepend|am anfang|在开头)/u.test(fold(q))?fragment[1]+"\n"+prior:prior+"\n"+fragment[1];
  if(locale!=="tr" || !/masal|hikaye|oyku/u.test(fold(last.goal)) || /\n/u.test(prior))return;
  const naming=q.match(/^([\p{L}]{2,24}?)(?:n?[ıiuü]n) adı ([\p{L}-]{2,32}) olsun(?:[,.!]?\s*(?:masalı|hik[aâ]yeyi|öyküyü) (?:yeniden |tekrar )?yaz)?$/iu);
  if(!naming)return;
  const root=fold(naming[1]),name=naming[2];
  // Only rename a unique subject. Preserve the plot, punctuation and any
  // additional descriptive phrases in the already accepted story.
  const candidates=[...prior.matchAll(/[\p{L}]+/gu)].filter(([word])=>
    [root,root+"si",root+"su",root+"i",root+"u"].includes(fold(word)));
  if(candidates.length!==1)return;
  const word=candidates[0];
  const start=word.index!+word[0].length;
  if(!/^(?:\s|,)/u.test(prior.slice(start)))return;
  return prior.slice(0,start)+" "+name+prior.slice(start);
}

import { imagery } from "./agent-imagery";
import type { Locale } from "./site";
import { addsInformation } from "./agent-open-talk";
import { exactWords,respectsRequest,wordTotal } from "./agent-answer-shape";
import { briefType } from "./agent-brief";
import { fold } from "./search-text";

// Compare normalized content on each side of a title separator. Articles,
// punctuation and case cannot disguise an echo. Avoid treating a quoted
// title or a deliberate repetition in a poem as a bad heading.
export function repeatsHeading(text:string){
  const units=(part:string)=>fold(part).match(/[a-z0-9]+|\p{Script=Han}/gu)
    ?.filter(w=>!/^(?:bir|ve|ile|a|the|an|and|der|die|das|ein|eine|und|的|一|个)$/u.test(w))??[];
  const parts=text.split(/\s*[:：—–|]\s*|\s+-\s+|\n/u).map(units).filter(words=>words.length);
  const tokens=parts.flat();
  if(parts.length>1 && parts.some((words,i)=>i && words.every(w=>parts[0].includes(w))))return true;
  if(tokens.length<2)return false;
  const middle=tokens.length/2;
  return (Number.isInteger(middle) && tokens.slice(0,middle).every((word,i)=>word===tokens[i+middle])) ||
    (tokens.length>=4 && new Set(tokens).size<=middle);
}

// A generated candidate competes with the first draft. A short affirmative
// or a single invented token should not displace a complete message.
export function preferCandidate(input:string,locale:Locale,answer:string,draft?:string){
  if(!addsInformation(input,answer))return false;
  const count=exactWords(input);
  if(count && !/repeat|tekrarla|wiederhol|重复/u.test(fold(input))){
    const tokens:string[]=fold(answer).match(/[\p{L}0-9]+/gu)??[];
    if(count<=5 && new Set(tokens).size<tokens.length)return false;
    if(/kelimeyle|sozcukle|betimle|tasvir et|in three words|mit drei wortern|个词描述/u.test(fold(answer)))return false;
    const slots=imagery(input,locale);
    if(slots && !slots.every(group=>group.some(w=>tokens.includes(fold(w)))))return false;
  }
  const task=briefType(input,locale);
  if((task==="heading" || task==="naming") && repeatsHeading(answer))return false;
  if(!draft || !respectsRequest(input,draft))return true;
  const normalized=fold(answer.trim());
  if(/[:：,，…\-–—]$|^(?:iste\b|here (?:are|is)\b|hier (?:ist|sind)\b|以下是|这里是)/u.test(normalized))return false;
  if(normalized===fold(draft.trim()) || /\b(?:as an ai|as requested|iste size|bir yapay zeka)\b|[<>]|https?:/u.test(normalized))return false;
  const length=wordTotal(answer);
  if(!task && wordTotal(draft)>5 && (length<5 || !/[.!?。！？]["”」]?$/u.test(answer.trim())))return false;
  if(task==="message" && length<Math.min(7,Math.ceil(wordTotal(draft)*.5)))return false;
  if(task==="naming" && (length>8 || (length<2 && wordTotal(draft)>1)))return false;
  if(task==="heading" && (length>20 || length<2))return false;
  // Keep an explicit quoted name, and avoid dropping all topic words from
  // a heading when the local draft already preserves them.
  const quoted=Array.from(input.matchAll(/["“「]([^"”」]{2,50})["”」]/gu),m=>fold(m[1]));
  if(quoted.some(term=>fold(draft).includes(term)&&!normalized.includes(term)))return false;
  if(task==="heading" || (!task && wordTotal(draft)>5)){
    const anchors=(fold(input).match(/[a-z]{4,}|\p{Script=Han}{2}/gu)??[])
      .map(word=>word.slice(0,5)).filter(word=>fold(draft).includes(word));
    if(anchors.length&&!anchors.some(word=>normalized.includes(word)))return false;
  }
  return true;
}

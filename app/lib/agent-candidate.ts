import type { Locale } from "./site";
import { addsInformation } from "./agent-open-talk";
import { respectsRequest,wordTotal } from "./agent-answer-shape";
import { briefType } from "./agent-brief";
import { fold } from "./search-text";

// A generated candidate competes with the first draft. A short affirmative
// or a single invented token should not displace a complete message.
export function preferCandidate(input:string,locale:Locale,answer:string,draft?:string){
  if(!addsInformation(input,answer))return false;
  if(!draft || !respectsRequest(input,draft))return true;
  const task=briefType(input,locale);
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

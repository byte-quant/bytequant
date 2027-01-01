import { referenceNumber } from "./agent-retrieval";
import { sourceList, type Findings } from "./agent-research";
import { fold } from "./search-text";
import type { Locale } from "./site";

// Resolve ordinals only against the displayed source list. Do not turn
// arbitrary titles, previous answers or user data into follow-up queries.
export type Citation={answer:string;href?:string;history?:string};
export function sourceQuestion(input:string,result:Findings|undefined,locale:Locale):Citation|undefined {
  if(!result||input.length>100||result.reading||!sourceList(result).length)return;
  const t=fold(input.trim()).replace(/[.?!。？！]+$/u,"").trim();
  const match=t.match(/^(?:peki |ya |show |explain |zeig |那)?(?:\[(\d{1,2})\]|(\d{1,2})\.?\s*(?:kayna(?:k|gi|kta)|quelle)|(?:kaynak|source|quelle)\s*#?(\d{1,2})|第(\d{1,2}|[一二三四五六七八九])(?:条|个)?来源|(ilk|birinci|ikinci|ucuncu|first|second|third|erste|zweite|dritte) (?:kayna(?:k|gi|kta)|source|quelle))(?:\s*(?:ne diyor|ne yaziyor|nedir|nedir acaba|hangisi|acikla|goster|ozetle|anlat|tarihi|please|details|anzeigen|erklaren|呢|说了什么|是什么))?$/u)
    ??t.match(/^(?:what does (?:the )?|was sagt (?:die )?)(first|second|third|erste|zweite|dritte|\d{1,2})(?: source say| quelle)$/u);
  const key=match?.slice(1).find(Boolean);
  if(!key)return;
  const index=referenceNumber(key);
  const all=sourceList(result);
  const source=all[index-1];
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  if(!source)return {answer:l("Bu yanıttaki kaynak sayısı","Sources in this answer","Quellen in dieser Antwort","本次回答的来源数")+" · "+all.length};
  const title="["+index+"] "+source.title;
  const byline=[source.provider,source.journal,source.year].filter(Boolean).join(" · ");
  const detail=source.fact || (source.provider==="Wikidata"?source.excerpt:undefined);
  const quote=source.provider==="Wikipedia" && source.history && source.excerpt;
  const boundary=l("Yalnızca künye var. Tam metni görmeden çalışmanın sonucunu doğrulayamam.",
    "Only metadata is available. It cannot establish what the study found.",
    "Nur bibliografische Angaben liegen vor. Daraus lässt sich kein Ergebnis ableiten.",
    "目前只有书目信息，不能据此判断研究结果。");
  const answer=[title,byline,detail || (quote?"“"+quote+"”":boundary)].filter(Boolean).join("\n");
  return {answer,href:source.href,history:quote?source.history:undefined};
}

export function copySource(item:Citation){
  return [item.answer,item.href,item.history?"Wikipedia · CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/ · "+item.history:""].filter(Boolean).join("\n");
}

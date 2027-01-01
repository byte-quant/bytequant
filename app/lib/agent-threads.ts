import {fold} from "./search-text";
import {rankSentences} from "./agent-retrieval";
import {privateOrInstruction} from "./agent-guard";
import { compactLocalAIConversationHistory, readLocalAIConversationHistory, type LocalAIConversationTurn as Turn } from "./local-ai";
import type { Locale } from "./site";

// The active thread keeps its original session key. Only completed local
// exchanges can enter the archive. A web brief, a file or a private question
// cannot become a title, a preview or a restored model instruction.
const threadLimit = 12;
const archiveLimit = 480_000;
export function localMessages(turns: readonly Turn[]) {
  return turns.filter(turn => !turn.transient && !turn.lookup && !turn.web && !turn.citation && !turn.passage && !turn.toolOutput && !/[📎🖼]/u.test(turn.goal) && !privateOrInstruction(turn.goal) && !privateOrInstruction(turn.answer));
}

export function readThreads(raw: string | null, locale: Locale): Turn[][] {
  if (!raw || raw.length > archiveLimit) return [];
  try {
    const rows: unknown = JSON.parse(raw);
    if (!Array.isArray(rows)) return [];
    return rows.slice(0,threadLimit).flatMap(row => {
      if (!Array.isArray(row)) return [];
      const messages=localMessages(readLocalAIConversationHistory(JSON.stringify(row),locale));
      return messages.length ? [messages] : [];
    });
  } catch { return []; }
}

export function switchThreads(current: Turn[], archive: Turn[][], open?: number) {
  const next = open === undefined ? [] : archive[open] ?? [];
  const rest = archive.filter((_, index) => index !== open);
  const keep = compactLocalAIConversationHistory(localMessages(current));
  if (keep.length) rest.unshift(keep);
  rest.length = Math.min(rest.length, threadLimit);
  while (rest.length && JSON.stringify(rest).length > archiveLimit) rest.pop();
  return {next, archive:rest};
}

export function threadMatch(messages:Turn[],filter:string) {
  const keys=fold(filter).trim().split(/\s+/u).filter(Boolean).slice(0,8);
  return messages.findLast(turn=>{
    const field=fold(turn.goal+"\n"+turn.answer);
    return keys.every(key=>field.includes(key));
  });
}

// Explicit, read-only recall never joins archives to model context or sends
// a prior chat to a search provider. Use user messages, not assistant claims.
export function pastQuestion(request:string,locale:Locale,archive:Turn[][]) {
  const t=fold(request.trim().replace(/[.!?。！？]+$/u,""));
  const prefix=/^(?:(?:bir )?(?:onceki|son|gecen|eski) (?:sohbette|konusmada)|(?:in |from )?(?:our |the |my )?(?:previous|last|earlier) (?:chat|conversation)|im (?:letzten|vorigen) (?:chat|gesprach)|(?:在)?上次(?:的)?(?:对话|聊天))/u;
  const summary=/^(?:(?:onceki|son) (?:sohbeti|konusmayi) ozetle|summari[sz]e (?:our |the )?(?:last|previous) chat|fasse den letzten chat zusammen|总结上次对话)$/u.test(t);
  const latest=localMessages(archive[0]??[]).filter(x=>x.locale===locale && x.intent!=="workflow");
  if(summary && latest.length){
    const label={tr:"Önceki sohbetten son mesajlar",en:"Highlights from your previous chat",de:"Aus dem vorherigen Chat",zh:"上次对话摘录"}[locale];
    return label+"\n\n"+latest.slice(-4).map((row,i)=>(i+1)+". "+row.goal.slice(0,110)+"\n"+row.answer.split(/\n|(?<=[.!?])\s/u)[0].slice(0,180)).join("\n\n");
  }
  if(!summary && !prefix.test(t))return;
  const wantsReply=/cevap|yanit|repl(?:y|ied)|answer|antwort|回答/u.test(t);
  const q=t.replace(prefix,"")
    .replace(/\b(?:ne|neyi|verdin|cevap|yanit|yanitin|cevabin|neydi|answer|reply|your|antwort|geantwortet|ilk|son|bana|ben|sormustum|sordum|bahsetmistim|demistim|yazmistim|konusmustuk|hakkinda|ile|ilgili|hatirla|what|did|ask|say|you|about|last|first|we|discuss|was|habe|ich|gefragt|uber|gesagt)\b|我|回答了什么|问了什么|说了什么|关于|[?,，]/gu," ").trim();
  const rows=archive.flatMap(chat=>localMessages(chat).filter(x=>x.locale===locale && x.intent!=="workflow").reverse());
  const ranked=rankSentences(rows.map(x=>x.goal),q,locale);
  const hit=summary?undefined:q.length<2?(/\b(?:ilk|first)\b/u.test(t)?localMessages(archive[0]??[]).find(r=>r.locale===locale):rows[0]):rows[ranked.find(r=>r.hits && !r.onlyDigits && !r.missingNumber && r.coverage>=.5)?.i??-1];
  if(!hit)return {tr:"Bu sekmedeki geçmiş sohbetlerde eşleşen bir soru bulamadım.",en:"No matching question in this tab’s recent chats.",de:"Keine passende Frage in den Chats dieses Tabs.",zh:"本标签页的最近对话中没有找到匹配的问题。"}[locale];
  if(wantsReply)return {tr:"Önceki yanıttan",en:"Earlier answer",de:"Frühere Antwort",zh:"之前的回答"}[locale]+"\n\n"+hit.answer;
  return {tr:"Önceki sohbetteki mesajın",en:"Your earlier message",de:"Deine frühere Nachricht",zh:"你之前的消息"}[locale]+"\n\n"+hit.goal;
}

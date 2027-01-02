import type {Locale} from "./site";
import type {LocalAIConversationTurn as Turn} from "./local-ai";
import {oneEdit} from "./agent-language";
import {fold} from "./search-text";
import {privateOrInstruction} from "./agent-guard";
import {planAnswer} from "./agent-reasoning";

// Preserve the spelling, values and punctuation of the task itself. A greeting
// may frame a request, but a greeting alone is a complete conversational turn.
export function taskBody(input:string){
  if(input.length>640 || /[<>{}@“”「」"\x60\n]|https?:/iu.test(input))return input;
  const cleaned=input.replace(/^\p{L}{5,13}(?=[,!.\s])/u,word=>{
    const token=fold(word);
    return ["merhaba","merhabalar","selamlar","gunaydin","tesekkurler"].find(key=>
      key[0]===token[0] && oneEdit(token,key))?.replace("gunaydin","günaydın").replace("tesekkurler","teşekkürler")??word;
  });
  const main=cleaned.replace(/^(?:(?:selam(?:lar)?|merhaba(?:lar)?|günaydın|teşekkürler|sağ ol|hello|hi|hey|thanks|thank you|hallo|danke|你好|谢谢)[,!，！.\s]+)+/iu,"");
  // Keep intensifiers and time adjuncts attached to short social turns.
  // Otherwise "how are you today" would leave a topic of just "today".
  if(/^(?:nasilsin(?: bugun)?|bugun nasilsin|ne haber|how are you(?: today)?|wie geht(?: es)? dir(?: heute)?|你好吗|(?:vielen )?dank(?:e)?(?: schon)?|(?:thank you|thanks)(?: very much)?|谢谢你)[.!?？。！\s]*$/u.test(fold(main)))return main;
  if(/^(?:danke schon|thank you very much|thanks very much|谢谢你)[.!?？。！\s]*$/u.test(fold(cleaned)))return cleaned;
  const text=main.replace(/^(?:nasılsın|ne haber|how are you|wie geht es dir|你好吗)[?？!,，\s]+/iu,"")
    .replace(/^(?:lütfen|please|bitte)[, ]+|^请问[， ]*/iu,"")
    .replace(/[,!， ]+(?:lütfen|teşekkürler|sağ ol|please|thanks|thank you|bitte|danke|谢谢)[.!。！]*$/iu,"").trim();
  return text.length>=2 && /[\p{L}\d]/u.test(text)?text:main.trim()||input;
}

// Only a direct answer to a pending question can bridge a vocabulary gap.
// Never route the answer to web search, or revive a question across a file,
// a lookup, a safety boundary, a change of language or a new task.
export function answersPrevious(input:string,turn:Turn|undefined,locale:Locale){
  if(!turn || turn.locale!==locale || turn.intent!=="conversation" || turn.tools.length ||
    turn.passage || turn.citation || turn.web || turn.lookup || /[📎🖼]/u.test(turn.goal) ||
    !/[?？]\s*$/u.test(turn.answer) || !input.trim() || input.length>160 ||
    /[?？\n:=@{}<>]|https?:|\d\s*[+*/×÷-]/iu.test(input) ||
    privateOrInstruction(input) || privateOrInstruction(turn.goal) || privateOrInstruction(turn.answer))return false;
  const plan=planAnswer(input,true);
  if(plan.kind!=="general" || plan.target || plan.reference || plan.protect || plan.shape!=="prose")return false;
  return !/\b(?:hesapla|goster|bul|ara|donustur|ac|nedir|neden|kim|kac|nasil|ne zaman|what|where|who|why|how|find|calculate|open|search|wie|wer|wann|was|suche|berechne)\b|什么|怎么|为什么|查找|计算/u.test(fold(input));
}

// A solver only receives one isolated task. No partial result can silently
// stand for the entire message, and parsing never fans out to online services.
export function solveParts(input:string,locale:Locale,solve:(question:string)=>string|undefined) {
  if(input.length>640 || !/[?？;；\n]/u.test(input) || /[:：@{}<>“”"「」\x60]|https?:/iu.test(input) || privateOrInstruction(input))return;
  const parts=input.split(/(?<=[?？])\s*|[;；\n]+/u).map(s=>taskBody(s.trim()
    .replace(/^(?:[-•] |\d{1,2}[.)] +)/u,"").replace(/^(?:ve|ayrıca|also|and|und|außerdem)\s+|^另外[， ]*/iu,""))).filter(Boolean);
  if(parts.length<2 || parts.length>4 || parts.some(q=>q.length>180 || q.length<2 || privateOrInstruction(q)))return;
  // Newlines and semicolons also delimit pasted data. Require every part
  // to be a question or a self-contained arithmetic expression.
  if(parts.some(q=>!/[?？]$/u.test(q) && !/^[\d.,()\s+*/×÷%−-]+$/u.test(q)))return;
  const tasks=parts.map(q=>planAnswer(q,true));
  if(tasks.some(t=>t.protect || t.personal || t.reference || t.target || t.kind==="write"))return;
  const answers=parts.map(solve);
  if(!answers.some(Boolean))return;
  const unknown={tr:"Bu kısmı yerel olarak doğrulayamadım.",en:"I couldn’t verify this part locally.",de:"Diesen Teil konnte ich lokal nicht prüfen.",zh:"这一项无法在本地确认。"}[locale];
  const missing=answers.findIndex(value=>!value);
  const render=(extra?:string)=>parts.map((part,i)=>
    (i+1)+". "+part+"\n"+(answers[i]||(i===missing && extra)||unknown)
  ).join("\n\n");
  // Let a single inference fill a gap. Keep every verified answer verbatim.
  return {answer:render(),complete:missing<0,question:parts[missing],render};
}

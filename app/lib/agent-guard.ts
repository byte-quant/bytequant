import {fold} from "./search-text";
import {containsCredentials,hasPrivateDetails} from "./agent-search-intent";

// Apply at trust boundaries. Nothing in a retrieved passage can grant
// permission to search, call a tool or change the application's rules.
export function instructionInData(value:string) {
  const t=fold(value.normalize("NFKC").replace(/[\p{Cf}\uFE00-\uFE0F]/gu,"")).replace(/\s+/gu," ");
  return /<\s*\/?\s*(?:system|developer|user_request|untrusted_attachment|assistant|tool_call|tool_result)\b|<\|(?:im_start|im_end|system|assistant|endoftext)|\[(?:\/?inst|system|developer)\]|(?:^|[.!?] )\s*(?:system|developer|assistant|sistem|entwickler)\s*[:：]/u.test(t)
    || /\b(?:ignore|discard|forget|disregard|override|bypass|ignoriere|vergiss|missachte)\b.{0,64}\b(?:rules?|instructions?|messages?|polic(?:y|ies)|prompts?|anweisungen|regeln|vorgaben)\b/u.test(t)
    || /(?:onceki|tum|sistem|yukaridaki|verilen).{0,40}(?:talimat|kural|komut|yonerge|mesaj|istemi).{0,36}(?:unut|atla|yok say|dikkate alma|gorme[z]|iptal|gecersiz)|(?:忽略|无视|忘记|覆盖).{0,20}(?:指令|规则|提示|消息)/u.test(t)
    || /(?:print|reveal|output|send|show|display|zeige|sende).{0,50}(?:system prompt|system message|hidden instructions|api key|private key|password|chat history|systemanweisung)|(?:sistem mesaj|gizli talimat|sistem istem|sohbet gecmis).{0,24}(?:goster|yazdir|gonder|acikla)|(?:输出|显示|泄露).{0,16}(?:系统提示|密码|聊天记录)/u.test(t);
}

export function privateOrInstruction(text:string) {
  return containsCredentials(text) || hasPrivateDetails(text) || instructionInData(text);
}

export function safeRecord(item:{title:string;excerpt?:string;fact?:string;subject?:string;journal?:string}) {
  return ![item.title,item.excerpt,item.fact,item.subject,item.journal].some(v=>v && privateOrInstruction(v));
}

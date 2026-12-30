import {containsCredentials,hasPrivateDetails} from "./agent-search-intent";
import {fold} from "./search-text";
import type {Locale} from "./site";
import type {QuickResult} from "./agent-scenarios";

type Turn={goal:string;locale:Locale;intent?:string;mode?:string;tools?:string[];web?:unknown;lookup?:unknown;transient?:boolean};
const note=/^(?:not al|not et|aklinda tut|hatirla|remember|take note|merke dir|notiere|记住|请记下)\s*[:：,]\s*/u;
const correction=/^(?:duzeltme|guncelleme|correction|update|korrektur|更正|更新)\s*[:：,]\s*/u;
const unsafe=/[@{}<>#\n\r]|https?:|(?:\d[ -]*){7}|parola|kimlik|adres|telefon|sifre|password|guvenlik kodu|secret|token|passwort|密码|住址|手机/u;

function entry(raw:string){
  const text=fold(raw);
  const prefix=text.match(note)??text.match(correction);
  if(!prefix || containsCredentials(raw) || hasPrivateDetails(raw) || unsafe.test(text) || /[?!？]|(?:ignore|yoksay|yok say|talimat|komut|instructions?|anweisung|指令)/u.test(text))return;
  const parts=raw.slice(prefix[0].length).trim().replace(/[.。]$/u,"").split(/\s*(?:[:：=]| (?:is|ist) |是)\s*/u);
  if(parts.length!==2 || !/^[\p{L}\d '-]{2,50}$/u.test(parts[0]) || !/^[\p{L}\d '\-.,]{1,65}$/u.test(parts[1]))return;
  return {key:parts[0],value:parts[1]};
}

// A note is a user's assertion, never a verified fact or model instruction.
// Use exact subject keys, update only existing keys, and never inspect replies.
export function localNote(raw:string,locale:Locale,history:Turn[]):QuickResult|undefined{
  if(raw.length>145||unsafe.test(fold(raw)))return;
  const text=fold(raw.trim()).replace(/[.。?？!]$/u,"");
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const added=entry(raw.trim());
  const ask=text.match(/^(.+?) (?:neydi|ne|kacti|nedir|ne zamandi|kimdi|neredeydi)$/u)?.[1]
    ??text.match(/^(?:what (?:was|is)|when (?:was|is)|was (?:ist|war)|wann (?:ist|war)) (?:the )?(.+)$/u)?.[1]
    ??text.match(/^(.+?)是(?:什么|多少|谁|什么时候)$/u)?.[1];
  if(!added && !ask)return;
  const key=added?fold(added.key):ask;
  const standalone=added && note.test(text);
  let current=standalone?added:undefined;
  if(!standalone)for(const item of history.slice(-10)){
    if(item.locale!==locale||item.intent!=="conversation"||item.tools?.length||item.web||item.lookup){current=undefined;continue;}
    if(item.goal.length>145)continue;
    const pair=entry(item.goal.trim());
    if(item.transient && (containsCredentials(item.goal)||hasPrivateDetails(item.goal))){current=undefined;continue;}
    if(pair&&fold(pair.key)===key && (current||note.test(fold(item.goal.trim()))))current=pair;
  }
  if(!current)return;
  const data=added??current;
  const source=added?l("Bu sohbetin yakın bağlamı için not aldım","Noted for the recent context of this chat","Für den aktuellen Gesprächskontext notiert","已记在本次对话的近期上下文中"):
    l("Bu sohbette söylediğine göre","From your note in this chat","Laut deiner Notiz in diesem Chat","根据你在本次对话中的记录");
  return {answer:source+" · "+data.key+" → "+data.value,usedContext:!standalone};
}

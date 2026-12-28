import { runAgentStep } from "./agent-automation";
import { fold, sentenceCount } from "./search-text";
import { characterCount, convertCase, words } from "./text-words";
import type { Locale } from "./site";
import type { Tool } from "./tools";
import type { AgentPlanStep } from "./agent-core";

type Command = [RegExp,string,AgentPlanStep["operation"]?];
const commands:Command[]=[
  [/^(?:kelime(?:leri)? say|karakter(?:leri)? say|kelime sayisi|count (?:words|characters)|word count|worter zahlen|zeichen zahlen|wortzahl|统计字数|字数统计|统计词数)$/u,"kelime-sayaci"],
  [/^(?:buyuk harf(?:e cevir| yap)?|uppercase|upper case|grossbuchstaben|转大写|大写)$/u,"buyuk-kucuk-harf-donusturucu"],
  [/^(?:kucuk harf(?:e cevir| yap)?|lowercase|lower case|kleinbuchstaben|转小写|小写)$/u,"buyuk-kucuk-harf-donusturucu"],
  [/^(?:metni temizle|metin temizle|clean text|trim spaces|text bereinigen|清理文本)$/u,"metin-temizleyici"],
  [/^(?:url kodla|url encode|encode url|url kodieren|url编码)$/u,"url-kodlayici","encode"],
  [/^(?:url coz|url decode|decode url|url dekodieren|url解码)$/u,"url-kodlayici","decode"],
  [/^(?:base64 kodla|base64 encode|encode base64|base64 kodieren|base64编码)$/u,"base64-kodlayici","encode"],
  [/^(?:base64 coz|base64 decode|decode base64|base64 dekodieren|base64解码)$/u,"base64-kodlayici","decode"],
  [/^(?:json bicimlendir|json duzenle|format json|pretty print json|json formatieren|格式化json)$/u,"json-bicimlendirici","format"],
  [/^(?:json kucult|json olarak kucult|json sikistir|minify json|json minimieren|压缩json)$/u,"json-bicimlendirici","minify"],
  [/^(?:csv(?: yi)? json(?: a)?(?: cevir| donustur)?|csv (?:to|in|zu) json(?: konvertieren)?|csv转json)$/u,"json-csv-donusturucu","csv-to-json"],
  [/^(?:json(?: i)? csv(?: ye)?(?: cevir| donustur)?|json (?:to|in|zu) csv(?: konvertieren)?|json转csv)$/u,"json-csv-donusturucu","json-to-csv"],
  [/^(?:satirlari tekillestir|tekrar eden satirlari sil|deduplicate lines|remove duplicate lines|doppelte zeilen entfernen|去除重复行|行去重)$/u,"satir-siralayici-tekillestirici","deduplicate"],
  [/^(?:e posta(?:lari)? ayikla|extract emails|e mails extrahieren|提取邮箱)$/u,"e-posta-listesi-temizleyici","extract"],
  [/^(?:kisisel verileri maskele|mask personal data|daten maskieren|隐藏个人信息)$/u,"kvkk-veri-maskeleyici","mask"],
];
const key=(s:string)=>fold(s).replace(/[^\p{L}\p{N}]+/gu," ").trim();

type Lookup=Map<string,Tool|null>;
const lookups=new WeakMap<readonly Tool[],Map<Locale,{titles:Lookup;aliases:Lookup}>>();
function toolNames(catalog:readonly Tool[],locale:Locale){
  let localized=lookups.get(catalog);
  if(!localized){localized=new Map();lookups.set(catalog,localized);}
  const saved=localized.get(locale);
  if(saved)return saved;
  const titles:Lookup=new Map(),aliases:Lookup=new Map();
  // Ambiguous abbreviations never choose a tool on the user's behalf.
  function add(table:Lookup,name:string,t:Tool){
    table.set(name,table.has(name)&&table.get(name)!==t?null:t);
  }
  for(const t of catalog){
    const name=key(t.title[locale]);
    add(titles,name,t);
    add(aliases,key(t.slug),t);
    add(aliases,name.replace(/ (?:ve|and|und) .*/u,""),t);
  }
  const index={titles,aliases};
  localized.set(locale,index);
  return index;
}

export function requestedTool(input:string,locale:Locale,catalog:readonly Tool[]){
  if(input.length>125||/[\n?？]/u.test(input))return;
  const q=key(input).replace(/^(?:lutfen |please |bitte |请)/u,"");
  const full=q.replace(/^(?:(?:open|launch|show|offne|starte) (?:the |das |den |die )?|打开|启动)/u,"")
    .replace(/(?: (?:ac|acar misin|goster|baslat|offnen|starten))$/u,"").trim();
  const name=full.replace(/(?: (?:araci(?:ni)?|tool|werkzeug)|工具)$/u,"");
  if(/^(?:gorsel studyo(?:yu|su|sunu)?|studyo(?:yu)?|tasarimimi|design studio|my design|bildstudio|视觉工作室|我的设计)$/u.test(name))return "studio";
  if(full===q||!name)return;
  const {titles,aliases}=toolNames(catalog,locale);
  if(titles.has(full))return titles.get(full)??undefined;
  if(/[:：]/u.test(input))return;
  const forms=new Set([name,name.replace(/ (?:yi|yu|i|u|ni|nu)$/u,""),name.replace(/(?:s?[iu]n[iu]|y[iu]|n[iu])$/u,"")]);
  for(const form of forms){
    if(titles.has(form))return titles.get(form)??undefined;
    if(aliases.has(form))return aliases.get(form)??undefined;
  }
}

export function inlineTool(input:string,locale:Locale,previous?:string){
  // Preserve all data after the first delimiter, including further colons or newlines.
  const match=input.match(/^([^:：\n]{1,72})[:：\n]([\s\S]*)$/u);
  const q=key(match?.[1]??input);
  if(/[?？]/u.test(match?.[1]??input))return;
  const command=q.replace(/^(?:bu sonuc(?:u|taki) |bunu |sonucu |simdi |now |jetzt |把结果|将结果)/u,"")
    .replace(/ (?:in this|this|it|the result|das ergebnis)$/u,"");
  if(!match&&(!previous||command===q))return;
  const task=commands.find(([pattern])=>pattern.test(command));
  if(!task)return;
  const [,toolSlug,operation]=task;
  const data=match?match[2].trim():previous!;
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  if(!data)return {toolSlug,answer:l("İki noktadan sonra metni ekle.","Add text after the colon.","Füge nach dem Doppelpunkt Text ein.","请在冒号后输入文本。")};
  try {
    let output:string;
    if(toolSlug==="kelime-sayaci"){
      const w=words(data,locale).length,c=characterCount(data,locale),s=sentenceCount(data);
      output=l(w+" kelime · "+c+" karakter · "+s+" cümle",w+(w===1?" word":" words")+" · "+c+(c===1?" character":" characters")+" · "+s+(s===1?" sentence":" sentences"),
        w+(w===1?" Wort":" Wörter")+" · "+c+" Zeichen · "+s+(s===1?" Satz":" Sätze"),w+" 个词 · "+c+" 个字符 · "+s+" 句");
    }else if(toolSlug==="buyuk-kucuk-harf-donusturucu"){
      output=convertCase(data,/^(?:buyuk|upper|gross|转?大写)/u.test(command)?"upper":"lower",locale);
    }else output=runAgentStep({toolSlug,operation},data,locale).output;
    if(output.length>32000)return {toolSlug,answer:l("Sonuç sohbet için çok uzun. Tam veriyi araçta işle.","Result too long for chat. Run the tool with the full input.","Ergebnis zu lang. Nutze das Werkzeug mit der vollständigen Eingabe.","结果过长，请使用工具处理完整输入。")};
    if(!output)return {toolSlug,answer:l("Eşleşme yok. Girdiyi kontrol et.","No match. Check the input.","Kein Treffer. Prüfe die Eingabe.","未找到匹配项，请检查输入。")};
    return {toolSlug,output,usedContext:!match,answer:l("Cihazda işlendi.","Processed locally.","Lokal verarbeitet.","已在本机处理。")};
  } catch {
    const format=toolSlug==="url-kodlayici"?"URL":toolSlug==="base64-kodlayici"?"Base64":toolSlug==="json-bicimlendirici"?"JSON":"CSV / JSON";
    return {toolSlug,answer:l(format+" girdisini okuyamadım. Biçimi kontrol et.","Check the "+format+" input format.","Prüfe das Eingabeformat für "+format+".","请检查 "+format+" 输入格式。")};
  }
}

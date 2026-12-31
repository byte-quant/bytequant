import type { LocalAIConversationTurn as Turn } from "./local-ai";
import type { Locale } from "./site";
import { fold } from "./search-text";

// Intent and output constraints apply to arbitrary subjects. They never grant
// permission to perform an action, send context to the web or load a model.
const references=/(?:^|\s)(?:bunu|ona|peki neden|neden\??$|why\??$|warum\??$|bu (?:cumle|yanit|metin|paragraf|tablo|plan|taslak)\w*|onceki|bunlari|bunlarin|birincisi\w*|ikincisi\w*|ikisinin|ikisini|digerini|simdi de|(?:kisalt|ozetle|sadelestir|tabloya cevir)|daha (?:kisa|detayli|uzun|sade|resmi|samimi)|ayni|bunun|peki|devam|ornekle|detaylandir|kisalt|genislet|that|it|this (?:sentence|answer|paragraph|text|table|plan|draft)|these|those|both|more detail|another|the (?:first|second|last|previous)|(?:dem|den|die|das) (?:erste|zweite)\w*|summari[sz]e (?:it|that|this)|make (?:it|this)|its|dazu|davon|diese\w* (?:satz|antwort|text|tabelle|plan|entwurf)|beide|damit|nochmal|vorige\w*|kurzer|ausfuhrlicher)(?:\s|$|[?!,])|第[一二]个|刚才|这句|这段|这个|这些|两者|上面|前面|继续|简短些|再写/u;
const explain=/\b(?:nasil|neden|niye|acikla\w*|anlat\w*|ornek\w*|mantigi|gerekce\w*|adim adim|why|how|explain|examples?|walk me through|warum|wie|erklar\w*|beispiel\w*)\b|如何|为什么|解释|举例/u;
const analyze=/\b(?:analiz|karsilastir\w*|degerlendir\w*|fark\w*|avantaj\w*|dezavantaj\w*|kiyasla\w*|risk\w*|oner\w*|planla\w*|analy[sz]\w*|compare|contrast|differences?|advise|recommend\w*|evaluate|tradeoffs?|pros and cons|vergleich\w*|bewerte\w*|unterschied\w*|empfiehl\w*)\b|分析|比较|评价|建议|区别/u;
const create=/\b(?:taslak|cevir\w*|yaz|yazar misin|yazabilir|uret\w*|olustur\w*|duzenle\w*|ozetle\w*|listele|sirala|hazirla\w*|metin|mesaj|hikaye|rewrite|summar\w*|create|write|compose|translate|draft|brainstorm|schreib\w*|ubersetz\w*|verfass\w*|erstelle\w*)\b|撰写|写一|改写|翻译|总结|起草/u;
const localOnly=/\b(?:benim|bizim|sence|miyim|muyum|arkadasim\w*|gozum\w*|\w+(?:meliyim|maliyim|iyorum|abilirim|ebilirim)|should i|ich|soll ich|tercihim|sevdigim|benimle|biz|sen|senin|yukarida|dosya\w*|projeme|projem\w*|kendi|lutfen duzelt|adres\w*|my|mine|we|our|your|you|mein\w*|mir|unsere\w*|euch|dein\w*)\b|我的|你|我们|之前/u;
const sensitive=/\b(?:intihar|kendime zarar|suicide|self harm|selbstmord|ilac|tedavi|tani|teshis|doz|yatirim tavsiyesi|diagnos\w*|medication|overdose|dosage|medizin\w*|notfall)\b|自杀|自残|药物|诊断/u;
const detail=/\b(?:derinlemesine|ayrintili|detayli|kapsamli|detailed|thorough|in depth|ausfuhrlich\w*)\b|详细|深入/u;
const brief=/\b(?:kisa|kisaca|ozet|tek cumle|basitce|brief\w*|short\w*|concisely|kurz|knapp)\b|简短|简要/u;

function requestedCount(value:string) {
  const wordCounts:Record<string,number>={bir:1,tek:1,iki:2,uc:3,dort:4,bes:5,alti:6,one:1,two:2,three:3,four:4,five:5,six:6,ein:1,zwei:2,drei:3,vier:4,funf:5,sechs:6,一:1,两:2,二:2,三:3,四:4,五:5,六:6};
  const matches=fold(value).matchAll(/(?:^|\s)(\d{1,2}|[a-z]{2,5})\s*(?:madde|adim|cumle|ornek|farkli|bullet|point|step|sentence|example|beispiel|punkt|satz|schritt)|(\d{1,2}|[一两二三四五六])\s*(?:条|个|句)/gu);
  for(const match of matches) {
    const key=match[1]??match[2];
    const n=wordCounts[key] || Number(key);
    if(n>0) return n;
  }
}

// Only a single, explicit target is allowed to override the interface locale.
// In particular, numeric conversions ("km'yi metreye çevir") are not translations.
function translationLanguage(text:string) {
  const head=text.split(/[:：\n]/u,1)[0];
  if(!/\b(?:cevir\w*|tercume|translat\w*|ubersetz\w*)\b|翻译|译成/u.test(head)) return;
  const languages=[
    ["Turkish",/\b(?:turkce\w*|turkish|turkisch\w*)\b|土耳其语/u],
    ["English",/\b(?:ingilizce\w*|english|englisch\w*)\b|英语|英文/u],
    ["German",/\b(?:almanca\w*|german|deutsch\w*)\b|德语|德文/u],
    ["Simplified Chinese",/\b(?:cince\w*|chinese|chinesisch\w*)\b|中文|汉语/u]
  ] as const;
  const targets=languages.filter(([,pattern])=>pattern.test(head));
  return targets.length===1?targets[0][0]:undefined;
}

// Interpret the operation in a metaphor separately from its subject. A
// plain question about light, time or a real measurement is not a story.
export function figurativeOperation(input:string) {
  const t=fold(input);
  if (/\d|\b(?:nedir|kim yazdi|what is|was ist|author)\b|是什么|谁写的/u.test(t)) return;
  const abstract=/\b(?:sessizli\w*|mutlulug\w*|hayal\w*|zamani|anilar\w*|silence|happiness|memories|dreams?|stille|freude|traume|erinnerungen)\b|寂静|沉默|快乐|回忆|梦想/u.test(t);
  const light=/\b(?:isik\w*|isig\w*|moonlight|sunlight|light|licht|mondlicht|sonnenlicht)\b|月光|阳光|光线/u.test(t);
  if (!abstract && !light) return;
  const contain=/\b(?:sise\w*|kavanoz\w*|jar|bottl\w*|glas|flasche\w*)\b|装瓶|瓶子|罐子/u.test(t);
  if (light && contain && /koysa|saklasa|haps(e|ol)|doldursa|\b(?:if|could|would|wenn|konnte)\b|假如|如果/u.test(t)) return "capture-light";
  if (!abstract) return;
  if (/\b(?:dilim\w*|bolsem|bolsek|slice\w*|split|divide|scheiben|teilen)\b|切片|分成/u.test(t)) return "divide";
  if (contain) return "preserve";
}

// A genre or title alone is not a creative-writing request. Questions
// about the author, definition or publication should remain searchable.
export function invitesImagination(input:string){
  const text=fold(input);
  if(/\b(?:kim yazdi|yazari|nedir|kimdir|kime ait|ne zaman|hangi yil|who wrote|who is|what is|when was|author of|wer schrieb|wann wurde|was ist)\b|谁写的|作者是谁|是什么/u.test(text)) return false;
  if (figurativeOperation(text)) return true;
  if(/\b(?:sessizli\w*|mutlulug\w*|hayal\w*|silence|happiness|stille|freude)\b|寂静|快乐/u.test(text) &&
     /\b(?:tart\w*|cebine|weigh|wiegen)\b|称重/u.test(text)) return true;
  if(!/\d/u.test(text) && /\b\w{3,}(?:sak|sek) (?:da |de )?(?:ne |nasil |kim |nerede |hangi |\w+ ne )/u.test(text)) return true;
  if(/\b(?:\w+(?:saydi|seydi)\w*|olsam|hayal (?:et|edelim)|varsayalim|farz et|diyelim ki|what if|imagine|suppose|if .{1,56} (?:were|could)|was ware wenn|stell dir vor)\b|假如|如果|想象/u.test(text)) return true;
  return /\b(?:masal\w*|hikaye\w*|oyku\w*|macera\w*|adventure\w*|abenteuer\w*|gozunden|diyalog\w*|siir\w*|story|tale|poem|dialogue|geschichte|marchen|gedicht|dialog)\b|童话|故事|诗|对话/u.test(text) &&
    /\b(?:yaz\w*|anlat\w*|donustur\w*|cevir\w*|uydur\w*|kur|olustur\w*|write|make|create|tell|turn|compose|schreib\w*|erzahl\w*|verfass\w*|mach\w*)\b|写|讲|编|改成|让/u.test(text);
}

// A pronoun may refer to a subject introduced in this request. In that
// case select older messages by shared subject, never by recency alone.
export function hasInlineSubject(input:string){
  const text=fold(input.trim());
  if(/\b(?:onceki|az once|son yanit\w*|previous|earlier|last answer|vorher\w*|letzte\w* antwort)\b|之前|刚才|上一条/u.test(text)) return false;
  if(/[:：]\s*\S/u.test(text) && /\b(?:bunu|sunu|this|das)\b|这个|这段/u.test(text)) return true;
  if(/\bdas\s+(?!bitte\b|noch\w*\b|kurzer\b|erste\w*\b|zweite\w*\b|nochmal\b|einfacher\b)\p{Lu}\p{L}{2,}/u.test(input)) return true;
  const mark=/\b(?:onu|ona|it|its|that)\b/u.exec(text);
  if(!mark || mark.index===0) return false;
  const prefix=text.slice(0,mark.index);
  if(/\b(?:bunu|yanitini|cevabini|make|rewrite|summari[sz]e|translate|shorten|expand|edit|revise)\b/u.test(prefix)) return false;
  const subject=(prefix.match(/[\p{L}]{3,}/gu)??[]).filter(word=>
    !/^(?:bir|daha|lutfen|bana|benim|icin|kez|simdi|sadece|kisa|biraz|basit|sekilde|please|could|would|can|you|how|why|does|what|will|the|tell|explain|describe|write|and|for|about|again|just|briefly|think|know|say|was|should|want)$/u.test(word));
  return subject.length>=2 || (subject.length===1 && /[,;]|\b(?:and|ve|if|when|which|that|who|ile)\b/u.test(prefix));
}

export function planAnswer(input:string,hasHistory=false) {
  const text=fold(input.trim()).replace(/[-–]/gu," ");
  const reference=hasHistory && references.test(text) && !hasInlineSubject(input);
  const target=translationLanguage(text);
  const creative=invitesImagination(text);
  const kind=target || creative || (create.test(text) && !/\b(?:kim yazdi|yazari kim|who wrote|wer schrieb)\b|谁写的/u.test(text))?"write":analyze.test(text)?"analyze":explain.test(text)?"explain":"general";
  const shape=/\b(?:tablo\w*|table|tabelle)\b|表格/u.test(text)?"table":/adim adim|step by step|schritt fur schritt|分步/u.test(text)?"steps":
    /\b(?:madde\w*|liste\w*|bullet\w*|list|points?|punkt\w*)\b|列出|要点/u.test(text)?"list":"prose";
  const count=requestedCount(text);
  const guide={
    write:"Produce the requested deliverable directly. Preserve the user's meaning, names and constraints.",
    analyze:"Identify the decision criteria, weigh relevant trade-offs, state assumptions and give a reasoned conclusion.",
    explain:"Give the answer first, explain the mechanism and illustrate it with a concrete example if useful.",
    general:"Respond naturally to the latest request. Address each part. Ask one specific question if a missing detail matters."
  }[kind];
  const instructions=[
    guide,
    creative?"Honor the imagined premise, choose concrete details and keep the characters and world consistent. Treat fiction as fiction.":"",
    /\b(?:neden|why|warum)\b|为什么/u.test(text)?"Check the premise before giving a cause. Correct a false assumption without inventing evidence.":"",
    reference?"Resolve references against the prior exchange and apply the latest correction.":"",
    shape==="table"?"Use a compact Markdown table with headers.":shape==="steps"?"Use numbered steps.":shape==="list"?"Use a short list.":"",
    count && +count>0?"Respect the requested count of "+count+".":"",
    brief.test(text)?"Be concise.":detail.test(text)?"Include relevant details, examples and limitations.":""
  ].filter(Boolean).join(" ");
  const personal=localOnly.test(text) || sensitive.test(text) || /[@{}<>\n\r]|https?:|(?:\d[ -]*){7}/u.test(text);
  return {kind,shape,target,reference,count,instructions,personal,protect:sensitive.test(text),
    local:personal || reference || kind==="write" || /^(?:peki|what about|how about|und was|那)\s/u.test(text),
    open:kind!=="general" || reference || shape!=="prose" || detail.test(text)};
}

// Keep a chain of short edits attached to its original request. An unrelated
// tool or file is never pulled into a new conversation.
export function revisionChain(turns:Turn[], locale:Locale, goal:string){
  if(!planAnswer(goal,turns.length>0).reference) return [];
  const chain:Turn[]=[];
  for (const t of turns.slice(-12).reverse()){
    if(t.locale!==locale || t.intent==="workflow" || /[📎🖼]/u.test(t.goal) || t.lookup || !t.answer.trim()) break;
    chain.unshift(t);
    if(!t.usedContext && !planAnswer(t.goal,true).reference) break;
  }
  return chain.length>3 ? [chain[0],...chain.slice(-2)] : chain;
}

function tokens(value:string){
  const words=fold(value).match(/[\p{Script=Latin}\d]{3,}|\p{Script=Han}+/gu)??[];
  const keys=new Set<string>();
  for(const w of words){
    if(/^(?:bir|olan|veya|icin|ama|gibi|ile|daha|the|and|for|from|with|that|this|are|was|der|und|die|ein|das|ist|mit|eine)$/u.test(w)) continue;
    if(/^\p{Script=Han}/u.test(w)){
      for(let i=1;i<w.length;i++) keys.add(w.slice(i-1,i+1));
    }else keys.add(w);
  }
  return keys;
}

// Reading comprehension over an explicitly supplied passage. Rank sentences
// by coverage and rarity of terms in the question. A citation stays tied to
// the input sentence, even if the sentence looks like a tool instruction.
export function passageEvidence(input:string,locale:Locale){
  if(input.length>20000)return;
  const request=input.match(/^(?:(?:bu )?metne göre|(?:based on|according to) (?:the|this) (?:text|passage)|laut (?:diesem |dem )?text|根据(?:下文|这段文字|原文))[,， ]*\s*([^:：?\n？]{3,130})[?？:：\n]+\s*([\s\S]*)$/iu);
  if(!request)return;
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const noEvidence=l("Bu metinde soruyu yanıtlayacak kadar açık bir eşleşme bulamadım. Metindeki bir ad veya terimle yeniden sorabilirsin.",
    "I couldn't identify clear evidence in the passage. Try a name or term used in the text.",
    "Im Text gibt es keinen klaren Treffer. Versuche es mit einem Begriff aus dem Text.",
    "在原文中没有找到明确依据。可以换用文中的名称或术语提问。");
  const lines=request[2].split(/(?<=[.!?])\s+|(?<=[。！？])|\n+/u).map(line=>line.trim()).filter(Boolean);
  if(!lines.length||lines.length>160||lines.some(line=>line.length>700))return noEvidence;
  const terms=(s:string)=>{
    const result=new Set(tokens(s));
    // Exact dates, codes and quantities often distinguish otherwise similar events.
    for(const n of s.match(/\d+/gu)??[])result.add(n);
    return [...result].filter(word=>!/^(?:nedir|hangi|neden|nerede|nereden|zaman|kac|kim|neydi|saat|yapilacak|nasil|olacak|where|when|does|which|what|was|why|who|will|wann|findet|woher|wer|什么|哪里|何时|怎么)$/u.test(word));
  };
  const keys=terms(request[1]);
  if(!keys.length)return noEvidence;
  const matches=lines.map(line=>{
    const set=terms(line);
    return keys.filter(k=>set.some(w=>k===w || (locale==="tr" && k.length>=5 && w.length>=5 &&
      (k.startsWith(w)||w.startsWith(k)))));
  });
  const weights=new Map(keys.map(key=>[key,Math.log(1+lines.length/(1+matches.filter(m=>m.includes(key)).length))]));
  const ranked=matches.map((hits,i)=>({i,hits,score:hits.reduce((n,k)=>n+weights.get(k)!,0)}))
    .filter(({hits})=>hits.length && hits.length>=keys.length*(locale==="zh" ? .2 : .4) &&
      keys.every(k=>!/^\d+$/u.test(k)||hits.includes(k)))
    .sort((a,b)=>b.score-a.score);
  if(!ranked.length)return noEvidence;
  const best=ranked.filter(row=>row.score===ranked[0].score);
  if(best.length>3)return noEvidence;
  const title=l("Paylaştığın metindeki ilgili bölüm","Relevant passage in your text","Passende Textstelle","原文相关句子");
  return title+"\n"+best.map(({i})=>"["+String(i+1)+"] "+lines[i]).join("\n");
}


// Extract a small, diverse set of sentences from user-supplied prose only.
export function passageHighlights(text:string,locale:Locale) {
  if(text.length<80 || text.length>20000) return;
  const match=text.match(/^([^\n:：]{2,110})[:：\n]\s*([\s\S]+)$/u);
  if(!match || !/özetle|ana fikir|önemli noktalar|summari[sz]e|key points|fass.+zusammen|zusammenfassen|总结|提取要点/iu.test(match[1]) ||
    /(?:çevir|translate|übersetz|翻译|json|csv|\x60\x60\x60)/iu.test(text)) return;
  const sentences=match[2].trim().split(/(?<=[.!?])\s+|(?<=[。！？])|\n+/u).map(x=>x.trim()).filter(Boolean);
  if(sentences.length<3 || sentences.length>180 || sentences.some(x=>x.length>550)) return;
  const n=requestedCount(match[1])??3;
  if(n>6) return;
  const rows=sentences.map((line,i)=>({line,i,words:tokens(line)}));
  const totals=new Map<string,number>();
  for(const row of rows) for(const word of row.words) totals.set(word,(totals.get(word)??0)+1);
  const used=new Set<string>(),chosen:typeof rows=[];
  while(chosen.length<Math.min(n,rows.length)){
    const weight=(r:typeof rows[number])=>{
      let score=r.i===0 ? .5 : 0;
      for(const word of r.words) score+=(used.has(word)?-.65:1)*Math.log2(1+(totals.get(word)??1));
      return score/Math.sqrt(r.words.size+1);
    };
    const best=rows.filter(r=>!chosen.includes(r)).sort((a,b)=>weight(b)-weight(a))[0];
    if(!best || (chosen.length && weight(best)<=0)) break;
    chosen.push(best);
    for(const word of best.words) used.add(word);
  }
  if(!chosen.length) return;
  const title={tr:"Metninden seçilen ana cümleler",en:"Key sentences from your text",de:"Kernsätze aus deinem Text",zh:"原文要点"}[locale];
  return title+"\n"+chosen.sort((a,b)=>a.i-b.i).map(r=>"• "+r.line).join("\n");
}

// A short revision can change how many sentences to keep. Only operate on
// the user's own immediately preceding source, never a retrieved quotation.
export function reviseHighlights(request:string,previous:Turn|undefined,locale:Locale) {
  if(!previous || previous.locale!==locale || previous.transient || previous.web || previous.lookup ||
    previous.intent!=="conversation" || previous.goal.endsWith("…") || request.length>88 ||
    /[:：\n\r]/u.test(request)) return;
  const count=requestedCount(request);
  if(!count || !/(?:madde|cumle|point|bullet|sentence|punkt|satz|条|句)/u.test(fold(request)) || !/^(?:(?:bunu|simdi|peki|daha kisa|bu kez|make (?:it|that)|now|just|shorten (?:it )?to|only|in|bitte|nur|改为|只要)(?:\s|，|,)*|(?:\d|[一二两三四五六]))/u.test(fold(request))) return;
  if(!passageHighlights(previous.goal,locale)) return;
  const body=previous.goal.replace(/^[^\n:：]{2,110}[:：\n]\s*/u,"");
  const directive={tr:count+" maddede özetle",en:"Summarize in "+count+" points",de:"Fasse in "+count+" Punkten zusammen",zh:"总结"+count+"句"}[locale];
  return passageHighlights(directive+": "+body,locale);
}

type TranslatorOptions={sourceLanguage:string;targetLanguage:string};
type DeviceTranslator={
  availability:(pair:TranslatorOptions)=>Promise<string>;
  create:(options:TranslatorOptions & {signal:AbortSignal})=>Promise<{
    translate:(input:string,options:{signal:AbortSignal})=>Promise<string>;destroy:()=>void;
  }>;
};

export function translationInput(goal:string,previous:Turn|undefined,locale:Locale){
  const inline=goal.match(/^[^\n:：]{2,120}[:：\n]\s*([\s\S]+)$/u);
  if(inline) return inline[1].trim();
  if(!previous || previous.locale!==locale || previous.transient || previous.web || previous.lookup ||
    previous.intent!=="conversation" || previous.answer.endsWith("…") || !planAnswer(goal,true).reference) return;
  return previous.answer;
}

// Only use previously installed browser language pairs. Never ask the
// browser to download a pack or send the text to a translation service.
export async function translateOnDevice(input:string,source:Locale,target:string,signal:AbortSignal,
  api=(globalThis as typeof globalThis & {Translator?:DeviceTranslator}).Translator){
  const languages:Record<string,string>={English:"en",Turkish:"tr",German:"de","Simplified Chinese":"zh"};
  const pair={sourceLanguage:source,targetLanguage:languages[target]};
  if(!api || !pair.targetLanguage || pair.targetLanguage===source || !input || input.length>4000 || signal.aborted) return;
  try{
    if(await api.availability(pair)!=="available" || signal.aborted) return;
    const translator=await api.create({...pair,signal});
    try{
      const text=(await translator.translate(input,{signal})).trim();
      if(!signal.aborted && text && text!==input) return text;
    }finally{translator.destroy();}
  }catch{ /* Unsupported pairs, permissions, or cancellation leave the chat usable. */ }
}

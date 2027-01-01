import {passageChunks} from "./agent-retrieval";
import type { Locale } from "./site";
import type { LocalAIAttachment } from "./local-ai";
import { fold } from "./search-text";
import { words } from "./text-words";

export const documentPrompts = {
  tr: ["Dosyayı özetle", "Dosyada kaç kelime var?", "Dosyada kaç satır var?"],
  en: ["Summarize the file", "Count words in the file", "Count lines in the file"],
  de: ["Datei zusammenfassen", "Zähle die Wörter in der Datei", "Zähle die Zeilen in der Datei"],
  zh: ["总结这个文件", "文件有多少个词？", "文件有多少行？"]
};

function operation(request: string) {
  const q = fold(request.trim()).replace(/[?？.!。]+$/u,"").trim();
  if (!q || q.length>110 || /[\r\n:：]|\b(?:not|nicht|sonra|then|danach)\b|然后|不要/u.test(q)) return;
  if (/(?:ozetle(?:r misin)?|ozetini (?:cikar|ver)|summari[sz]e|summari[sz]e the attached file|zusammenfassen|fasse .+ zusammen|总结|摘要)/u.test(q)
      && !/ozetleme|how |nasil|wie |如何|convert|cevir|donustur|translate|ubersetzen/u.test(q)) return "summary";
  if (/kac kelime|kelime(?:leri)? (?:say|adedi)|(?:count|many|number of) words|word count|worter (?:zahl|in)|wortanzahl|(?:zahl|wie viele).*worter|多少个?词|词数/u.test(q)) return "words";
  if (/kac satir|satir(?:lari)? say|(?:count|many|number of) lines|line count|zeilenanzahl|(?:zahl|wie viele).*zeilen|多少行|行数/u.test(q)) return "lines";
}

// Only inspect the user's instruction when choosing an operation. File contents
// never determine which tool to run or which previous conversation to resume.
export function documentAnswer(request: string, locale: Locale, file: LocalAIAttachment) {
  const kind = operation(request);
  if (!kind) return;
  const l = (tr:string,en:string,de:string,zh:string) => ({tr,en,de,zh})[locale];
  const prefix = file.truncated ? l(
    "Dosyanın yalnızca okunan başlangıcı işlendi. Sonuç dosyanın tamamını kapsamaz.",
    "Only the beginning of the file was read. This result is partial.",
    "Nur der Dateianfang wurde gelesen. Das Ergebnis ist unvollständig.",
    "仅处理了文件开头，结果不代表完整文件。"
  ) + "\n\n" : "";
  const raw = file.text;
  if (kind === "summary") {
    const count = Number(request.match(/([1-5])\s*(?:cümle|cumle|sentences?|Sätz|sätz|句)/iu)?.[1] ?? 3);
    const cleaned=passageChunks(raw).filter(Boolean).join("\n");
    const segments = typeof Intl.Segmenter === "function"
      ? Array.from(new Intl.Segmenter(locale,{granularity:"sentence"}).segment(cleaned), x=>x.segment.trim()).filter(Boolean)
      : cleaned.split(/(?<=[.!?])\s+|(?<=[。！？])\s*|[\r\n]+/u).filter(Boolean);
    const scores = new Map<string, number>();
    const tokenized = segments.map(s=>words(s,locale).filter(t=>t.length>2 || locale==="zh"));
    for (const list of tokenized) for (const word of new Set(list)) scores.set(word,1+(scores.get(word)??0));
    const ranked = tokenized.map((list,index)=>({
      index, score: list.reduce((sum,word)=>sum+(scores.get(word)??0),0)/Math.max(6,list.length)
    })).sort((a,b)=>b.score-a.score);
    const pick = new Set([0]);
    for (const {index} of ranked) {
      if (pick.size>=count) break;
      pick.add(index);
    }
    const lines = segments.filter((_,i)=>pick.has(i)).map(x=>"• "+(x.length>350 ? x.slice(0,349)+"…" : x));
    return { tool:"yerel-metin-ozetleyici", answer:prefix+l("Dosyadan seçilen cümleler","Selected sentences","Ausgewählte Sätze","文件摘录")+"\n"+lines.join("\n") };
  }
  const lines = raw.replace(/\r\n?/gu,"\n").replace(/\n$/u,"").split("\n");
  const total = kind==="words" ? words(raw,locale).length : lines.length;
  const label = kind==="words" ? l("Kelime","Words","Wörter","词数") : l("Satır","Lines","Zeilen","行数");
  const extra = kind==="lines" ? "\n"+l("Boş olmayan satır","Nonempty lines","Nicht leere Zeilen","非空行")+" · "+lines.filter(x=>x.trim()).length : "";
  return { tool:"kelime-sayaci",answer:prefix+label+" · "+total.toLocaleString(locale)+extra };
}

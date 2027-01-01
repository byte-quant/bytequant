import { imagery } from "./agent-imagery";
import type { Locale } from "./site";
import { exactWords } from "./agent-answer-shape";

// llama.cpp GBNF. The grammar contains only fixed character classes and
// separators. User content is never interpolated as grammar syntax.
export function wordGrammar(request:string,locale?:Locale){
  const count=exactWords(request);
  if(!count || count<2 || count>12)return;
  const slots=locale && imagery(request,locale);
  if(slots){
    const candidates=slots.map(group=>"("+group.map(w=>JSON.stringify(w)).join(" | ")+")");
    return 'root ::= " "? '+candidates.join(locale==="zh"?' " " ':' ", " ')+' "."?';
  }
  const sequence=Array.from({length:count},()=>"word").join(" sep ");
  return [
    'root ::= " "? '+sequence+' [.!?。！？]?',
    'sep ::= ","? " " | "，"',
    'word ::= [A-Za-zÀ-ÖØ-öø-ÿĀ-ſ一-鿿0-9]+'
  ].join("\n");
}

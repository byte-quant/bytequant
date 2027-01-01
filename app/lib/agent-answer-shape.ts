import { fold, sentenceCount } from "./search-text";

const counts: Record<string,number>={
  tek:1,bir:1,iki:2,uc:3,dort:4,bes:5,alti:6,yedi:7,sekiz:8,dokuz:9,on:10,
  one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,
  ein:1,einem:1,zwei:2,drei:3,vier:4,funf:5,sechs:6,sieben:7,acht:8,neun:9,zehn:10,
  一:1,两:2,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10
};

// Count only direct output instructions. "How long is a three-word title?"
// and "at most three words" must not impose a fixed response length.
export function exactWords(request:string){
  const q=fold(request.trim());
  if(q.length>360 || /[<>\n:]|\b(?:en az|en fazla|kadar|at least|at most|approximately|ungefahr|mindestens|hochstens|maximum|minimum)\b|最多|最少/u.test(q))return;
  const m=q.match(/(?:^|\s)(\d{1,2}|[a-z]{2,6}) (?:kelime|sozcuk)(?:yle|le| ile|lik)\b/u)
    ?? q.match(/\b(?:in|with|mit|nur|exactly|genau) (?:exactly |genau )?(\d{1,2}|[a-z]{2,6}) (?:words?|wortern|worte|wort)\b/u)
    ?? q.match(/(?:请)?用([一二两三四五六七八九十]|\d{1,2})个?词/u);
  if(!m)return;
  const count=counts[m[1]]??Number(m[1]);
  if(count>0 && count<=20 && /yaz|yanitla|cevapla|betimle|soyle|ozetle|anlat|tanimla|acikla|tarif et|describe|write|reply|respond|answer|summari[sz]e|explain|beschreib|fass|antworte|schreib|描述|概括|回答|形容/u.test(q))return count;
}

export function wordTotal(answer:string){
  // In a requested list, explicit spaces delimit entries. ICU dictionaries
  // differ on compounds such as 娇嫩 and 鲜活. Still segment ordinary prose.
  const list=answer.trim().replace(/[。！？.!?]$/u,"");
  if(/^\p{Script=Han}{1,4}(?:[,，]?\s+\p{Script=Han}{1,4})+$/u.test(list))
    return list.split(/\s+/u).length;
  if(/\p{Script=Han}/u.test(answer)&&typeof Intl.Segmenter==="function"){
    return [...new Intl.Segmenter("zh",{granularity:"word"}).segment(answer)].filter(w=>w.isWordLike).length;
  }
  return answer.match(/[\p{L}\p{M}\d]+(?:['’-][\p{L}\p{M}\d]+)*/gu)?.length??0;
}

// Infer only unambiguous upper bounds. A sentence about "one word" is
// different from an explicit request to give the answer in one word.
export function requestedShape(question:string) {
  const text=fold(question.trim());
  if(text.length>420 || /[\n{}<>]/u.test(text))return;
  if(/^(?:(?:sadece |yalnizca )?(?:tek|bir|1) (?:kelime|sozcuk)(?:yle|le| ile) (?:yanitla|cevapla|soyle|yaz)|(?:answer|reply) (?:in|with) (?:just )?one word|antworte mit (?:nur )?einem wort)\b|(?:tek kelimeyle|one word only|nur ein wort)[.!?]*$|只用一个词(?:回答|作答)/u.test(text))return "word";
  if(/\b(?:tek|bir|1) cumle(?:de|yle|lik| ile| yaz| kur)\b|\b(?:in (?:just )?one sentence|a single sentence|a (?:one|single)[- ]sentence (?:story|tale|fairy tale)|in einem satz)\b|用一句话/u.test(text))return "sentence";
}

export function exampleWord(question:string){
  return question.trim().match(/^[“"‘']?([\p{L}-]{2,30})[”"’']? (?:kelimesini|sözcüğünü) (?:bir |tek |örnek bir )?cümlede kullan(?:ır mısın)?[.?!]?$/iu)?.[1]
    ??question.trim().match(/^use (?:the word )?[“"‘']?([\p{L}-]{2,30})[”"’']? in (?:a|one) sentence[.?!]?$/iu)?.[1];
}

export function requiredStoryWord(question:string){
  const q=question.trim().replace(/[?!。！？.]+$/u,"");
  if(q.length>160)return;
  return q.match(/^(?:[iİ]çinde |[iİ]çerisinde )?[“"]?([\p{L}-]{2,32})[”"]? (?:kelimesi |sözcüğü )?geçen (?:tek|bir|1) cümlelik (?:bir )?(?:masal|öykü|hik[aâ]ye) (?:yaz|anlat|uydur)$/iu)?.[1]
    ??q.match(/^(?:write|tell)(?: me)? a (?:one[- ]sentence|single[- ]sentence) (?:story|tale) (?:using|with|containing) the word ["“]?([\p{L}-]{2,32})["”]?$/iu)?.[1]
    ??q.match(/^schreibe? eine Geschichte in einem Satz mit dem Wort ["„]?([\p{L}-]{2,32})["“]?$/iu)?.[1]
    ??q.match(/^用一句话写一个包含[“"]?(\p{Script=Han}{1,12})[”"]?的故事$/u)?.[1];
}

export function respectsRequest(question:string,answer:string) {
  const required=requiredStoryWord(question);
  if(required && (/\p{Script=Han}/u.test(required) ? !answer.includes(required) :
    !(fold(answer).match(/[\p{L}-]+/gu)??[] as string[]).includes(fold(required))))return false;
  const n=exactWords(question);
  if(n && wordTotal(answer)!==n)return false;
  const shape=requestedShape(question);
  if(shape==="word")return /^[\p{L}\p{M}\d]+(?:['’-][\p{L}\p{M}]+)*[.?!。！？]?$/u.test(answer.trim());
  const term=exampleWord(question);
  if((shape==="sentence" || term) && sentenceCount(answer)!==1)return false;
  if(term){
    const words:string[]=fold(answer).match(/[\p{L}-]+/gu)??[];
    if(words.length<3 || !words.includes(fold(term)) || /(?:kelimesi|sozcugu|in a sentence|cumlede kullan)/u.test(fold(answer)))return false;
  }
  return true;
}

import { fold, sentenceCount } from "./search-text";

// Infer only unambiguous upper bounds. A sentence about "one word" is
// different from an explicit request to give the answer in one word.
export function requestedShape(question:string) {
  const text=fold(question.trim());
  if(text.length>420 || /[\n{}<>]/u.test(text))return;
  if(/^(?:(?:sadece |yalnizca )?(?:tek|bir|1) (?:kelime|sozcuk)(?:yle|le| ile) (?:yanitla|cevapla|soyle|yaz)|(?:answer|reply) (?:in|with) (?:just )?one word|antworte mit (?:nur )?einem wort)\b|(?:tek kelimeyle|one word only|nur ein wort)[.!?]*$|只用一个词(?:回答|作答)/u.test(text))return "word";
  if(/\b(?:tek|bir|1) cumle(?:de|yle|lik| ile| yaz| kur)\b|\b(?:in (?:just )?one sentence|a single sentence|in einem satz)\b|用一句话/u.test(text))return "sentence";
}

export function exampleWord(question:string){
  return question.trim().match(/^[“"‘']?([\p{L}-]{2,30})[”"’']? (?:kelimesini|sözcüğünü) (?:bir |tek |örnek bir )?cümlede kullan(?:ır mısın)?[.?!]?$/iu)?.[1]
    ??question.trim().match(/^use (?:the word )?[“"‘']?([\p{L}-]{2,30})[”"’']? in (?:a|one) sentence[.?!]?$/iu)?.[1];
}

export function respectsRequest(question:string,answer:string) {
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

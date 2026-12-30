import {fold} from "./search-text";
import type {Locale} from "./site";

// A small vocabulary of question words and public concepts. Never use a
// suggested spelling to enable an external action, change data or edit a file.
const vocabulary={
  tr:"gökkuşağı gökyüzü mevsimler malzeme porsiyon bahşiş yakıt medyan merhaba nasılsın selam teşekkürler teşekkür ederim günaydın geceler akşamlar nedir nerededir nerede neresi neresidir neydi kimdir doğdu öldü yılı hangi nasıl neden oluşur oluştu çalışır oluyor açıklayabilir anlatır mısın özetle basit açıkla istiyorum söyler misin verebilir yardımcı bugün yarın derece sıcaklık durumu hava yağmur yüzde dolar avro lira saniye dakika saat hesapla toplamı işlem sonucu çevir kaçtır çarpı bölü üçgen dörtgen daire kenarı alanı çevresi fotosentez gezegen güneş dünya tutulması sistemi enerji elektrik atom kimya fizik matematik yapay zeka öğrenme ışıkları kara delik başkenti nüfusu ülkesi okyanus büyük Türkiye İstanbul Ankara İzmir Japonya Almanya Fransa İngiltere Çin Amerika İtalya İspanya bilgisayarım internetim bağlantı yavaşladı çözüm örnek hatırlıyor",
  en:"rainbow seasons ingredients servings median discount hello morning thanks please what where when which explain simpler example compare tell capital population country temperature weather forecast today tomorrow calculate percent percentage convert minute minutes second seconds hour hours photosynthesis energy electricity triangle planet eclipse science computer language learning Japan Germany France Turkey London Istanbul",
  de:"Regenbogen Jahreszeiten Zutaten Portionen Trinkgeld hallo danke heute morgen funktioniert warum erklären Beispiel Hauptstadt Bevölkerung Wetter Temperatur Prozent berechnen Minuten Sekunden Fotosynthese Energie Dreieck Deutschland Japan Berlin München",
  zh:""
};
const words=Object.fromEntries(Object.entries(vocabulary).map(([locale,value])=>
  [locale,value.split(" ").map(label=>({key:fold(label),label}))]));

function oneEdit(a:string,b:string){
  if (Math.abs(a.length-b.length)>1) return false;
  let i=0;
  while(i<a.length && a[i]===b[i]) i++;
  if (a.length!==b.length) return a.length<b.length ? a.slice(i)===b.slice(i+1) : a.slice(i+1)===b.slice(i);
  return a.slice(i+1)===b.slice(i+1) ||
    (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2));
}

export function understandQuestion(input:string,locale:Locale) {
  if (input.length>220 || /[\n\r@{}[\]<>:/\\=_"“”]|(?:https?|www)\./iu.test(input) ||
    /\b(?:adim|name|mein|ismim|sifre|parola|yaz|duzelt|metni|ceviriyi|translate|rewrite|write|schreibe|kodla|password)\b/u.test(fold(input))) return input;
  if (locale==="zh") return input.replace(/什麽|什末|什莫/gu,"什么").replace(/怎幺/gu,"怎么").replace(/天汽/gu,"天气");
  const list:{key:string;label:string}[]=words[locale];
  return input.replace(/[\p{Script=Latin}\p{M}]+/gu,(token,offset)=>{
    const key=fold(token);
    if (/^(?:nereye|nereden|nerede|nereyi|neresi|neredeyim|neredesin|olarak|birisi|biri|kime|kimin)$/u.test(key)) return token;
    if (key.length<4 || key.length>25 || /^[A-Z]{2,}$/u.test(token)) return token;
    const exact=list.find(w=>w.key===key);
    if (exact) return locale==="tr" && token===key && !["misin","mi","yili"].includes(key)?exact.label:token;
    if (locale==="tr" && /^(?:yarim|sistem|kitap|saatim|geceler|dunya|nedenle|nereden|havali|hangi|sekil|alani)$/u.test(key)) return token;
    const candidates=list.filter(w=>w.key.length>=5 && oneEdit(key,w.key) &&
      (w.key[0]===key[0] || key.length>=7) &&
      !(key.length>w.key.length && key.startsWith(w.key)) &&
      (key.length>=6 || w.key.length>key.length || (w.key.length===key.length && key.split("").sort().join("")===w.key.split("").sort().join(""))));
    if(candidates.length!==1) return token;
    const word=candidates[0];
    if (/^\p{Lu}/u.test(token) && offset>0 && !/^\p{Lu}/u.test(word.label) && !/[?？]$/u.test(input)) return token;
    return word.label;
  });
}

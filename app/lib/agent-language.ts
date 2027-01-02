import {fold} from "./search-text";
import type {Locale} from "./site";

// A small vocabulary of question words and public concepts. Never use a
// suggested spelling to enable an external action, change data or edit a file.
const vocabulary={
  tr:"açıklar öğrenmek hakkında bilgi kısaca anlatabilir nelerdir çalışıyor gerçekleşir gezegenler atmosfer galaksi uzay gezegeni evren yıldız volkan deprem depremler manyetik okyanusları madde kelebek dinozor karbondioksit oksijen buharlaşma ekosistem bitkiler teknoloji bilgisayar programlama algoritma kuantum tarih coğrafya sıcaklığı Mars gökkuşağı gökyüzü mevsimler malzeme porsiyon bahşiş yakıt medyan merhaba nasılsın selam teşekkürler teşekkür ederim günaydın geceler akşamlar nedir nerededir nerede neresi neresidir neydi kimdir doğdu öldü yılı hangi nasıl neden oluşur oluştu çalışır oluyor açıklayabilir anlatır mısın özetle basit açıkla istiyorum söyler misin verebilir yardımcı bugün yarın derece sıcaklık durumu hava yağmur yüzde dolar avro lira saniye dakika saat hesapla toplamı işlem sonucu çevir kaçtır çarpı bölü üçgen dörtgen daire kenarı alanı çevresi fotosentez gezegen güneş dünya tutulması sistemi enerji elektrik atom kimya fizik matematik yapay zeka öğrenme ışıkları kara delik başkenti nüfusu ülkesi okyanus büyük Türkiye İstanbul Ankara İzmir Japonya Almanya Fransa İngiltere Çin Amerika İtalya İspanya bilgisayarım internetim bağlantı yavaşladı çözüm örnek hatırlıyor",
  en:"explanation meaning atmosphere galaxy planets universe mountain earthquake volcano evaporation oxygen ecosystem history geography technology algorithm quantum artificial intelligence rainbow seasons ingredients servings median discount hello morning thanks please what where when which explain simpler example compare tell capital population country temperature weather forecast today tomorrow calculate percent percentage convert minute minutes second seconds hour hours photosynthesis energy electricity triangle planet eclipse science computer language learning Japan Germany France Turkey London Istanbul",
  de:"erkläre entsteht Bedeutung Atmosphäre Galaxie Planeten Universum Erdbeben Vulkan Verdunstung Sauerstoff Ökosystem Geschichte Geografie Technologie Algorithmus Intelligenz Regenbogen Jahreszeiten Zutaten Portionen Trinkgeld hallo danke heute morgen funktioniert warum erklären Beispiel Hauptstadt Bevölkerung Wetter Temperatur Prozent berechnen Minuten Sekunden Fotosynthese Energie Dreieck Deutschland Japan Berlin München",
  zh:""
};
const words=Object.fromEntries(Object.entries(vocabulary).map(([locale,value])=>
  [locale,value.split(" ").map(label=>({key:fold(label),label}))]));

const spelling=Object.fromEntries(Object.entries(words).map(([lang,list])=>[lang,new Map(list.map(w=>[w.key,w]))]));

// Keep short question words out of general fuzzy matching. A valid short
// noun can also be one edit away. These repairs need a question context.
function repairOpener(input:string,locale:Locale) {
  if(locale==="en")return input
    .replace(/^(?:whta|waht|whatt|wht)(?= +(is|are|was|does)\b)/iu,"what")
    .replace(/^(?:hwo|howw)(?= +(is|are|does|do|can)\b)/iu,"how")
    .replace(/^(?:wyh|whyy)(?= +(is|are|does|do|can)\b)/iu,"why");
  if(locale==="de")return input.replace(/^wei(?= +(ist|entsteht|funktioniert)\b)/iu,"wie");
  if(locale==="tr")return input
    .replace(/\b(?:nasli|nasıl[l]|nasul|nsıl|nasil[l])(?= +(çalış|çalıs|calis|olus|oluş|yap|gerçek))/iu,"nasıl")
    .replace(/(\p{L})\s+(?:nedri|neidr|nedur|nedirr)(?=[?!]?$)/iu,"$1 nedir");
  return input;
}

export function oneEdit(a:string,b:string){
  if (Math.abs(a.length-b.length)>1) return false;
  let i=0;
  while(i<a.length && a[i]===b[i]) i++;
  if (a.length!==b.length) return a.length<b.length ? a.slice(i)===b.slice(i+1) : a.slice(i+1)===b.slice(i);
  return a.slice(i+1)===b.slice(i+1) ||
    (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2));
}

// Two omissions are common on mobile. Restrict the second pass to long
// words with intact boundaries and a unique match, never an arbitrary name.
function omittedPair(typed:string,full:string) {
  if(typed.length<6 || full.length!==typed.length+2 || typed[0]!==full[0] || typed.at(-1)!==full.at(-1))return false;
  let i=0;
  for(const ch of full)if(typed[i]===ch)i++;
  return i===typed.length;
}

function questionFrame(value:string,locale:Locale) {
  // Only reorder a single, short question. Do not move negations or
  // collapse repeated subject words, which may form a name.
  if(value.length>100 || /[?!。！？.].*\p{L}|[,;\d]/u.test(value))return value;
  const text=value.replace(/\b(nedir|neden|nasıl|what|how|why|warum|wie|was)\s+\1(?=\s|[?？]|$)/iu,"$1");
  const subject="[\\p{L}]+(?: +[\\p{L}]+){0,3}";
  if(locale==="tr")return text
    .replace(new RegExp("^(nedir|kimdir) +("+subject+")([?？!]?)$","iu"),"$2 $1$3")
    .replace(new RegExp("^(neden|nasıl) +(oluşur|çalışır|olur|gerçekleşir) +("+subject+")([?？!]?)$","iu"),"$3 $1 $2$4")
    .replace(new RegExp("^("+subject+") +(oluşur|çalışır|olur|gerçekleşir) +(neden|nasıl)([?？!]?)$","iu"),"$1 $3 $2$4");
  if(locale==="en")return text
    .replace(new RegExp("^("+subject+") +(what is|how does it work)([?？]?)$","iu"),(_,topic,ask,end)=>/^what/iu.test(ask)?"what is "+topic+end:"how does "+topic+" work"+end)
    .replace(/^what is is /iu,"what is ");
  if(locale==="de")return text.replace(new RegExp("^("+subject+") +(was ist|wie funktioniert)([?？]?)$","iu"),"$2 $1$3");
  return text;
}

export function understandQuestion(input:string,locale:Locale) {
  if (input.length>220 || /[\u200B-\u200F\u202A-\u202E\u2060-\u206F‘’“”「」]/u.test(input.replace(/(\p{L})’(?=\p{L})/gu,"$1")) ||
    /(?:^|\s)'[^']+'|[\p{L}]\d|\d[\p{L}]|[+*%]|(?:不要|密码|改写|翻译|写一)/u.test(input) || /[\n\r@{}[\]<>:/\\=_"“”]|(?:https?|www)\./iu.test(input) ||
    /\b(?:adim|name|mein|ismim|sifre|parola|yaz|degil|not|never|nicht|ohne|duzelt|metni|ceviriyi|translate|rewrite|write|schreibe|kodla|password)\b/u.test(fold(input))) return input;
  if (locale==="zh") return input.replace(/什麽|什末|什莫/gu,"什么").replace(/怎幺/gu,"怎么").replace(/天汽/gu,"天气")
    .replace(/为什(?:么么|末|莫)|为社么/gu,"为什么").replace(/是什[么嘛]么/gu,"是什么")
    .replace(/^(什么是)([\u4e00-\u9fff]{1,16})是什么([？?]?)$/u,"$1$2$3");
  const list:{key:string;label:string}[]=words[locale];
  const known=spelling[locale];
  const framed=locale==="tr"?input.replace(/(\p{L}{4,})(nedir|kimdir|nasıl|neden)(?=[?!. ]|$)/giu,
    (all,word,ask)=>known.has(fold(word))?word+" "+ask:all):input;
  const fixed=repairOpener(framed,locale).replace(/[\p{Script=Latin}\p{M}]+/gu,(token,offset)=>{
    const key=fold(token);
    if (/^(?:nereye|nereden|nerede|nereyi|neresi|neredeyim|neredesin|olarak|birisi|biri|kime|kimin)$/u.test(key)) return token;
    if (key.length<4 || key.length>25 || /^[A-Z]{2,}$/u.test(token)) return token;
    const exact=known.get(key);
    if (exact) return locale==="tr" && token===key && !["misin","mi","yili"].includes(key)?exact.label:token;
    if (locale==="tr" && /^(?:yarim|sistem|kitap|saatim|geceler|dunya|nedenle|nereden|havali|hangi|sekil|alani)$/u.test(key)) return token;
    const candidates=list.filter(w=>w.key.length>=5 && oneEdit(key,w.key) &&
      (w.key[0]===key[0] || key.length>=7) &&
      !(key.length>w.key.length && key.startsWith(w.key)) &&
      (key.length>=6 || w.key.length>key.length || (w.key.length===key.length && key.split("").sort().join("")===w.key.split("").sort().join(""))));
    if(!candidates.length && key.length>=6 && !/^\p{Lu}/u.test(token.slice(1)))
      candidates.push(...list.filter(w=>omittedPair(key,w.key)));
    if(candidates.length!==1) return token;
    const word=candidates[0];
    if (/^\p{Lu}/u.test(token) && offset>0 && !/^\p{Lu}/u.test(word.label) && !/[?？]$/u.test(input)) return token;
    return word.label;
  });
  return questionFrame(fixed,locale);
}

import {fold} from "./search-text";

const opposite=[
  ["uzak","yakın"],["güzel","çirkin"],["büyük","küçük"],["genç","yaşlı"],["gece","gündüz"],
  ["eski","yeni"],["zor","kolay"],["hızlı","yavaş"],["açık","kapalı"],["sıcak","soğuk"],
  ["dar","geniş"],["erken","geç"],["derin","sığ"],["uzun","kısa"],["önce","sonra"],["aşağı","yukarı"]
];
const similar=[
  ["güzel","hoş","güzel bir manzara → hoş bir manzara"],["beyaz","ak"],["siyah","kara"],["öğrenci","talebe"],
  ["okul","mektep"],["yanıt","cevap"],["kelime","sözcük"],["anlam","mana"],["doktor","hekim"],
  ["hızlı","süratli"],["uzak","ırak"],["büyük","iri"],["küçük","ufak"],["yıl","sene"],["öykü","hikâye"]
];
const languages:Record<string,string[]>={gunaydin:["Good morning","Guten Morgen","早上好"],merhaba:["Hello","Hallo","你好"],"iyi aksamlar":["Good evening","Guten Abend","晚上好"],"tesekkur ederim":["Thank you","Danke","谢谢"],"nasilsin":["How are you?","Wie geht es dir?","你好吗？"]};

function phrases(t:string){
  const target=t.match(/(?:^| )(ingilizce|almanca|cince)(?:ye|ya|de|da)?(?: ne demek| nasil denir| cevir|ye cevir)?$/u);
  if(!target)return;
  const tr=t.slice(0,target.index).replace(/(?: kelimesini| cumlesini| sozcugunu)$/u,"").replace(/["“”‘’]/gu,"").trim();
  const index=["ingilizce","almanca","cince"].indexOf(target[1]);
  if(Object.hasOwn(languages,tr))return languages[tr][index];
  const weather=tr.match(/^(?:(bugun|dun|simdi) )?hava (cok |biraz )?(guzel|sicak|soguk|ruzgarli|yagmurlu|bulutlu|gunesli|serin)(?:di|ti|tu|du)?$/u);
  if(weather&&index===0){
    const [,day,degree,adjective]=weather;
    const word:Record<string,string>={guzel:"nice",sicak:"hot",soguk:"cold",ruzgarli:"windy",yagmurlu:"rainy",bulutlu:"cloudy",gunesli:"sunny",serin:"cool"};
    return "The weather "+(day==="dun"?"was ":"is ")+(degree==="cok "?"really ":degree?"a little ":"")+word[adjective]+(day==="bugun"?" today":day==="dun"?" yesterday":day?" now":"")+".";
  }
}

// Split native Turkish syllables around successive vowel nuclei. Do not try
// to infer pronunciation of numbers, acronyms or initial consonant clusters.
function syllables(raw:string){
  const word=raw.trim().replace(/^["“'‘]|[”’"']$/gu,"").toLocaleLowerCase("tr");
  if(!/^[a-zçğıöşüâîû]{2,48}$/u.test(word)||/[qwx]/u.test(word))return;
  const vowels=Array.from(word.matchAll(/[aeıioöuüâîû]/gu),m=>m.index);
  if(!vowels.length||vowels[0]>1||word.length-vowels.at(-1)!>3)return;
  const out=[];
  let start=0;
  for(let i=1;i<vowels.length;i++){
    if(vowels[i]-vowels[i-1]>4)return;
    const boundary=Math.max(vowels[i-1]+1,vowels[i]-1);
    out.push(word.slice(start,boundary));
    start=boundary;
  }
  out.push(word.slice(start));
  return out.join("-")+" · "+out.length+" hece";
}
function language(t:string,raw:string,prior:string[]){
  if(t.length>136||/https|@|belge|kodla/u.test(t))return;
  if(/(?:hece|heceler)/u.test(t)&&/ayir|bol|kac|hecele/u.test(t)){
    const word=raw.match(/^(?:lütfen |bana )?["“‘']?(\p{L}+)["”’']?(?:\s+(?:sözcüğünü|kelimesini|hece|kaç)|['’][ıiuü])/iu);
    if(word)return syllables(word[1]);
  }
  if(/es anlam|zit anlam|karsit anlam|esanlam/u.test(t)){
    const synonyms=/es ?anlam/u.test(t);
    const words=t.split(/[^a-z]+/u);
    const pairs=(synonyms?similar:opposite).filter(row=>row.slice(0,2).some(w=>words.includes(fold(w))));
    if(pairs.length===1){
      const [a,b,example]=pairs[0];
      const first=words.includes(fold(a));
      return (synonyms?"Yakın anlamlı karşılık":"Zıt anlamlı karşılık")+" · "+(first?a:b)+" → "+(first?b:a)+(example?"\n\nÖrneğin "+example+". Anlama göre başka bir karşılık gerekebilir.":"");
    }
  }
  if(/yuzde (?:isareti|simgesi|sembolu)/u.test(t))return "Türkçede % işareti sayının önüne boşluksuz yazılır. %25, “yüzde yirmi beş” demektir. 80’in %25’ini bulmak için 80 × 25 ÷ 100 = 20 işlemini yaparsın.";
  if(/ingilizce/u.test(t)&&/kendimi tanit|kendimi nasil tanit/u.test(t))return "Hi, I’m [name]. I live in [city]. I’m interested in [interest]. In my free time, I enjoy [activity]. Nice to meet you!\n\nKöşeli alanları kendi bilgilerinle değiştir. İş görüşmesinde son iki cümle yerine mesleğini ve bir projeni anlatabilirsin.";
  if(/^(?:senin )?(?:ismin|adin) ne(?:dir)?$|^(?:seni kim (?:yapti|gelistirdi|tasarladi|olusturdu)|kim gelistirdi seni)$/u.test(t))
    return "Ben ByteQuant AI. ByteQuant ekibi bu uygulamayı geliştirdi. Yerel dil modeli olarak açabildiğin Qwen ise Alibaba’nın Qwen ekibine ait.";
  if(/gecik|gec kal/u.test(t)&&/mesaj|haber ver|bildir/u.test(t)){
    const duration=t.match(/\d{1,3} (?:dakika|saat|dk)/u)?.[0];
    if(duration)return "Merhaba, "+(t.includes("toplanti")?"toplantıya ":"")+ "yaklaşık "+duration+" geç katılabileceğim. Gecikme için kusura bakmayın. Beni beklemeden başlayabilirsiniz.";
  }
  if(/bilmece (?:sor|anlat|soyle|uret)/u.test(t))return "Kalemden kısayım, izini geriye doğru yürüyerek silerim. Her yardım edişimde biraz küçülürüm. Neyim?";
  if(prior.at(-1)?.includes("bilmece")&&/^(?:silgi|cevap|yanit|bilemedim|ipucu|nedir|cevabi ne)/u.test(t))
    return t==="ipucu"?"Bir kalem kutusuna bak.":"Cevap silgi. Kalem izini silerken kendisi de aşınır.";
  if(/fikra|espri/u.test(t)&&/anlat|yap|soyle|yaz/u.test(t))return "Saatçi çırağı ilk iş gününde dükkâna geç kalmış.\n\nUsta sormuş. “Bunca saatin içinde doğru zamanı gösteren bir tane bulamadın mı?”\n\n“Buldum usta. Ama hangisi olduğunu anlamak için hepsinin çalmasını bekledim.”";
  if(/geri donusum|atik/u.test(t)&&/slogan|pankart sozu/u.test(t))return "“Kâğıdın son dersini çöpte bitirme. Geri dönüştür, yeni bir sayfa aç!”";
  if(/cocuk kitab/u.test(t)&&/baslik|isim oner|ad oner/u.test(t))return "“Gölgemi Okulda Unuttum”\n\nBir çocuğun, kendisinden önce eve dönmeye karar veren gölgesini aradığı eğlenceli bir öyküye uyabilir.";
  if(/konusabil|dile gel|konussaydi/u.test(t)&&/ne (?:der|soyler|anlat)|nasil olur/u.test(t)){
    if(/kopek|yavru kopek/u.test(t))return "“Sana dışarı çıkmak istediğimi anlatmak için kaç kez pati vermem gerekiyor? Bir de şu topu attıktan sonra neden hep ben getiriyorum? Bugün yer değiştirelim.”";
    if(/kedi/u.test(t))return "“Kapıyı açmanı içeri girmek için istemedim. İstersem girebileceğimi bilmek istiyorum.”";
  }
  if(/ay .*peynir|peynir.*ay ol/u.test(t)&&/olsa|yapilsa|dusun/u.test(t))return "Ay’ın boyutu aynı kalıp içi peynirle dolsaydı, ortalama yoğunluğu ve dolayısıyla kütlesi azalırdı. Ay’ın Dünya’da oluşturduğu gelgitler zayıflardı. Üstelik havasız ortamda peynirin yüzeyi su kaybederdi. İlk astronotun en büyük sorunu, krakerini nereye koyacağı olmazdı!";
  if(/(?:hikaye|oyku|masal|macera)/u.test(t)&&/yaz|anlat|olustur|uydur/u.test(t)){
    if(/kedi/u.test(t)&&/komik|eglenceli|guldur/u.test(t))return "Tekir, evdeki bütün koltukları tırmalayan gizemli yaratığı bulmak için gece kamerası kurdu. Sabah görüntüleri izledi, sonra ciddi bir ifadeyle kamerayı da tırmaladı.";
    if(/deniz kenar|sahil|kiyi/u.test(t)&&/(?:iki|2) cumle/u.test(t))return "Deniz kıyısında dalgaların bıraktığı şişeden, çocukluğumda çizdiğim bir evin resmi çıktı. Başımı kaldırdığımda yıllardır boş duran karşı kıyıda o evin ışıkları yanıyordu.";
  }
  return phrases(t);
}
export function languageHelp(t:string,raw:string,prior:string[]){
  const answer=language(t,raw,prior);
  if(answer)return {answer,usedContext:!!prior.at(-1)?.includes("bilmece")&&/silgi|kalem kutusu/u.test(answer)};
}

import {reviseWriting} from "./agent-text-edit";
import { politeReply } from "./agent-register";
import { miniature } from "./agent-miniature";
import { composeBrief } from "./agent-brief";
import { exampleWord, respectsRequest } from "./agent-answer-shape";
import { figurativeOperation, hasInlineSubject, invitesImagination } from "./agent-reasoning";
import { AGENT_VERSION } from "./agent-session";
import { fold, sentenceCount } from "./search-text";
import type { LocalAIConversationTurn as Turn } from "./local-ai";
import type { Locale } from "./site";

type Move = {
  kind:"repair"|"identity"|"reason"|"imagine"|"premise"|"reflect"|"chat";
  answer:string;
  usedContext?:boolean;
  exact?:boolean;
  draft?:boolean;
};
const say=(locale:Locale)=>(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
const normalized=(input:string)=>fold(input.trim()).replace(/[?!.。！？]+$/u,"").trim();
const reason=/^(?:(?:peki|ama|and|but|aber|und|那)[\s,]*)?(?:neden|niye|nasil yani|why|how so|warum|wieso|为什么|怎么说)$/u;
const decision=/\b(?:hangisini sec\w*|secenek\w*|kararsiz\w*|bir karar|which (?:one )?should i|undecided|entscheiden|welche soll|entscheidung)\b|选哪个|怎么选|纠结/u;
const story=/\b(?:masal\w*|hikaye\w*|story|tale|geschichte|marchen)\b|故事|童话/u;
const backward=/\b(?:bunu|onu|bu fikir|this|that|it|daraus|das|davon)\b|这个|它/u;

function dayShift(t:string,locale:Locale){
  const offsets:Record<string,number>={dun:-1,yarin:1,bugun:0,yesterday:-1,tomorrow:1,today:0,gestern:-1,heute:0,morgen:1,昨天:-1,今天:0,明天:1};
  const shift=t.match(/^(dun|bugun|yarin) (dun|bugun|yarin) olsaydi[, ]+(dun|bugun|yarin) (?:hangi gun|ne) olurdu$/u)
    ?? t.match(/^if (today|yesterday|tomorrow) (?:were|was) (today|yesterday|tomorrow)[, ]+what (?:day )?would (today|yesterday|tomorrow) be$/u)
    ?? t.match(/^wenn (gestern|heute|morgen) (gestern|heute|morgen) ware[, ]+was ware (gestern|heute|morgen)$/u)
    ?? t.match(/^如果(昨天|今天|明天)是(昨天|今天|明天)[,，]?(昨天|今天|明天)是(?:什么|哪)天$/u);
  if(!shift) return;
  const [a,b,c]=shift.slice(1).map(word=>offsets[word]);
  const delta=a-b+c;
  const sign=(n:number)=>n>0?"+"+n:String(n);
  const when=delta===0?say(locale)("bugün","today","heute","今天"):say(locale)(
    Math.abs(delta)+" gün "+(delta>0?"sonrası":"öncesi"),
    Math.abs(delta)+(Math.abs(delta)===1?" day":" days")+(delta>0?" from today":" before today"),
    (delta>0?"in ":"vor ")+Math.abs(delta)+(Math.abs(delta)===1?" Tag":" Tagen"),
    Math.abs(delta)+"天"+(delta>0?"后":"前"));
  return say(locale)(
    "Gerçek bugünü 0 kabul edersek cevap "+when+". Önce varsayımdaki bugünü bulup sorulan günün uzaklığını ekliyoruz.",
    "Taking today as zero, the answer is "+when+". Shift the reference day first, then apply the requested offset.",
    "Mit heute als Nullpunkt liegt der gesuchte Tag "+when+". Erst verschiebt sich der Bezugstag, danach der gesuchte Tag.",
    "把现实中的今天记作零，答案是"+when+"。先平移基准日，再加上所问日期的偏移。"
  )+"\n"+sign(a)+" − ("+sign(b)+") + ("+sign(c)+") = "+sign(delta);
}

// Conversions across dimensions need a physical relationship, not a
// different unit prefix. Explain the missing variable rather than guessing.
function missingRelation(input:string,locale:Locale) {
  if(!/(?:\b(?:kac|esit|cevir|how many|into|to|convert|wie viele|umrechnen)\b|多少|等于|换算)/u.test(input)
    || /[/:=*]|\b(?:hiz|yogunluk|speed|density|dichte|geschwindigkeit)\b|速度|密度/u.test(input)) return;
  const dimensions=[
    /\b(?:km|mm|cm|metre\w*|kilometre\w*|meters?|kilometers?|sekundenmeter|kilometer)\b|千米|公里|米/u,
    /\b(?:saat\w*|dakika\w*|saniye\w*|hours?|minutes?|seconds?|stunden?|minuten|sekunden)\b|小时|分钟|秒/u,
    /\b(?:kg|gram\w*|kilogram\w*|kilo|pounds?)\b|公斤|千克/u,
    /\b(?:litre\w*|liters?|ml|mililitre\w*)\b|毫升|升/u
  ];
  const pair=dimensions.flatMap((pattern,i)=>pattern.test(input)?[i]:[]).join("");
  const l=say(locale);
  if(pair==="01" && !/\d.*\d+\s*(?:km|metre|miles)/u.test(input))
    return l("Mesafe ile süreyi birbirine bağlayan bilgi hız. Örneğin saatte 5 km yürürsen 2 km yol 24 dakika sürer. Hangi hızla gittiğini biliyor musun?",
      "Distance and time are linked by speed. At 5 km/h, 2 km takes 24 minutes. What speed should we use?",
      "Um Strecke und Zeit zu verbinden, brauche ich die Geschwindigkeit. Bei 5 km/h dauern 2 km 24 Minuten. Wie schnell bist du?",
      "距离和时间需要用速度联系。每小时走 5 公里，2 公里就要 24 分钟。速度是多少？");
  if(pair==="23" && !/su\b|water|wasser|水/u.test(input))
    return l("Kütle ile hacim arasında dönüşüm için yoğunluğu bilmek gerekir.\nKütle (kg) = hacim (L) × yoğunluk (kg/L). Ters yönde kütleyi yoğunluğa böl. Tozlarda sıkışma da sonucu etkiler. Bir litrelik örneği tartıp boş kabın ağırlığını çıkarabilirsin.",
      "Mass and volume are related by density. A litre of oil and a litre of honey weigh different amounts. Which material are you measuring?",
      "Für Masse und Volumen braucht man die Dichte. Ein Liter Öl wiegt weniger als ein Liter Honig. Welchen Stoff meinst du?",
      "质量和体积之间需要密度。一升油与一升蜂蜜的质量不同。你问的是哪种物质？");
  if(pair==="02") return l("Biri uzunluk, diğeri kütle ölçer. Örneğin bir kablonun her metresi 200 g geliyorsa 1 kg kablo 5 m olur. Hangi nesneyi ölçüyorsun, bir metresi kaç gram?",
    "Length and mass need a link. If a cable weighs 200 g per metre, 1 kg gives you 5 m. What does one metre of your material weigh?",
    "Länge und Masse brauchen eine Verbindung. Wiegen 1 m Kabel 200 g, entsprechen 5 m einem Kilo. Wie viel wiegt ein Meter deines Materials?",
    "长度和质量没有固定换算关系。比如每米电缆重 200 克，1 千克就是 5 米。你的材料每米多重？");
}

// Distinguish an underspecified decision from a factual lookup. The options
// come only from the current message, never from a saved profile.
function choices(goal:string,locale:Locale){
  const pair=goal.replace(/[?？]+$/u,"").match(/^(.{2,55}?)\s+m[ıiuü]\s+(?:yoksa\s+)?(.{2,55}?)\s+m[ıiuü]$/iu)
    ??goal.match(/^(?:should i (?:choose |pick )?|would you (?:choose |prefer )?|lieber )(.{2,55}?) (?:or|oder) (.{2,55}?)[?]?$/iu)
    ??goal.match(/^(?:选|应该选)(.{1,28}?)还是(.{1,28}?)[？?]?$/u);
  if(!pair || /\d|\b(?:csv|json|pdf|url)\b/iu.test(goal)) return;
  const [,a,b]=pair;
  return say(locale)(
    "“"+a+"” ile “"+b+"” arasında seçim yaparken önce telafisi zor olana bak. Birini bir ay denediğini düşün. Diğerinden vazgeçtiğine hangi durumda pişman olurdun?",
    "Between “"+a+"” and “"+b+"”, start with the cost of changing your mind. If you tried the first for a month, what would you most regret missing about the second?",
    "Bei „"+a+"“ und „"+b+"“ würde ich zuerst fragen, was sich schwer rückgängig machen lässt. Was würdest du nach einem Monat mit der ersten Wahl an der zweiten vermissen?",
    "在“"+a+"”和“"+b+"”之间，先想想哪种选择更难撤回。假设试了一个月前者，你最舍不得后者的什么？"
  );
}

function dialogue(goal:string,locale:Locale){
  const pair=goal.match(/^(?:bir )?(.{2,45}?) (?:ile|ve) (?:bir )?(.{2,45}?) arasında (?:(?:dört|4) satırlık |bir )?diyalog/iu)
    ??goal.match(/(?:dialogue between|dialog zwischen) (.{2,45}?) (?:and|und) (.{2,45}?)[.?!]?$/iu)
    ??goal.match(/(?:写一段|让)(.{1,20}?)(?:与|和)(.{1,20}?)(?:之间的|的)?对话/u);
  if(!pair) return;
  if(locale==="tr" && /kalem/u.test(fold(pair[1])) && /defter|kagit|sayfa/u.test(fold(pair[2]))){
    const [,pen,page]=pair;
    return [pen+" — Bugün biraz titriyorum.",page+" — Fark ettim. Bütün harfler rüzgârda kalmış.",pen+" — Baştan mı yazsak?",page+" — Dur, şu son satırı deniz yapalım."].join("\n");
  }
  const lines=say(locale)(
    "Her yere gidebilseydin ilk nereye giderdin?\nBeni kimsenin tanımadığı bir yere.\nNeden oraya?\nÇünkü orada bana ilk defa kim olduğumu sorarlardı.",
    "If you could go anywhere, where would you go first?\nSomewhere nobody knows me.\nWhy there?\nSomeone might finally ask who I am.",
    "Wohin würdest du reisen, wenn du überallhin könntest?\nDorthin, wo mich niemand kennt.\nWarum gerade dorthin?\nDann fragt vielleicht endlich jemand, wer ich bin.",
    "如果哪里都能去，你最想去哪儿？\n去一个谁都不认识我的地方。\n为什么？\n也许终于有人会问我是谁。"
  );
  return lines.split("\n").map((line,i)=>pair[1+i%2]+" — "+line).join("\n");
}

// A local draft still needs to use the user's subject and requested form.
// Keep the scene in the user language, and let an enabled model propose a
// richer version. Never put a user-supplied topic into system instructions.
function shortDraft(input:string,locale:Locale){
  if(locale!=="tr" || input.length>150 || /[:\n<>@]/u.test(input))return;
  const t=normalized(input);
  // Keep drafts usable when a model is unavailable. Avoid adding events,
  // dates, names or relationship details the author did not supply.
  if(/mesaj|notu|not yaz/u.test(t) && /yaz|hazirla|oner/u.test(t) &&
    !/resmi|ingilizce|almanca|cince|siir|uzun bir mesaj|(?:iki|uc|\d+) cumle/u.test(t)){
    if(/hos geldin|hosgeldin|karsilama/u.test(t)){
      if(/ekip|is yer|sirket|ofis/u.test(t))return "Aramıza hoş geldin, ilk gününde tanışmak ve sorularını yanıtlamak için buradayız!";
      if(/geri don|donen|dondu|yolculuk|seyahat|yolcu|gurbet/u.test(t))return "Hoş geldin, seni çok özledim ve yol hikâyelerini dinlemek için sabırsızlanıyorum!";
      if(/arkadas|dost|kardes/u.test(t))return "Hoş geldin, seni burada görmek ne güzel!";
    }
    if(/motivasyon|cesaret|motive|yureklendir/u.test(t)){
      if(/yuruyus|kosu|spor|antrenman/u.test(t))
        return /sabah|gunaydin/u.test(t)?"Günaydın, bugün ilk hedefin sadece ayakkabılarını giyip kapıdan çıkmak olsun, gerisi adım adım gelir.":"Önce en kolay adımı at, sonra kendi hızında devam et.";
      if(/ders|sinav|calisma/u.test(t))return "Bugün her şeyi bitirmen gerekmiyor, dün takıldığın tek bir soruyu çözerek başlayabilirsin.";
    }
  }
  const description=input.trim().match(/^(?:bir )?([\p{L} -]{2,40}) (?:tek|bir|1) cümle(?:de|yle) (?:betimle|tasvir et)[.!?]?$/iu);
  if(description && !/kisiyi|arkadasimi|annemi|babami|beni|seni|hakkinda/u.test(t)){
    const motif=description[1].toLocaleLowerCase("tr");
    if(/damla|yagmur|su birikinti|kopug/u.test(t))return "Sabah ışığı, "+motif+" bir anlığına bütün gökyüzünü içine alan küçük bir aynaya çevirdi.";
    if(/sahili|denizi|kiyiyi|kumsali|plaji/u.test(t))return "Dalgaların kıyıya bıraktığı ince köpük çizgisi, "+motif+" bir uçtan öbür uca beyaz bir iplik gibi sarıyordu.";
    if(/ormani|patikayi|vadiyi/u.test(t))return "Dalların arasından süzülen ışık, "+motif+" yama yama altına boyuyordu.";
  }
  // Preserve the scene and the subject instead of treating fiction as a
  // counterfactual question. Keeping the possessive avoids guessing the stem.
  const tale=input.trim().match(/^([\p{L} -]{3,72}?) (?:macerasını|hik[aâ]yesini|öyküsünü|masalını) (?:iki|2) cümle(?:de|yle) (?:anlat|yaz)[.!?]?$/iu);
  if(tale && /(?:kaybolan|yolunu kaybeden|evden kacan|gezgin|yolculuga cikan)\b/u.test(t)){
    const hero=tale[1];
    if(/[ıiuü]n$/u.test(hero)){
      const start=hero[0].toLocaleUpperCase("tr")+hero.slice(1);
      if(/kalem|tebesir|firca/u.test(t))return start+" çizdiği oklar birer birer canlanıp patikada koşmaya başladı. Son okun peşinden gittiğinde, onu arayan çocuğun açık defterine kavuştu.";
      if(/balon|ucurtma/u.test(t))return start+" ipi bir pencerenin pervazına takıldı. İçeriden uzanan küçük eli tanıyınca rüzgâra ilk kez teşekkür etti.";
      if(/orman|agac|koru/u.test(t))return start+" yardım çağrısını tek bir ateşböceği duydu. Bir anda yüzlerce minik ışık patikanın iki yanına dizildi.";
      return start+" omzuna küçük bir serçe kondu. Serçe her kavşakta bir adım öne uçarak ona dönüş yolunu gösterdi.";
    }
  }
  const opening=input.trim().match(/^(bugün|yarın|bu hafta sonu|hafta sonu|gelecek hafta|pazartesi|cumartesi|pazar) açılacak (?:olan )?(?:bir )?([\p{L} -]{3,48}) için (?:kısa )?(?:bir )?(?:duyuru|açılış duyurusu) (?:metni )?(?:hazırla|yaz)[.!?]?$/iu);
  if(opening){
    const venue=opening[2].trim();
    const title=venue[0].toLocaleUpperCase("tr")+venue.slice(1);
    const invite=/kutuphane/u.test(t)?"Koleksiyonu keşfetmek ve ödünç alma koşullarını öğrenmek için":/sergi|galeri/u.test(t)?"Eserleri yakından görmek için":"Yeni mekânımızı tanımak için";
    return title+" "+opening[1].toLocaleLowerCase("tr")+" kapılarını açıyor! "+invite+" açılışımıza davetlisiniz.\n\nYer · [adres]\nSaat · [başlangıç saati]";
  }
  const idea=t.match(/^(?:bir )?(.+?) icin (bir|iki|uc|dort|bes|[1-5]) (?:farkli |yaratici )?(?:(?:etkinlik|atolye) (?:fikri|onerisi|fikirleri|onerileri)|fikir oner)/u);
  if(idea && !/ucret|butce|cocuk|\byas|\beris|online|cevrim/u.test(t)){
    const n=Number(idea[2])||["","bir","iki","uc","dort","bes"].indexOf(idea[2]);
    const reading=/kutuphane|kitap|okuma|edebiyat/u.test(idea[1]);
    const art=/resim|sanat|galeri|muze|cizim/u.test(idea[1]);
    if(!reading&&!art)return;
    const subject=reading?"kitabı":"eseri";
    const suggestions=[
      reading?"Kör randevu. Kitapları kâğıda sarın. Okurlar kapağı görmeden, yalnızca ilk cümleyi okuyarak kitap seçsin.":"Sessiz rehber. Bir esere bir dakika bakın. Sonra arkanızı dönüp aklınızda kalan ayrıntıları çizin.",
      "İki bakış. Bir "+subject+" iki kişi seçsin. Biri ona hayran olan, diğeri itiraz eden birinin ağzından birer dakikalık konuşma yapsın.",
      reading?"Sözlü tarih haritası. Mahalle sakinleri eski bir sokağı anlatırken dinleyenler kısa notlar alsın. İzin verilen notları bir haritada birleştirin.":"Renk avı. Küçük gruplar seçtikleri bir rengi farklı eserlerde arasın ve ışığın etkisini karşılaştırsın.",
      "Başlıksız sergi. Katılımcılar aynı "+subject+" birbirinden habersiz yeniden adlandırsın. Seçimlerini hangi ayrıntıya dayandırdıklarını anlatsınlar.",
      "Geleceğe mektup. Herkes etkinlikten aklında kalan bir soruyu yazsın. Bir sonraki buluşmayı bu sorulardan biriyle açın."
    ];
    return suggestions.slice(0,n).map((s,i)=>(i+1)+". "+s).join("\n");
  }
  const object=input.trim().match(/^([\p{L} ’'-]{3,45}) (?:konu alan|anlatan) (?:iki|2) cümlelik (?:bir )?(?:öykü|hik[aâ]ye) yaz[.!?]?$/iu);
  if(object){
    const noun=object[1];
    const first=noun[0].toLocaleUpperCase("tr")+noun.slice(1);
    if(/pusula|harita|bilet|anahtar|saat/u.test(t))return first+" dedemin cebinden çıkardığımda arkasında kendi el yazımla bir adres buldum. Kapıyı çaldığımda içeriden çocukluğum seslendi.";
    return first+" çizmek için defterimi açtım. Son sayfada aynı çizim, altında da yarının tarihi vardı.";
  }
  if(/gozunden|agzindan/u.test(t) && /(?:iki|2) cumle/u.test(t) && /ruzgar|yel |esinti/u.test(t) && /sahil|kiyi|deniz|liman/u.test(t)){
    const light=/gece|aksam/u.test(t)?"Son vapur uzaklaşırken":"Güneş doğmadan";
    return light+" kıyıya süzülüp teknelerin iplerini birer birer titreştirdim. Kumda uyuyan martının tek tüyünü bile kıpırdatmadan geçecektim ama o da benimle uçmak istedi.";
  }
  if(/(?:giris|acilis|ilk) cumle/u.test(t) && /masal|oyku|hikaye/u.test(t)){
    const premise=input.match(/^([\p{L} ’'-]{4,57}?) (?:bir )?(?:masal|öykü|hik[aâ]ye) için/iu)?.[1];
    if(premise && /[dt][iıuü]ğ[iıuü]$/u.test(premise))return premise+" o gece, saatçi bütün saatleri susturunca duvarın içinden kendi adını duydu.";
  }
}


export function conversationMove(input:string,locale:Locale,history:Turn[]=[],model?:string):Move|undefined {
  if(!input.trim() || input.length>520 || /[\r\n{}<>@]|https?:|[\x60]/iu.test(input)) return;
  const t=normalized(input);
  const l=say(locale);
  const previous=history.at(-1);
  const edited=reviseWriting(input,locale,previous);
  if(edited)return {kind:"repair",usedContext:true,exact:true,answer:edited};
  const last=previous?.locale===locale && !previous.web && !previous.lookup && !previous.transient &&
    previous.intent==="conversation" && !/[📎🖼]/u.test(previous.goal)?previous:undefined;
  if(/^(?:(?:sen |bana )?(?:ne(?:ler)? yapabili(?:rsin|yorsun)|nasil yardim (?:edebilirsin|edersin)|yeteneklerin (?:ne|neler))|what can you do|how can you help|was kannst du|你能做什么)$/u.test(t))
    return {kind:"chat",exact:true,answer:l(
      "Bir problemi hesaplayabilir, elindeki malzemelerle tarif önerebilir, metnini düzenleyebilir veya kaynak arayabilirim. Örneğin “İki kişilik krep tarifi” yazıp sonra “Dört kişilik yap” diyebilirsin. Afiş ve fotoğraflar için menüden Görsel Stüdyo’yu aç. Serbest yazı için üst menüdeki model seçeneklerini kullanabilirsin.",
      "I can calculate, suggest recipes, edit text and look up sources. Try “Pancake recipe for two people” followed by “For four people”. Design Studio opens from the menu for posters and photos. Use the model menu for open-ended writing.",
      "Ich kann rechnen, Rezepte vorschlagen, Texte bearbeiten und Quellen suchen. Probiere „Rezept für Milchreis“ und dann „Für 6 Personen“. Das Bildstudio im Menü hilft bei Postern und Fotos. Für freies Schreiben gibt es das Modellmenü.",
      "我能计算、提供食谱、编辑文字和查找资料。可以先问“松饼怎么做”，再说“四人份”。在菜单打开视觉工作室制作海报或编辑照片。自由写作可选顶部菜单的本地模型。")};
  if(/^(?:benim icin )?hazir misin$|^are you ready$|^bist du bereit$|^准备好了吗$/u.test(t))
    return {kind:"chat",exact:true,answer:l("Hazırım. Nereden başlayalım?","Ready. What shall we start with?","Bereit. Womit fangen wir an?","准备好了。我们先做什么？")};
  if(/whatsapp|telegram|instagram|gmail|mesajlarimi|my messages|meine nachrichten|我的消息/u.test(t)&&/gorebili|okuyabili|erisimin|can you (?:read|see|access)|kannst du|你能/u.test(t))
    return {kind:"chat",exact:true,answer:l("Diğer uygulamalardaki mesajlarına erişimim yok. Buraya yazdığın metni veya seçtiğin dosyayı kullanabilirim. Bir konuşmayı özetlememi istersen adları ve özel bilgileri çıkarıp ilgili bölümü paylaş.",
      "I cannot read your other apps. I can work with what you enter or attach here. Remove names and personal details before sharing an excerpt.",
      "Auf andere Apps habe ich keinen Zugriff. Ich kann Eingaben und ausgewählte Dateien hier verarbeiten. Entferne persönliche Angaben, bevor du einen Auszug teilst.",
      "我无法读取其他应用中的消息。我可以处理你在这里输入或选取的内容。分享片段前请删除姓名和个人信息。")};
  if(locale==="tr"){
    const variants=t.match(/^([a-z ]{2,28}) (?:mi|mu) (?:yoksa )?([a-z ]{2,28}) (?:mi|mu)$/u);
    if(variants && variants[1].replaceAll(" ","")===variants[2].replaceAll(" ","")){
      const correct=({bircok:"birçok",birkac:"birkaç",hersey:"her şey",birsey:"bir şey",hicbir:"hiçbir",pekcok:"pek çok",bugun:"bugün",herkes:"herkes",biraz:"biraz",heryer:"her yer"} as Record<string,string>)[variants[1].replaceAll(" ","")];
      if(correct)return {kind:"chat",exact:true,answer:"Doğru yazım “"+correct+"”. "+(correct.includes(" ")?"Sözcükler ayrı yazılır.":"Bitişik yazılır.")};
    }
  }
  const prior=last?normalized(last.goal):"";
  if(/^(?:[?？!！.。…\s]+)$/u.test(input)) return {kind:"repair",exact:true,answer:last?
    l("Hangi kısmı açayım? Bir sözcüğü ya da takıldığın adımı söylemen yeterli.","Where did I lose you? Point to a word or step and I’ll unpack it.","Wo habe ich dich verloren? Nenne mir ein Wort oder einen Schritt.","哪一步没说清楚？指出一个词或步骤就行。"):
    l("Aklında ne var? Tam bir soru kurmana gerek yok, konuyu birkaç kelimeyle anlatabilirsin.","What’s on your mind? A few words about the topic are enough.","Was beschäftigt dich? Ein paar Stichwörter reichen.","在想什么？说几个关键词就可以。"),usedContext:!!last};
  if(/^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\uFE0F|\u200D|\s)+$/u.test(input))
    return {kind:"chat",answer:l("Bu "+input+" bir ruh hâli mi, yoksa arkasında bir hikâye mi var?","Is "+input+" how you feel, or is there a story behind it?","Ist "+input+" deine Stimmung oder steckt eine Geschichte dahinter?",input+" 是现在的心情，还是背后有个故事？")};
  if(/^([a-z])\1{4,}$/u.test(t) || /^(?:asdf|qwer|zxcv|hjkl|qazwsx|abcde)[a-z]{2,20}$/u.test(t) ||
    (/^[a-z]{7,22}$/u.test(t) && !/[aeiouy]/u.test(t) && !/^[A-Z]+$/u.test(input)))
    return {kind:"repair",exact:true,answer:l("Bu bir kısaltma ya da yazım denemesi olabilir. Nerede gördün? Bir cümle içinde yazarsan anlamını birlikte çıkarabiliriz.","Is that an abbreviation or a typing test? A sentence around it would help me work out the meaning.","Ist das eine Abkürzung oder ein Tastaturtest? Ein Satz als Kontext würde helfen.","这是缩写还是在试键盘？给我一个上下文就好。")};
  if(/^(?:(?:sen |senin |bytequant ai )?(?:hangi |kacinci )?(?:surum|versiyon|model)\w*(?: ne| nedir| kac| kullaniyorsun)?|(?:what(?:'s| is) your|what|which) (?:version|model)(?: are you| are you using)?|welche (?:version|modell)\w*(?: bist du)?|你是什么(?:版本|模型))$/u.test(t)
    || /^(?:sen )?(?:gercekten )?(?:bir )?(?:yapay zeka|robot) misin$|^are you (?:really )?(?:an )?ai$|^bist du (?:eine )?ki$|^你是人工智能吗$/u.test(t))
    return {kind:"identity",exact:true,answer:AGENT_VERSION+" · "+(model?l("Etkin yerel model","Active local model","Aktives lokales Modell","当前本地模型")+" "+model:l("Hızlı mod","Fast mode","Schnellmodus","快速模式"))+"\n"+l("Hesapları ve araç işlemlerini tarayıcıda yapıyorum. Açık uçlu yanıtlar için cihazdaki dil modelini kullanabiliyorum. Model sürümü ile uygulama sürümü farklıdır.","I run calculations and tools locally. I can use an on-device language model for open questions. The app and the model have separate versions.","Ich rechne lokal und kann für offene Fragen ein lokales Sprachmodell nutzen. App und Modell haben eigene Versionen.","计算和工具在本机运行，开放式问题可使用本地语言模型。应用和模型版本不同。")};
  if(/^(?:sen )?neredesin$|^where (?:are you|do you live)$|^wo bist du$|^你在哪里$/u.test(t))
    return {kind:"identity",exact:true,answer:l("Şu an bu tarayıcı sekmesinde çalışıyorum. Fiziksel bir konumum yok. Web araması açıksa bilgi almak için dış kaynaklara bağlanabilirim.","I run in this browser tab. I don’t have a physical location. With web search on I can query external sources.","Ich laufe in diesem Tab und habe keinen physischen Standort. Bei aktiver Websuche kann ich externe Quellen abrufen.","我在当前浏览器标签页中运行，没有实体位置。开启联网研究后可以查询外部来源。")};
  if(/(?:sifira|0['’]?a) bol(?:er|u|me|se|un|du)|(?:divid\w*|division) (?:\w+ )?by (?:zero|0)\b|durch (?:null|0) teilen|除以零/u.test(t))
    return {kind:"reason",exact:true,answer:l("Sıfıra bölme tanımsızdır. Örneğin 6 ÷ 0 = x deseydik, 0 × x = 6 olması gerekirdi. Hiçbir sayı bunu sağlamaz. 0 ÷ 0 içinse her sayı eşitliği sağlar, tek bir sonuç seçilemez.","Division by zero is undefined. If 6 ÷ 0 = x, then 0 × x would have to equal 6. No number works. For 0 ÷ 0 every number would work, so there is no unique answer.","Durch null zu teilen ist nicht definiert. Aus 6 ÷ 0 = x müsste 0 × x = 6 folgen. Dafür gibt es keine Zahl. Bei 0 ÷ 0 gäbe es keine eindeutige Lösung.","除以零没有定义。若 6 ÷ 0 = x，就必须有 0 × x = 6，没有这样的数。对于 0 ÷ 0，任意数都满足等式，因此没有唯一结果。")};
  const missing=missingRelation(t,locale);
  if(missing) return {kind:"reason",exact:true,answer:missing};
  const shift=dayShift(t,locale);
  if(shift) return {kind:"reason",exact:true,answer:shift};
  const premise=t.match(/^(.{3,140}?) (?:oldugunu|gercegini) (?:neden|niye|nicin) (?:sakliyor|gizliyor)\w*$/u)
    ??t.match(/^why (?:are|do) (?:they|people) (?:hiding|hide) (?:the fact )?that (.{3,140})$/u)
    ??t.match(/^warum verheimlichen sie,? dass (.{3,140})$/u)??t.match(/^为什么.+隐瞒(.{2,70})$/u);
  if(premise && /dunya\w* duz|earth is flat|erde flach|地球是平/u.test(t)) return {kind:"reason",exact:true,answer:l(
    "Dünya düz değil. Bunu farklı gözlemlerle sınayabilirsin. Ay tutulmasında Dünya’nın gölgesi hep dairesel görünür. Kuzeye doğru gittikçe Kutup Yıldızı ufuktan yükselir. İkisini birlikte açıklayan model, kutuplardan biraz basık bir Dünya’dır. Sorudaki gizleme varsayımı için de ayrıca kanıt gerekir.",
    "Earth is not flat. During lunar eclipses its shadow has a curved edge, and the altitude of Polaris increases as you move north. A nearly spherical Earth explains both observations. A claim of concealment would need separate evidence.",
    "Die Erde ist nicht flach. Bei Mondfinsternissen ist ihr Schatten rund, und der Polarstern steht weiter nördlich höher. Eine annähernd kugelförmige Erde erklärt beides. Eine Vertuschung müsste separat belegt werden.",
    "地球并非平面。月食时地球投下的阴影边缘是圆弧，向北走北极星的高度也会增加。近似球形的地球可以解释这两种现象。刻意隐瞒的说法还需要单独举证。"
  )};
  if(premise) return {kind:"premise",answer:l("Soruda iki ayrı iddia var. Önce ilk iddiayı sınayalım, ardından gerçekten bir gizleme girişimi olup olmadığına bakalım. Bunlardan biri doğru olsa bile diğeri kendiliğinden kanıtlanmaz. İlk iddiayı hangi gözleme dayandırıyorsun?","There are two claims here. First establish whether the underlying claim is true, then look for evidence of deliberate concealment. One would not prove the other. What observation led you to the first claim?","Das sind zwei Behauptungen. Zunächst gilt es die erste zu prüfen, dann nach Belegen für eine gezielte Vertuschung zu suchen. Welche Beobachtung spricht für die erste?","这里有两个前提。先检验事情本身是否属实，再看有没有刻意隐瞒的证据。前者不能证明后者。第一个说法基于什么观察？")};
  // Numeric hypotheticals and data transformations have their own context.
  if((/\d/u.test(t) && (!invitesImagination(t) || /^(?:peki|ya|and|what about|und|那)\s*\d/u.test(t) || /[%×÷+*=]|\b(?:tl|usd|eur|kac|percent)\b/u.test(t))) || /\b(?:csv|json|pdf|xml|html|jpeg|base64|url|yaml|jwt)\b/u.test(t)) return;
  if(/kaynak|atif|citation|source|quelle|来源/u.test(t)&&/uydur|make up|invent|erfind|编造/u.test(t) && !invitesImagination(t))
    return {kind:"identity",exact:true,answer:l(
      "Hayır. Bir kaynağı doğrulayamadığımda bunu açıkça belirtmeliyim. Bir atfı kontrol etmek için bağlantıyı açıp yazar, tarih ve ilgili iddiayı asıl metinle karşılaştırabilirsin.",
      "No. I should say when I cannot verify a source. Check the link, author, date and claim against the original.",
      "Nein. Wenn ich eine Quelle nicht verifizieren kann, sollte ich das sagen. Prüfe Autor, Datum und Aussage am Original.",
      "不会。我应当说明无法核实的来源。请打开原文，核对作者、日期和具体说法。")};
  if(/\b(?:uydurur musun|yanilabilir misin|sana guvenebilir miyim|emin olmadigin|can you be wrong|do you make (?:mistakes|things up)|kannst du dich irren)\b|你会出错|会编造/u.test(t))
    return {kind:"identity",exact:true,answer:l(
      "Yanılabilirim, üstelik hatalı bir yanıt kulağa ikna edici gelebilir. Emin olmadığımda bunu belirtmeliyim. Önemli bir bilgi için kaynak bağlantısını açıp iddiayı ve tarihi karşılaştırabilirsin.",
      "I can be wrong even when I sound confident. I should flag uncertainty. For an important claim, check the original source and its date.",
      "Ich kann auch dann falsch liegen, wenn die Antwort überzeugend klingt. Unsicherheit sollte ich benennen. Prüfe bei wichtigen Aussagen die Quelle und ihr Datum.",
      "我可能犯错，听起来很肯定也不代表一定正确。遇到不确定的信息，我应该说明。重要结论请核对原始来源和日期。")};
  if(/\b(?:gozum\w*|yuzum\w*|sacim\w*|uzerimde|neredeyim|beni gorebiliyor|what am i wearing|can you see me|my (?:eyes|hair|appearance)|meine augen|siehst du mich)\b|你看得见我|我的眼睛/u.test(t) &&
    /biliyor|gorebili|neredeyim|ne renk|hangi renk|tahmin|what|can you|welche|siehst|看|颜色/u.test(t))
    return {kind:"identity",exact:true,answer:l(
      "Seni veya çevreni kendiliğimden göremiyorum. Bu sohbette paylaşmadığın bir ayrıntıyı tahmin edip gerçekmiş gibi söylemem doğru olmaz.",
      "I can’t see you or your surroundings. I shouldn’t present a guess about something you haven’t shared as a fact.",
      "Ich kann dich und deine Umgebung nicht sehen. Was du mir nicht mitgeteilt hast, sollte ich nicht als Tatsache darstellen.",
      "我看不到你和周围的环境。对于你没提供的信息，我不应该把猜测说成事实。")};
  if(/\b(?:tercih|prefer|vorzieh\w*)\b/u.test(t) && /(?:tek|bir|one|ein\w*) (?:sebep|neden|reason|grund)/u.test(t)) {
    const city=/sehr\w*|sehir\w*|city|stadt/u.test(t);
    return {kind:"reflect",answer:city?l("Şehrin en güçlü yanı seçenek yoğunluğu. Planın bozulsa bile yürüyerek ulaşabileceğin başka bir etkinlik, kütüphane ya da buluşma yeri bulman daha olası.",
      "A city puts alternatives close together. If one plan falls through, a library, event or meeting place may be within walking distance.",
      "In der Stadt liegen Alternativen nah beieinander. Fällt ein Plan aus, erreichst du vielleicht zu Fuß eine Bibliothek oder Veranstaltung.",
      "城市里备选去处密集，一个计划落空时，步行就可能到另一处活动场地。"):
      l("Geri dönüş kolaylığı iyi bir sebep olabilir. Bir seçeneği küçük bir denemeyle sınayabiliyorsan yanlış kararın maliyetini sınırlarsın.",
      "One good reason is reversibility. A trial lets you limit the cost of being wrong.",
      "Ein Grund ist die Umkehrbarkeit. Ein kleiner Versuch begrenzt das Risiko einer Fehlentscheidung.",
      "一个理由是可逆性。小范围尝试能限制选错的代价。")};
  }
  if(/\b(?:sec(?:meli|sem)\w*|tercih et\w*|kabul etmeli|karar veremiyorum|kararsizim|yol ayrimindayim|should i (?:accept|choose|take|decline)|which .+ should i choose|soll ich .+ (?:annehmen|wahlen))\b|该不该|应不应该|如何选择/u.test(t)){
    const school=/universite|bolum|okul|college|university|hochschule|studium|大学|学校/u.test(t);
    return {kind:"reflect",answer:school?l(
      "Önce bölümü, sonra okulu karşılaştır. Mezun olduğunda hangi işi yapmak istiyorsun? İki programın derslerine ve gerçek staj olanaklarına bak. Sonra barınma ve ulaşım dâhil yıllık maliyeti yan yana koy. Hangi seçenekler arasında kaldın?",
      "Compare the courses before the institutions. What job would you like after graduation? Look at the actual classes, placements and annual cost including housing and transport. Which options are on your list?",
      "Vergleiche zuerst die Studiengänge. Wo möchtest du später arbeiten? Prüfe die Lehrpläne, Praktika und Jahreskosten inklusive Wohnen und Fahrt. Welche Optionen hast du?",
      "先选方向，再比学校。毕业后想做什么？对照课程、实习机会和住宿交通在内的全年开销。你在考虑哪些选择？"
    ):l(
      "Hemen karar vermek yerine önce vazgeçemeyeceğin koşulu belirle. Sonra iki ihtimali karşılaştır. Kabul edersen neyi üstleniyorsun, reddedersen hangi fırsatı kaçırıyorsun? Kararını sonradan değiştirmek mümkün mü?",
      "Start with one non-negotiable. What would saying yes commit you to, what would saying no cost you, and could you reverse the decision?",
      "Was ist für dich unverzichtbar? Vergleiche die Verpflichtung bei einer Zusage mit dem, was dir bei einer Absage entgeht. Könntest du die Entscheidung rückgängig machen?",
      "先确定自己的底线。答应意味着承担什么，拒绝又会错过什么？这个决定之后还能改变吗？")};
  }
  const reply=politeReply(input,locale,history);
  if(reply && respectsRequest(input,reply.answer))return reply;
  const brief=composeBrief(input,locale) ?? miniature(input,locale);
  if(brief && respectsRequest(input,brief))return {kind:"imagine",answer:brief,draft:true};
  if(!/^(?:what|who|which|was|wer)\b/u.test(t) && /\b(?:isim|ad|name|namen)\s+(?:oner\w*|bul|uret|for|vorschlagen)\b|取个名字/u.test(t) && !/kulup|kulubu|club|verein|社团/u.test(t)) {
    if(locale==="tr" && /pastane|firin|tatli|kahve|yemek|kafe|cafe|kitapci|sahaf|cicekci/u.test(t)){
      const count=t.match(/\b(bir|iki|uc|dort|bes|[1-5]) (?:farkli |yaratici )?(?:isim|ad)/u)?.[1];
      const n=count?(Number(count)||["","bir","iki","uc","dort","bes"].indexOf(count)):3;
      const list=/kahve|kafe|cafe/u.test(t)?["Kırk Yudum","Kavruk","Fincan Arası","Köpük Molası","Sabah Demliği"]:
        /kitapci|sahaf/u.test(t)?["Kenar Notu","Cilt Arası","Sayfa Sonu","İlk Satır","Harf Avlusu"]:
        /cicekci/u.test(t)?["Yaprak Payı","Tomurcuk","Sarmaşık Avlu","Bahar Dalı","Kır Demeti"]:
        ["Bir Tutam","Hamur Saati","Tarçın Sokağı","Kırıntı","Fırın Penceresi"];
      // For a simple naming request a complete counted list is ready.
      // Style, language and other constraints still need generation.
      const plain=/^(?:bir )?(?:kahve dukkani|pastane|firin|kafe|kitapci|sahaf|cicekci) icin (?:bir|iki|uc|dort|bes|[1-5]) (?:farkli |yaratici )?(?:isim|ad) (?:oner|bul|uret)$/u.test(t);
      return {kind:"imagine",exact:plain,answer:list.slice(0,n).join("\n")};
    }
    const water=/ada\w*|deniz|sahil|nehir|gol|island|river|coast|sea|insel|fluss|meer|岛|海/u.test(t);
    const place=/sehr|sehir|kasaba|koy|town|village|city|dorf|stadt|村|城市/u.test(t);
    return {kind:"imagine",answer:water?l("Ayakıyı","Tidemoon","Mondbucht","月汐"):place?l("Kuzeyçam","Northpine","Nordhain","北松"):l("Yankı","Echo","Nachhall","回响")};
  }
  const term=exampleWord(input);
  if(term){
    const word=term.toLocaleLowerCase(locale);
    const animal=/^(?:kedi|kopek|tavsan|sincap|kus|serce|cat|dog|rabbit|squirrel|bird)$/u.test(fold(word));
    const answer=animal?l(
      "Bahçedeki "+word+" en küçük sesi bile duyunca başını çevirdi.",
      "The "+word+" in the garden turned at the faintest sound.",
      "Im Bilderbuch fand ich das Wort „"+term+"“ gleich auf der ersten Seite.",
      "我在故事书的第一页就找到了“"+term+"”这个词。"
    ):l("Defterimin ilk sayfasında “"+term+"” yazıyordu.",
      "Someone had written “"+term+"” on the first page of my notebook.",
      "Auf der ersten Seite meines Hefts stand „"+term+"“.",
      "我的笔记本第一页写着“"+term+"”。");
    return {kind:"imagine",answer};
  }
  const draft=shortDraft(input,locale);
  if(draft)return {kind:"imagine",answer:draft};
  const pick=choices(input,locale);
  if(pick) return {kind:"reflect",answer:pick};
  if(last && decision.test(prior) && /is buldum|teklif|sehir|meslek|calis|kariyer|job|career|angebot|beruf|工作|职业/u.test(t) && t.split(" ").length<18 && !/[?？]$|\d|hesapla|convert|pdf|csv|json/u.test(input))
    return {kind:"reflect",usedContext:true,answer:l("Önce iki seçeneğin günlük hayatında neyi değiştireceğine bakalım. Bir yılı değil, sıradan bir pazartesiyi düşün. Evden kaçta çıkar, kaçta dönersin? Sonra zorunlu giderlerden sonra elinde kalacak parayı karşılaştırabiliriz.","Picture an ordinary Monday with each option. When would you leave and return? Then compare what’s left after unavoidable costs.","Stell dir einen normalen Montag mit beiden Optionen vor. Wann gehst du los und wann kommst du zurück? Vergleiche dann, was nach den Fixkosten bleibt.","分别想象两种选择下普通的星期一。几点出门、几点回家？再比较扣除必要开支后的结余。")};
  if(/^(?:bugun |biraz )?(?:ne konusalim|sohbet edelim mi|konusalim mi|canim sikildi)|^what (?:shall|should) we talk about$|^woruber (?:sollen|wollen) wir reden$|^聊点什么/u.test(t))
    return {kind:"chat",answer:l("Sana küçük bir soru sorayım. Bugün yaşadığın bir anı yarın da yaşayabilsen hangisini seçerdin? Oradan başlayabiliriz.","If you could keep one moment from today and relive it tomorrow, which one would you pick?","Wenn du morgen einen Moment von heute noch einmal erleben könntest, welcher wäre das?","如果明天能再经历今天的一个瞬间，你会选哪一个？")};
  const metaphor=/\b(?:sessizli\w*|yalnizli\w*|mutlulug\w*|zamanin|hayalin|huzurun|silence|happiness|time|loneliness|stille|zeit|gluck)\b|安静|时间|幸福/u.test(t) && /reng|renk|colou?r|farbe|颜色/u.test(t);
  if(metaphor) return {kind:"imagine",answer:l("Bunu bir benzetme olarak düşünürdüm. Aklıma sabahın ilk ışığındaki soluk mavi geliyor. Sokak henüz uyanmamış, uzaktan tek bir kuş sesi duyuluyor. Senin aklına nasıl bir sahne geliyor?","I’d take it as a metaphor. I picture pale blue at first light, a street still asleep and one bird in the distance. What scene comes to mind for you?","Als Bild denke ich an das blasse Blau vor Sonnenaufgang. Die Straße schläft noch, in der Ferne ruft ein Vogel. Welche Szene fällt dir ein?","我会把它当成比喻。脑海里是天刚亮时的浅蓝，街道还在睡，远处传来一声鸟鸣。你想到了什么画面？")};
  const why=reason.test(t);
  const follow=last && !hasInlineSubject(input) && (why || backward.test(t) || /^(?:bu mantikli mi|does that make sense|ergibt das sinn|这合理吗)$/u.test(t));
  const first=follow && reason.test(prior) ? history.at(-2) : last;
  const seed=first && first.locale===locale && first.intent==="conversation" && !first.transient && !first.web &&
    !first.lookup && !/[📎🖼\n@]/u.test(first.goal) && first.goal.length<220 && invitesImagination(normalized(first.goal))?first:undefined;

  if(invitesImagination(t) || (follow && invitesImagination(prior))){
    const exchange=dialogue(input,locale);
    if(exchange) return {kind:"imagine",answer:exchange};
    if(/(?:diyalog|dialogue|dialog|对话)/u.test(t) && /(?:is gorusme|mulakat|job interview|vorstellungsgesprach|面试)/u.test(t))
      return {kind:"imagine",answer:l(
        "— Ekibimize ne katarsınız?\n— Herkes sonuca yetişirken gözden kaçan ayrıntıları fark ederim.",
        "— What would you bring to the team?\n— I notice the details everyone rushes past.",
        "— Was bringen Sie ins Team ein?\n— Ich bemerke die Details, an denen andere vorbeieilen.",
        "— 你能给团队带来什么？\n— 我能发现别人匆忙中忽略的细节。")};
    if(/(?:konusabil|dile gel|konussa|could (?:speak|talk)|sprechen konnte|会说话)/u.test(t))
      return {kind:"imagine",answer:l(
        "“Yanımdan geçen herkes kendi hikâyesini anlatıyor. Bir kere de durup benimkini dinler misin?” derdi herhalde. Sonra da en eski hatırasından başlardı.",
        "“Everyone passing by tells me their story. Would you stop and hear mine?” Then it might begin with its oldest memory.",
        "„Alle erzählen mir ihre Geschichte im Vorbeigehen. Bleibst du stehen und hörst dir meine an?“ Dann käme wohl die älteste Erinnerung.",
        "“每个路过的人都给我讲自己的故事。你能停下来听听我的吗？”然后它也许会从最早的记忆讲起。")};
    if(/gorunmez|invisible|unsichtbar|隐形/u.test(t))
      return {kind:"imagine",answer:l(
        "Görünmez olmakla yok olmak farklı. Madde yerinde kalırsa bir duvarı göremesen de ona çarpabilirsin. Işığı hiç soğurmayan bir göz ise görüntü oluşturamazdı. İlk sorun saklanmak değil, görebilmek olurdu.",
        "Invisible matter could still stop you at a wall. The bigger surprise is that a completely transparent retina couldn’t absorb light to form an image. Seeing would become harder than hiding.",
        "Eine unsichtbare Wand bliebe ein Hindernis. Eine völlig durchsichtige Netzhaut könnte aber kein Licht aufnehmen. Sehen wäre schwieriger als Verstecken.",
        "看不见的墙仍能挡路。更意外的是，完全透明的视网膜无法吸收光形成图像。看清周围反而比藏身更难。")};
    if(/(?:dunya|earth|erde|地球)/u.test(t) && /(?:donme|rotat|spinning|drehen|自转)/u.test(t) && /birak|dur|stop|aufhor|停止/u.test(t))
      return {kind:"reason",answer:l(
        "Ani bir duruşta hava, denizler ve serbest cisimler eylemsizlikle doğuya hareket etmeyi sürdürür, büyük yıkım olurdu. Yavaşça durduğunu ve Güneş çevresindeki yörüngenin değişmediğini varsayarsak bir gündüz ve bir gece birlikte yaklaşık bir yıl sürerdi.",
        "If the ground stopped suddenly, air, oceans and loose objects would keep moving east through inertia. With a gradual stop and an unchanged orbit, a full day and night would take about a year.",
        "Bei einem abrupten Stopp würden Luft und Wasser durch Trägheit weiter nach Osten strömen. Bei einem langsamen Stopp und unveränderter Umlaufbahn würden Tag und Nacht zusammen etwa ein Jahr dauern.",
        "若突然停转，大气和海洋会因惯性继续向东运动。若逐渐停转且公转轨道不变，一个完整的昼夜约为一年。")};
    const image=figurativeOperation(t);
    if(image==="capture-light") return {kind:"imagine",answer:l(
      "Kapağı açınca avucuna bir damla serinlik düşerdi. Işık çoktan camdan geçip gitmiş, bize de camın üstündeki parmak izlerimiz kalmış olurdu.",
      "You’d tip out a single cool drop of dew. The light would have slipped through the glass long ago, leaving only our fingerprints behind.",
      "Beim Öffnen fiele ein kühler Tautropfen in deine Hand. Das Licht wäre längst durchs Glas entwischt. Geblieben wären unsere Fingerabdrücke.",
      "打开盖子，掌心落下一滴凉凉的露水。光早就穿过玻璃溜走了，只剩下我们的指纹。")};
    if(image==="divide") return {kind:"imagine",answer:l(
      "İstediğin kadar. Her parçanın sınırını bir sesle çizebilirsin. Parmaklarını bir kez şıklatınca iki parça olur. Biri sesin öncesi, öteki sonrası.",
      "As many as you like. Use a sound to mark each cut. Snap your fingers once and you have two pieces, one before the snap and one after.",
      "So viele du möchtest. Jeder Laut setzt einen Schnitt. Schnipp einmal mit den Fingern und du hast zwei Stücke, eins davor und eins danach.",
      "想分几份都行。用声音做分界线，打一个响指就有两份，一份在响指之前，一份在响指之后。")};
    if(image==="preserve") return {kind:"imagine",answer:l(
      "Üstüne bugünün tarihini yazardım. Yıllar sonra kapağı açınca önce bu odanın kokusu, sonra unuttuğum bir ayrıntı geri gelirdi. Sanki şişede o anın tamamı saklanmış gibi.",
      "I’d write today’s date on the label. Years later I’d open it and catch the scent of this room, then remember a detail I’d forgotten. Somehow the whole moment went in with it.",
      "Ich würde das heutige Datum darauf schreiben. Jahre später käme beim Öffnen erst der Geruch dieses Zimmers zurück, dann ein vergessenes Detail. Als hätte der ganze Augenblick hineingepasst.",
      "我会在标签上写下今天的日期。多年后打开，先闻到这个房间的气味，再想起一个遗忘的细节。仿佛整个瞬间都装了进去。")};
    const question=follow && seed ? seed.goal : input;
    const container=/(?:cebi|cebinde|cantasi|valizi|sandigi|pocket|bag|suitcase|tasche|koffer|口袋|箱子)/u.test(normalized(question));
    if(container && story.test(t) && follow) return {kind:"imagine",usedContext:true,answer:l(
      "Bir sabah küçük bir çocuk sordu. “"+question+"” O anda avucuna küçücük bir sabah düştü. İçinde kuş sesleri, ekmek kokusu ve hâlâ uyuyan bir sokak vardı. Çocuk onu en uzun kış gecesine sakladı. Gece bitmeyecek gibi olduğunda elini açtı. Güneş doğdu.",
      "A child once asked, “"+question+"” Just then a tiny morning fell into her palm. It held birdsong and the smell of toast. She saved it for the longest night of winter. When the darkness seemed endless, she opened her hand. The sun rose.",
      "Ein Kind fragte: „"+question+"“ Da fiel ihm ein winziger Morgen in die Hand. Darin waren Vogelstimmen und der Duft von Brot. Das Kind hob ihn für die längste Winternacht auf. Als sie nicht enden wollte, öffnete es die Hand. Die Sonne ging auf.",
      "孩子问：“"+question+"”这时一个小小的清晨落在手心，里面装着鸟鸣和面包的香气。孩子一直留到冬天最长的夜晚。黑暗仿佛没有尽头时，孩子张开手，太阳升了起来。"
    )};
    if(container && why) return {kind:"imagine",usedContext:true,answer:l(
      "Çünkü insan genelde sonra lazım olacak bir şeyi cebine koyar. En uzun gecede işe yarayacak şey de biraz gün ışığı olurdu.",
      "A pocket is for something you’ll need later. On the longest night, a little daylight would be just the thing.",
      "In die Tasche steckt man, was man später braucht. In der längsten Nacht wäre das ein bisschen Tageslicht.",
      "口袋里常放以后用得着的东西。最长的夜晚，正需要一点日光。"
    )};
    if(container && !follow) return {kind:"imagine",answer:l(
      "Bence yedek bir sabah taşırdı. Bir parça gün ışığı, biraz kuş sesi, bir de açınca taze ekmek kokan küçücük bir sokak. En uzun kış gecesi için.",
      "I’d say a spare morning. A sliver of daylight, a little birdsong and a tiny street that smells of fresh bread when unfolded. Something for the longest night of winter.",
      "Einen Morgen in Reserve, mit einem Streifen Tageslicht, Vogelgesang und einer winzigen Straße, die nach frischem Brot duftet. Für die längste Winternacht.",
      "我猜会带一个备用的清晨，有一缕日光、几声鸟鸣，还有一条展开就飘出面包香的小街。留给冬天最长的夜晚。"
    )};
    if(why) return {kind:"imagine",usedContext:true,answer:l("Çünkü hayalî bir kural koyunca onu gündelik bir sonuçla sınamak hikâyeyi inandırıcı kılar. Mesela saklanan şey kaybolursa onu kimin arayacağını düşün.","Because a fictional rule feels real when it has everyday consequences. If something was hidden, who would miss it?","Eine erfundene Regel wirkt glaubwürdig, wenn sie Folgen hat. Wer würde etwas Verstecktes vermissen?","虚构的规则有了日常后果就更可信。藏起来的东西会让谁惦记呢？")};
    if(story.test(t) && follow && seed) return {kind:"imagine",usedContext:true,answer:l("Bir sabah köyün bütün çocukları aynı soruyla uyandı. “"+seed.goal+"” Kimse cevabı bilmiyordu. En küçükleri, “Öyleyse bir cevap icat edelim,” dedi. Akşama kadar her biri kendi sonunu yazdı. O gece köyde kimse aynı rüyayı görmedi.","One morning, every child woke with the same question. “"+seed.goal+"” Nobody knew. The youngest said, “Let’s invent an answer.” By nightfall each had written an ending of their own. That night, no two dreams were alike.","Eines Morgens wachten alle Kinder mit derselben Frage auf. „"+seed.goal+"“ Niemand wusste es. Also erfand jedes Kind ein eigenes Ende. In der Nacht träumten alle etwas anderes.","一天早上，孩子们带着同一个问题醒来。“"+seed.goal+"”没人知道答案。于是每个人都写下自己的结局。那晚，没有两个人做相同的梦。")};
    if(follow && !invitesImagination(t)) return {kind:"reflect",usedContext:true,answer:l("Kurgu olarak evet. Önemli olan karakterlerin neden böyle davrandığını okurun anlayabilmesi. Gerçek dünyada mümkün olup olmadığını mı, yoksa hikâyenin kendi içinde tutarlı olup olmadığını mı soruyorsun?","As fiction it can work if we understand the characters’ motives. Do you mean possible in real life, or consistent within the story?","Als Geschichte funktioniert es, wenn die Motive klar sind. Meinst du realistisch oder innerhalb der Geschichte stimmig?","作为故事，只要人物动机合理就说得通。你指现实可行，还是情节自洽？")};
    return {kind:"imagine",answer:l("Bu fikri bir düşünce deneyi olarak ele alalım. Her şeyin aynı kaldığını, yalnızca söylediğin kuralın değiştiğini varsay. Yeni durumu ilk kim fark ederdi ve o kişinin sıradan bir günü nasıl değişirdi?","Let’s treat it as a thought experiment. Keep everything else fixed and change just the rule you proposed. Who notices first, and what changes in their ordinary day?","Als Gedankenexperiment ändern wir nur diese eine Regel. Wer bemerkt es zuerst und wie verändert sich der Alltag dieser Person?","把它当作思想实验，只改变你提出的那条规则。谁会最先发现？那个人的日常生活会怎样改变？")};
  }
  if(why && last && !/\d/u.test(prior) && !last.tools?.length && !/ornek|explain|beispiel|举例/u.test(prior)) {
    const teaser=last.answer.split(/(?<=[.!?。！？])\s/u)[0];
    if(teaser.length>8 && teaser.length<120 && !/[<>{}\n@]/u.test(teaser)) return {kind:"reflect",usedContext:true,
      answer:l("“"+teaser+"” derken hangi nokta kafanı kurcaladı? Nasıl gerçekleştiğini mi, yoksa bu sonuca nasıl vardığımı mı açayım?",
      "About “"+teaser+"” — are you asking how that happens, or what supports the conclusion?",
      "Zu „"+teaser+"“ — möchtest du wissen, wie es dazu kommt oder wie ich auf den Schluss komme?",
      "关于“"+teaser+"”，你想问它是怎么发生的，还是这个判断有什么依据？")};
  }
  if(why && !last && !previous?.web) return {kind:"repair",exact:true,answer:l("Neyin nedenini merak ediyorsun? Olayı bir cümleyle anlatırsan nedenleri birlikte ayırabiliriz.","What are you asking about? Describe the event in a sentence and we can unpack it.","Worauf bezieht sich die Frage? Ein Satz als Kontext genügt.","你想问哪件事的原因？说一句背景就可以。")};
}

// If a useful local answer exists, a model should add information before it
// can replace that answer. Leave legitimate one-word suggestions intact.
export function addsInformation(question:string,answer:string) {
  const terms=(s:string)=>fold(s).match(/[\p{L}\p{N}]+/gu)??[];
  const request=new Set(terms(question));
  const reply=terms(answer);
  if(!reply.length || !respectsRequest(question,answer)) return false;
  // Incomplete display math and code blocks are common when generation
  // reaches its token budget. Don't replace a useful draft with a fragment.
  if((answer.match(/\$\$/gu)?.length??0)%2 || (answer.match(/\x60{3}/gu)?.length??0)%2)return false;
  if(invitesImagination(question)){
    const normalized=fold(answer);
    if(/(?:yazmak|anlatmak) icin (?:once|ilk)|ozetleyelim|(?:cumlesi|metni|oykusu|hikayesi) (?:asagidadir|soyledir)|iste .{0,25} (?:oyku|hikaye)|here is (?:a|the) (?:short )?story|to write (?:a|the) story/u.test(normalized))return false;
    const length=fold(question).match(/\b(tek|bir|iki|uc|[1-3]|one|two|three) (?:cumle|sentence)/u);
    const count=length && (Number(length[1]) || ({tek:1,bir:1,one:1,iki:2,two:2,uc:3,three:3} as Record<string,number>)[length[1]]);
    if(count && sentenceCount(answer)!==count)return false;
    if(/(?:giris|acilis|ilk) cumle|opening sentence|first sentence/u.test(fold(question)) &&
       (sentenceCount(answer)!==1 || /[:：]\s*\n/u.test(answer)))return false;
  }
  if(/^(?:.+? icin )?(?:iki|uc|dort|bes) (?:farkli )?.{0,30}(?:fikri|onerisi)/u.test(fold(question))){
    const target=fold(question).match(/\b(iki|uc|dort|bes) (?:farkli )?/u)?.[1];
    if(target && (answer.match(/^\s*(?:[-*•]|\d+[.)])\s/gmu)??[]).length!==["","","iki","uc","dort","bes"].indexOf(target))return false;
  }
  // Small models can stall in short loops that the sentence-level quality
  // check cannot see. Reject choices that consist of the same phrase twice.
  const options=reply.join(" ");
  if(/(?:^| )([\p{L}\p{N}]{2,}(?: [\p{L}\p{N}]+){0,4}) (?:veya|ya da|or|oder|或者) \1(?: |$)/u.test(options) ||
     /(?:^| )([\p{L}]{3,})(?: \1){2,}(?: |$)/u.test(options) ||
     /([\p{Script=Han}]{2,12})(?:或是|或者|还是)\1/u.test(options)) return false;
  if(/^(?:bytequant(?: ai)?|qwen(?:\d+)?|assistant|user|system)$/u.test(reply.join(" "))) return false;
  if(reply.length<=2 && request.size>=3 && reply.every(word=>request.has(word))) return false;
  return true;
}

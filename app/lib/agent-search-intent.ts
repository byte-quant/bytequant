import { understandQuestion } from "./agent-language";
import { fold } from "./search-text";
import type { Locale } from "./site";

export type SearchDecision = {
  kind:"explicit"|"unknown"|"private"|"clarify"|"live";
  topic:string;
};

// Only a deliberate command may initiate search in command mode. Don't infer
// consent from a site example, an uploaded document, or an earlier message.
const command = /(?:^|\s)(?:arastir(?:ir misin|abilir misin)?|arastirma yap|internette ara|internetten (?:bak|bul|ara)|webde ara|kaynaklariyla acikla|search (?:the )?(?:web|internet|online)(?: for)?|look up|recherchiere|suche (?:im (?:netz|internet|web)|online)(?: nach)?)(?=$|[\s,:.!?])|(?:联网搜索|上网查(?:一下)?|网上搜(?:索)?|联网查(?:询)?|搜索|查资料|研究一下)/u;
const researchStart=/^(?:(?:please|can you|could you|please can you)\s+)*research(?=$|[\s,:!?])/u;
const negative = /(?:arama yapma|arastirma(?: yapma)?$|arastirma istemiyorum|arama istemiyorum|(?:webde|internette|internetten) (?:arama|arastirma)(?! yap(?:\s|$))|internetsiz|cevrimdisi|web kullanma|offline|don['’]t|do not (?:search|research|browse)|without (?:web|search)|nicht (?:suchen|recherchieren)|ohne internet|不要|不联网|别搜)/u;
const personal = /\b(?:ben|benim|bende|bana ait|(?:adresim|annem|babam|arkadasim|ailem|gozum|cocugum|esim|kardesim|sevgilim|evcil hayvanim|banka hesabim|sifrem|telefonum|hesabim|hastaligim|dosyam|kimligim|numaram|ilacim|evim|adim|ismim|soyadim|kilom|boyum|yag oranim|agirligim|muayenem|randevum|sagligim|sonuclarim|e postam|adresin|merkezim|kartim|epostam|parolam|ibanim|konumum|maasim|telefon numarasi|adresini|numarani|hastayim)[a-z]*|ssn|private|secret|token|password|passwort|parola|sifre|iban|tc kimlik|api key|my|mine|i|i['’]m|we|our|ich|mich|mein(?:e|er|en|em)?|unser|geburtsdatum|kredi karti|patient|diagnosis)\b|我|密码|住址|电话|身份证|个人信息|私密|账户|病历/u;
const context = /^(?:bunu|onu|sunu|yukaridaki|bu (?:dosya|metin|tablo|gorsel|veri|konu(?:yu|da)?)|it|this|that|these|the (?:last|previous)|das|dies|dazu|daruber|vorige|这个|上述|它|之前的|刚才的)(?:\s|$|[一-龥])/u;

// Check the original message before extracting a public topic. Never rewrite
// the user's input or send normalized credentials to a provider.
export function containsCredentials(text: string) {
  const normalized = fold(text.normalize("NFKC").replace(/\p{Cf}/gu, ""));
  return /\b(?:pin(?:im|imi|in)?|otp|sifrem\w*|parolam\w*|(?:giris|onay|dogrulama|guvenlik|kurtarma) kod\w*|(?:verification|recovery|access|login|security|one[ -]time) (?:code|passcode|password)|password|passcode|passwort\w*|zugangscode|bestatigungscode|einmalcode|anmeldecode|api[ -]?(?:key|anahtari\w*)|bearer)\b|验证码|校验码|密码|口令|密钥|恢复码|登入码|登录码/u.test(normalized);
}

// Do not keep contact details, access tokens or payment identifiers in tab history.
export function hasPrivateDetails(text: string) {
  const value = text.normalize("NFKC").replace(/\p{Cf}/gu, "");
  return value.includes("@") || /(?:\p{Nd}[ ().+-]*){10}|\b[A-Z]{2}\d{2}(?: ?[A-Z\d]){11,30}\b|(?:[?&]|\b)(?:token|api[_-]?key|session|secret|access_token|authorization)\s*[:=]\s*\S|-----BEGIN [A-Z ]*PRIVATE KEY-----/iu.test(value);
}

export function safeKeywords(text:string) {
  if (text.length > 150 || containsCredentials(text) || hasPrivateDetails(text)) return false;
  text = text.normalize("NFKC").replace(/\p{Cf}/gu, "");

  // A Turkish apostrophe suffix on a word isn't the English pronoun "I".
  const t=fold(text).replace(/(\p{L})['’]i(?=\s+(?:karsilastir|kiyasla))/gu,"$1");
  return !personal.test(t) && !/[\r\n@\\/{}[\]<>`=:;_|#]|https?|www\.|\w\.\w|(?:\p{Nd}[\s().+-]*){6}|[\p{Script=Latin}\d-]{30,}|(?:^|\s)[A-Z]{2}\d{2}\s*\d{3}/u.test(text)
    && !/\b(?:password|api[ -]?key|bearer|auth|secret|key|otp|e-?mail|email|telefon|address|adres|mahalle|sokak|mah\.|tel|mobile|kundennummer|strasse|diagnose|hastaliklarim|tahlil|cv|resume|passport)\b/u.test(t);
}

// Drop audience and length instructions from public explanation queries.
// Only the subject of the current message can be returned. The full request
// still has to pass the same privacy checks as every other automatic search.
export function explanationSubject(text:string){
  const cleaned=text.trim().replace(/[?.!。！？]+$/u,"").trim();
  const patterns=[
    /^(.+?)\s+(?:(?:hiç\s+)?(?:görmemiş|duymamış|bilmeyen|tanımayan)\s+birine\s+(?:onu\s+)?)?(?:tek|bir|iki|kısa bir)\s+cümle(?:yle|de)\s+(?:anlat|açıkla|özetle)$/iu,
    /^(?:describe|explain)\s+(.+?)\s+in (?:one|a|two) (?:short )?sentences?$/iu,
    /^(?:beschreibe|erkläre)\s+(.+?)\s+in (?:einem satz|zwei sätzen)$/iu,
    /^用一两?句话(?:解释|描述|介绍)(.+)$/u
  ];
  for(const pattern of patterns) {
    const subject=cleaned.match(pattern)?.[1]?.trim();
    if(subject && subject.length<=65 && subject.split(/\s+/u).length<=6 &&
       !/["“”‘’$%+?!]|\b(?:daha once|gonderdigim|yazdigim|verdigim|previous|earlier|vorher)\b|刚才|上次/u.test(fold(subject)))
      return subject;
  }
}

// Strip command frames without transliterating the term sent to the search
// provider. In particular, preserve Turkish and German proper names.
export function searchTopic(text:string) {
  return (explanationSubject(text) ?? text).trim().normalize("NFC")
    .replace(/^[\s:,.!?，。！？：]+|[\s:,.!?，。！？：]+$/gu,"")
    .replace(/^(?:(?:(?:lütfen|lutfen|bana|please|can you|could you|bitte|kannst du)\s+|请帮我|请|帮我|请问))+/iu,"")
    .replace(/^(?:[iİı]nternet üzerinden|[iİı]nternet(?:ten|te)?|web(?:den|de)?|online|on the web)\s+/iu,"")
    .replace(/^(?:ara[şs]t[ıi]r(?:ma yap|ır mısın|abilir misin)?|ara|bak|bul|research|search (?:the )?(?:web|internet|online)(?: for)?|look up|recherchiere(?: (?:online|im (?:netz|internet|web)))?(?: zu| über)?|suche (?:im (?:netz|internet|web)|online)(?: nach)?)(?=[\s:,.]|$)[\s:,.]*/iu,"")
    .replace(/^(?:联网搜索|上网查(?:一下)?|网上搜(?:索)?|联网查(?:询)?|搜索|查资料|研究一下|什么是|介绍一下)/u,"")
    .replace(/(?:[，, ]*(?:ve (?:bana )?|and |und |并|然后)?(?:özetle|ozetle|anlat|açıkla|özet çıkar|kaynak göster|summari[sz]e(?: it)?|explain it|fasse (?:es )?zusammen|总结(?:一下)?|解释一下))$/iu,"")
    .replace(/(?:^|\s)(?:(?:hakkında|konusunda|konusunu|ile ilgili|hakkinda)\s+)?(?:(?:[iİ]nternetten|webden|webde|[iİ]nternette)\s+)?(?:ara[şs]t[ıi]r(?:ır mısın|abilir misin)?|araştırma yap|ara|bak|bul|kaynaklarıyla açıkla)$/iu,"")
    .replace(/[\s?!,。！？.]+$/u,"")
    .replace(/^(?:(?:ve )?(?:bana )?özetle|and summari[sz]e|the|about|konu|关于)(?:\s+|$)/iu,"")
    .replace(/^(?:(?:scientific |academic |research |scholarly )?(?:papers|studies|articles) (?:about|on)|(?:wissenschaftliche )?(?:studien|fachartikel) (?:über|zu))\s+/iu,"")
    .replace(/\s+(?:(?:hakkında|konusunda|ile ilgili) )?(?:(?:bilimsel|akademik) )?(?:makale(?:ler)?[iı]?|yayınlar)$/iu,"")
    .replace(/(?:的)?(?:学术论文|学术文献|研究论文)$/u,"")
    .replace(/\s+(?:kaç yaşında öldü|hangi yıl öldü|ne zaman öldü)$/iu,"")
    .replace(/\s+(?:neden|nasıl|niçin)\s+(?:olur|oluyor|oluşur|meydana gelir|gerçekleşir|ortaya çıkar)$/iu,"")
    .replace(/^(?:neden|nasıl|nas[ıi]l oluyor da)\s+(.+?)\s+(?:oluşur|meydana gelir|gerçekleşir|çalışır|ortaya çıkar)$/iu,"$1")
    .replace(/^(?:why|how) (?:does|do) (?:the |an? )?(.+?) (?:form|occur|happen|work|appear)$/iu,"$1")
    .replace(/^(?:warum|wie) (?:entsteht|entstehen|funktioniert|erscheint) (?:ein |eine |der |die |das )?(.+)$/iu,"$1")
    .replace(/^(?:为什么会出现|为什么会有|如何形成)(.+)$/u,"$1")
    .replace(/^(?:who wrote|wer schrieb|in welchem land liegt|which country is)\s+/iu,"")
    .replace(/^(?:(?:what (?:is|are|was)|who (?:is|was)|where is|how (?:does|do|is|are)|what's|tell me about|explain|was (?:ist|sind)|wer (?:ist|war)|wie funktioniert|wie entsteht|wo liegt|erkläre)\s+(?:(?:the|an?|ein|eine|der|die|das)\s+)?)/iu,"")
    .replace(/\s+(?:hakkında\s+)?(?:(?:kısaca|biraz)\s+)?(?:anlatabilir|açıklayabilir|bilgi verebilir)\s+misin$/iu,"")
    .replace(/\s+(?:nedir|kimdir|kimdi|ne demek|ne zaman doğdu|ne zaman öldü|ne zaman kuruldu|nerede doğdu|nerededir|nasıl çalışır|ne işe yarar|nasıl yapılır|doğum tarihi|ölüm tarihi|hakkında (?:bilgi(?: ver| verir misin)?|ne biliyorsun)|nasıl oluşur|neden oluşur|nasıl meydana gelir|nasıl gerçekleşir|nerede|anlatır mısın|açıklar mısın|work|formed|produced|born|founded|geboren|located|gestorben|died|gegründet)$/iu,"")
    .replace(/\s+(?:(?:(?:romanını|romanının|kitabını|kitabının|eserini|eserinin) )?(?:kim yazdı|yazarı kim(?:dir)?)|hangi ülkede(?:dir)?|located in)$/iu,"")
    .replace(/(?:是如何形成的|是怎么形成的|怎么形成|是什么|是谁|有哪些|如何工作|的资料|有什么作用|是怎么回事)$/u,"")
    .replace(/^(?:(?:when|where) (?:was|did)|(?:wann|wo) (?:wurde|ist)|author of|autor von|population of|capital of|atomic number of|einwohnerzahl von|hauptstadt von|ordnungszahl von)\s+/iu,"")
    .replace(/\s+(?:nüfusu|başkenti|atom numarası|kuruluş tarihi)(?: ne kadar| kaç| kaçtır| neresi| neresidir| nedir)?$/iu,"")
    .replace(/(?:的作者|在哪个国家|的人口|的首都|人口是多少|在哪里出生|的原子序数|什么时候出生|出生日期)$/u,"")
    .replace(/(ları|leri)n[ıi]$/iu,"$1")
    .replace(/(jisi|jileri|ması|mesi|sı|si)n[ıi]$/iu,"$1")
    .replace(/['’](?:y?[ıiuü]|n?[ıiuü]n)$/iu,"").trim();
}

// Only a pair of short public noun phrases is eligible. Never split
// documents, URLs, numerical operations or a personal decision into queries.
export function comparisonSubjects(input:string):[string,string]|undefined {
  if(!safeKeywords(input) || input.length>120 || negative.test(fold(input))) return;
  const t=input.trim().replace(/[.?!。！？]+$/u,"");
  const pair=t.match(/^(.+?)\s+(?:ile|ve)\s+(.+?)(?:['’]y?[ıiuü])?\s+(?:arasındaki fark(?:lar)?(?: ne(?:dir|lerdir)?)?|farkı ne(?:dir)?|karşılaştır(?:ır mısın)?)$/iu)
    ??t.match(/^(?:(?:what(?:'s| is| are) )?(?:the )?differences? between|compare)\s+(.+?)\s+(?:and|with|to)\s+(.+)$/iu)
    ??t.match(/^(?:(?:was ist der )?unterschied zwischen|vergleiche)\s+(.+?)\s+(?:und|mit)\s+(.+)$/iu)
    ??t.match(/^(?:比较)?(.+?)(?:和|与)(.+?)(?:的区别是什么|有什么区别|的区别)$/u)
    ??t.match(/^比较(.+?)(?:和|与)(.+)$/u)
    ??t.match(/^(.+?)\s+vs\.?\s+(.+)$/iu);
  if(!pair || fold(pair[1])===fold(pair[2])) return;
  const valid=(v:string)=>/^[\p{L}\p{M}][\p{L}\p{M} \d-]{0,45}$/u.test(v) && v.split(/\s+/u).length<=5 &&
    safeKeywords(v) && !context.test(fold(v)) && !/\b(?:bu|sunu|bunu|kendi|me|you|diese|bunlar|bizim|ayni|those|other|dosya\w*)\b|这个|之前/u.test(fold(v));
  return valid(pair[1]) && valid(pair[2])?[pair[1].trim(),pair[2].trim()]:undefined;
}

export function requestsPapers(text:string) {
  return /(?:\b(?:makale(?:ler)?i?|bilimsel yayinlar)$|^(?:(?:academic |scientific |research |scholarly )?(?:papers|studies|articles) (?:about|on)|(?:wissenschaftliche )?(?:studien|fachartikel) (?:uber|zu))\s|学术论文|研究论文|学术文献)/u.test(fold(text.trim()).replace(/[?？.!]+$/u,""));
}

export function decideSearch(text:string,unanswered:boolean,hasInput=false):SearchDecision|undefined {
  if (hasInput || text.length>500) return;
  const t=fold(text.trim()).replace(/[?!。！？.]+$/u,"");
  if (negative.test(t) || /\b(?:bu (?:veri|dosya|belge|metin|kodu|tablo)[a-z]*|yukaridaki|ekteki|dosyadaki|this (?:file|document|text|table|attachment)|attached|diese (?:datei|tabelle))\b|这个文件|上述文档/u.test(t)) return;
  const explicit=command.test(t) || researchStart.test(t);
  if (!explicit && !unanswered) return;
  // A personal decision or a multipart anecdote is not a public search term.
  if (!explicit && (/[.!?。！？]\s+\p{L}/u.test(text) ||
    /\b(?:miyim|muyum|senin|sana|sence|sorarsam|soruyorum|tercih etmem|\w+(?:seydi|saydi|meliyim|maliyim)\w*|what if|should i|would you|was ware wenn|soll ich)\b|假如|我该/u.test(t))) return;
  if (!explicit && /\b(?:daha once|soylemistim|hatirliyor|hatirla|konusmustuk|yazdigim|bilgisayarim|telefonum|yasiyorum|mesajim|sormustum|my|our|we discussed|remember|earlier|vorhin|erinnerst|meine|mein)\b|之前|刚才|记得/u.test(t)) return;
  const topic=searchTopic(text);
  if (!explicit && !explanationSubject(text) && !comparisonSubjects(text) && !requestsPapers(text) && !/[?？]$|^(?:who|what|when|why|where|how|is|does|was|in welchem|wie|wer|wo|wann|warum|neden|nasil|hangi|ne zaman|kim|anlat|acikla|explain|tell me|erklare)\b|(?:kac|nerede|nelerdir|nedir|kimdir|kim yazdi|yazari kim|hangi ulkede|ne zaman dogdu|nerede dogdu|ne zaman kuruldu|neresi|dogum tarihi|olum tarihi|nufusu|baskenti|kimdi|nasil calisir|ne demek|kac yil|bilgi ver(?:ir misin)?|hakkinda ne biliyorsun|anlatir misin|aciklar misin|nasil olusur|neden olusur|nasil meydana gelir|nasil yapilir|ne ise yarar|hakkinda bilgi|cozumu|nasil cozulur)$|为什么|如何|什么|是谁|怎么|多少|哪里/u.test(fold(text.trim()))) return;
  if (context.test(fold(topic)) || !/\p{L}/u.test(topic) || topic.length<2 || /^(?:internet uzerinden|internetten|internette|web|online|interneti|bir sey|bir konu|internet|bilgi|arastir|ve bana|ve|ozetle|search|research|recherchiere|搜索)$/u.test(fold(topic))) return explicit?{kind:"clarify",topic:""}:undefined;
  if (!safeKeywords(text.replace(/^(?:请帮我|帮我|请问)/u,"").replace(/^(?:[İi]nternetten )?(?:araştır|research|recherchiere|搜索)[:：]/iu,"")) || !safeKeywords(topic)
      || topic.length>110 || topic.split(/\s+/u).length>12 || (!explicit && ((t.match(/\d/gu)?.length??0)>=5 || /[“”"]|\b(?:yaz|write|edit|rewrite|correct|schreibe|translate|cevir|duzelt|hazirla|kaydet|sil|ekle|gonder|bende|bana ait|calculate|hesapla|could you|can you)\b|写一|翻译/u.test(t)))) return explicit?{kind:"private",topic:""}:undefined;
  if (/\b(?:anlik|bugunku fiyat|hava durumu|son dakika|dolar kuru|canli skor|weather|current price|breaking news|live score|stock price|wetter|aktienkurs|wechselkurs)\b|天气|实时价格|实时比分/u.test(t)) return {kind:"live",topic:""};
  return {kind:explicit?"explicit":"unknown",topic};
}

// Called only after the original command passes consent and privacy checks.
// Reparse its public topic separately, including commands followed by a colon.
export function explicitSubject(topic:string,locale:Locale) {
  if(!safeKeywords(topic) || comparisonSubjects(topic)) return topic;
  const fixed=understandQuestion(topic,locale);
  if(fixed===topic || !safeKeywords(fixed))return topic;
  const candidate=searchTopic(fixed);
  return candidate.length>=2 && candidate.length<=110 && safeKeywords(candidate) ? candidate : topic;
}

export function searchHelp(kind:SearchDecision["kind"],locale:Locale) {
  if (kind==="private") return {
    tr:"Özel bilgi veya uzun bir metin olabilir. Hiçbir şey göndermedim. Yalnızca herkese açık konuyu yazın.",
    en:"This may contain private or long-form text. Nothing was sent. Enter only a public topic.",
    de:"Mögliche private Angaben oder langer Text. Es wurde nichts gesendet. Bitte nur das öffentliche Thema eingeben.",
    zh:"内容可能包含隐私信息或长文本。未发送任何内容，请只输入公开主题。"
  }[locale];
  if (kind==="live") return {
    tr:"Hava için şehir, kur için iki para birimi belirtin. Örneğin “Ankara hava durumu” veya “USD/TRY”. Canlı skor ve borsa verisi sunamıyorum.",
    en:"Try “London weather” or “USD/EUR”. Live scores and stock quotes are unavailable.",
    de:"Versuche „Wetter in Berlin“ oder „USD/EUR“. Keine Live-Spielstände oder Aktienkurse.",
    zh:"请尝试“北京天气”或“USD/CNY”。不提供实时比分和股票报价。"
  }[locale];
  return {tr:"Hangi konuyu araştırayım? Örneğin “Kutup ışıklarını internetten araştır”.",en:"What should I look up? Try “Research the aurora borealis”.",de:"Was soll ich recherchieren? Zum Beispiel „Recherchiere Polarlichter“.",zh:"想了解什么？例如“联网搜索极光”。"}[locale];
}

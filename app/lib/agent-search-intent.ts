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
const personal = /\b(?:ben|benim|bende|bana ait|(?:adresim|annem|babam|sifrem|telefonum|hesabim|hastaligim|dosyam|kimligim|numaram|ilacim|evim|adim|ismim|soyadim|kilom|boyum|yag oranim|agirligim|muayenem|randevum|sagligim|sonuclarim|e postam|adresin|merkezim|kartim|epostam|parolam|ibanim|konumum|maasim|telefon numarasi|adresini|numarani|hastayim)[a-z]*|ssn|private|secret|token|password|passwort|parola|sifre|iban|tc kimlik|api key|my|mine|i|i['’]m|we|our|ich|mich|mein(?:e|er|en|em)?|unser|geburtsdatum|kredi karti|patient|diagnosis)\b|我|密码|住址|电话|身份证|个人信息|私密|账户|病历/u;
const context = /^(?:bunu|onu|sunu|yukaridaki|bu (?:dosya|metin|tablo|gorsel|veri|konu(?:yu|da)?)|it|this|that|these|the (?:last|previous)|das|dies|dazu|daruber|vorige|这个|上述|它|之前的|刚才的)(?:\s|$|[一-龥])/u;

export function safeKeywords(text:string) {
  const t=fold(text);
  return text.length<=150 && !personal.test(t) && !/[\r\n@\\/{}[\]<>`=:;_|#]|https?|www\.|\w\.\w|(?:\d[\s().+-]*){6}|[\p{Script=Latin}\d-]{30,}|(?:^|\s)[A-Z]{2}\d{2}\s*\d{3}/u.test(text)
    && !/\b(?:password|api[ -]?key|bearer|auth|secret|key|otp|e-?mail|email|telefon|address|adres|mahalle|sokak|mah\.|tel|mobile|kundennummer|strasse|diagnose|hastaliklarim|tahlil|cv|resume|passport)\b/u.test(t);
}

// Strip command frames without transliterating the term sent to the search
// provider. In particular, preserve Turkish and German proper names.
export function searchTopic(text:string) {
  return text.trim().normalize("NFC")
    .replace(/^[\s:,.!?，。！？：]+|[\s:,.!?，。！？：]+$/gu,"")
    .replace(/^(?:(?:(?:lütfen|lutfen|bana|please|can you|could you|bitte|kannst du)\s+|请帮我|请|帮我|请问))+/iu,"")
    .replace(/^(?:[iİı]nternet üzerinden|[iİı]nternet(?:ten|te)?|web(?:den|de)?|online|on the web)\s+/iu,"")
    .replace(/^(?:ara[şs]t[ıi]r(?:ma yap|ır mısın|abilir misin)?|ara|bak|bul|research|search (?:the )?(?:web|internet|online)(?: for)?|look up|recherchiere(?: (?:online|im (?:netz|internet|web)))?(?: zu| über)?|suche (?:im (?:netz|internet|web)|online)(?: nach)?)(?=[\s:,.]|$)[\s:,.]*/iu,"")
    .replace(/^(?:联网搜索|上网查(?:一下)?|网上搜(?:索)?|联网查(?:询)?|搜索|查资料|研究一下|什么是|介绍一下)/u,"")
    .replace(/(?:[，, ]*(?:ve (?:bana )?|and |und |并|然后)?(?:özetle|ozetle|anlat|açıkla|özet çıkar|kaynak göster|summari[sz]e(?: it)?|explain it|fasse (?:es )?zusammen|总结(?:一下)?|解释一下))$/iu,"")
    .replace(/(?:^|\s)(?:(?:hakkında|konusunda|ile ilgili|hakkinda)\s+)?(?:(?:[iİ]nternetten|webden|webde|[iİ]nternette)\s+)?(?:ara[şs]t[ıi]r(?:ır mısın|abilir misin)?|araştırma yap|ara|bak|bul|kaynaklarıyla açıkla)$/iu,"")
    .replace(/[\s?!,。！？.]+$/u,"")
    .replace(/^(?:(?:ve )?(?:bana )?özetle|and summari[sz]e|the|about|konu|关于)(?:\s+|$)/iu,"")
    .replace(/^(?:(?:scientific |academic |research |scholarly )?(?:papers|studies|articles) (?:about|on)|(?:wissenschaftliche )?(?:studien|fachartikel) (?:über|zu))\s+/iu,"")
    .replace(/\s+(?:(?:hakkında|konusunda|ile ilgili) )?(?:(?:bilimsel|akademik) )?(?:makale(?:ler)?[iı]?|yayınlar)$/iu,"")
    .replace(/(?:的)?(?:学术论文|学术文献|研究论文)$/u,"")
    .replace(/\s+(?:kaç yaşında öldü|hangi yıl öldü|ne zaman öldü)$/iu,"")
    .replace(/^(?:who wrote|wer schrieb|in welchem land liegt|which country is)\s+/iu,"")
    .replace(/^(?:(?:what (?:is|are|was)|who (?:is|was)|where is|how (?:does|do|is|are)|what's|tell me about|explain|was (?:ist|sind)|wer (?:ist|war)|wie funktioniert|wie entsteht|wo liegt|erkläre)\s+(?:(?:the|an?|ein|eine|der|die|das)\s+)?)/iu,"")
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

export function requestsPapers(text:string) {
  return /(?:\b(?:makale(?:ler)?i?|bilimsel yayinlar)$|^(?:(?:academic |scientific |research |scholarly )?(?:papers|studies|articles) (?:about|on)|(?:wissenschaftliche )?(?:studien|fachartikel) (?:uber|zu))\s|学术论文|研究论文|学术文献)/u.test(fold(text.trim()).replace(/[?？.!]+$/u,""));
}

export function decideSearch(text:string,unanswered:boolean,hasInput=false):SearchDecision|undefined {
  if (hasInput || text.length>500) return;
  const t=fold(text.trim()).replace(/[?!。！？.]+$/u,"");
  if (negative.test(t) || /\b(?:bu (?:veri|dosya|belge|metin|kodu|tablo)[a-z]*|yukaridaki|ekteki|dosyadaki|this (?:file|document|text|table|attachment)|attached|diese (?:datei|tabelle))\b|这个文件|上述文档/u.test(t)) return;
  const explicit=command.test(t) || researchStart.test(t);
  if (!explicit && !unanswered) return;
  if (!explicit && /\b(?:daha once|soylemistim|hatirliyor|hatirla|konusmustuk|yazdigim|bilgisayarim|telefonum|yasiyorum|mesajim|sormustum|my|our|we discussed|remember|earlier|vorhin|erinnerst|meine|mein)\b|之前|刚才|记得/u.test(t)) return;
  const topic=searchTopic(text);
  if (!explicit && !requestsPapers(text) && !/[?？]$|^(?:who|what|when|why|where|how|is|does|was|in welchem|wie|wer|wo|wann|warum|neden|nasil|hangi|ne zaman|kim|anlat|acikla|explain|tell me|erklare)\b|(?:kac|nerede|nelerdir|nedir|kimdir|kim yazdi|yazari kim|hangi ulkede|ne zaman dogdu|nerede dogdu|ne zaman kuruldu|neresi|dogum tarihi|olum tarihi|nufusu|baskenti|kimdi|nasil calisir|ne demek|kac yil|bilgi ver(?:ir misin)?|hakkinda ne biliyorsun|anlatir misin|aciklar misin|nasil olusur|neden olusur|nasil meydana gelir|nasil yapilir|ne ise yarar|hakkinda bilgi|cozumu|nasil cozulur)$|为什么|如何|什么|是谁|怎么|多少|哪里/u.test(fold(text.trim()))) return;
  if (context.test(fold(topic)) || !/\p{L}/u.test(topic) || topic.length<2 || /^(?:internet uzerinden|internetten|internette|web|online|interneti|bir sey|bir konu|internet|bilgi|arastir|ve bana|ve|ozetle|search|research|recherchiere|搜索)$/u.test(fold(topic))) return explicit?{kind:"clarify",topic:""}:undefined;
  if (!safeKeywords(text.replace(/^(?:请帮我|帮我|请问)/u,"").replace(/^(?:[İi]nternetten )?(?:araştır|research|recherchiere|搜索)[:：]/iu,"")) || !safeKeywords(topic)
      || topic.length>110 || topic.split(/\s+/u).length>12 || (!explicit && ((t.match(/\d/gu)?.length??0)>=5 || /[“”"]|\b(?:yaz|write|edit|rewrite|correct|schreibe|translate|cevir|duzelt|hazirla|kaydet|sil|ekle|gonder|bende|bana ait|calculate|hesapla|could you|can you)\b|写一|翻译/u.test(t)))) return explicit?{kind:"private",topic:""}:undefined;
  if (/\b(?:anlik|bugunku fiyat|hava durumu|son dakika|dolar kuru|canli skor|weather|current price|breaking news|live score|stock price|wetter|aktienkurs|wechselkurs)\b|天气|实时价格|实时比分/u.test(t)) return {kind:"live",topic:""};
  return {kind:explicit?"explicit":"unknown",topic};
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

import { applied } from "./agent-applied";
import { quickScenario } from "./agent-scenarios";
import { percentageFollowUp } from "./agent-worked-answers";
import { practicalAnswer } from "./agent-practical";
import { dailyAnswer, dailyFollowUp } from "./agent-daily";
import { percentageChange, quantityAnswer, quantitySuggestions } from "./agent-quantities";
import { arithmeticChain, arithmeticReply, mathAnswer } from "./agent-math";
import { scienceAnswer } from "./agent-science";
import { everydayAnswer } from "./agent-everyday";
import { topicAnswer } from "./agent-topics";
import { breakExample, durationAnswer } from "./agent-duration";
import { comparePacks } from "./everyday-math";
import { fold } from "./search-text";
import { processText, quickRequest } from "./quick-work";
import type { Locale } from "./site";

type Prior = { goal: string; locale: Locale; intent?: string; mode?: string };
export type AgentSiteDestination = "community" | "news";
type Answer = { answer: string; priceSource?: string; tool?: string; usedContext?: boolean; siteDestination?: AgentSiteDestination };
const words = (locale: Locale) => (tr: string, en: string, de: string, zh: string) => ({ tr, en, de, zh })[locale];
const decrease = /indirim|iskonto|dusur|azalt|discount|% off\b|rabatt|折扣|降价/u;
const increase = /\bzam(?:li|la|landi)?\b|arttir|artir|increase|mark.?up|aufschlag|erhoh|涨价|上调/u;
const inverse = /ilk fiyat|onceki fiyat|indirimsiz|zamsiz|eski fiyat|orijinal|baslangic|original|before (?:the )?(?:discount|increase)|ursprung|vor dem|原价/u;
const rates = /(?:%|yuzde\s*)\s*(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)\s*%(?!\s*\d)/u;
const values = /\d+(?:[.,]\d+)*/gu;

const continuation = /^(?:(?:peki|ya|bir de|what about|and|und|那)\s*)?(?:%\s*\d+(?:[.,]\d+)?|yuzde\s*\d+(?:[.,]\d+)?|\d+(?:[.,]\d+)?\s*%)\s*(?:olsa|olsaydi|icin|olursa|instead|stattdessen|呢)?\s*[?？.]*$/u;
const explainPrice = /^(?:nasil hesapladin|nasil buldun|hesabi acikla|bu hesabi adim adim dogrula|how did you calculate (?:that|it)|explain the calculation|wie hast du das berechnet|rechnung erklaren|怎么算的|解释计算过程)[?!. ]*$/u;
const amountEdit = /^(?:(?:peki|ya|and|und|那)\s*)?(?:(?:tutar|fiyat|amount|price|betrag|preis|金额|价格)\s*(\d+(?:[.,]\d+)?)\s*(tl|lira)?|(\d+(?:[.,]\d+)?)\s*(tl|lira))\s*(?:olsa|olsun|olursa|instead|stattdessen|呢)?[?!. ]*$/u;

function amendPrice(text: string, prior: string) {
  if ((!decrease.test(prior) && !increase.test(prior)) || !rates.test(prior)) return;
  if (explainPrice.test(text)) return prior;
  if (continuation.test(text)) {
    const rate = text.match(rates)!;
    return prior.replace(rates, original => original.replace(values,rate[1] ?? rate[2]));
  }
  const edit = text.match(amountEdit);
  if (!edit || ((edit[2] || edit[4]) && /eur|usd|€|\$|元/u.test(prior))) return;
  const amount = edit[1] || edit[3];
  // Preserve the rate even when its digits are identical to the amount.
  const rate = prior.match(rates)!;
  const before = prior.slice(0,rate.index);
  const after = prior.slice(rate.index! + rate[0].length);
  if ((before + " " + after).match(values)?.length !== 1) return;
  const currency = (edit[2] || edit[4]) && !/tl|lira/u.test(prior) ? " tl" : "";
  return before.replace(values,amount) + rate[0] + after.replace(values,amount) + currency;
}

function priceCalculation(text: string, locale: Locale, prior: string): Answer | undefined {
  const l = words(locale);
  const decimal = (s: string) => Number(s.replace(",", "."));
  const fmt = (n: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 6 }).format(n);
  const change = percentageChange(text,locale);
  if (change) return change;
  const amended = prior && amendPrice(text, prior);
  const follow = !!amended;
  const source = amended || text;
  const down = decrease.test(source), up = increase.test(source);
  if (/\b(?:no discount|without discount|ohne rabatt|indirim yok|zam yok)\b/u.test(source)) return;
  if (/(?:yuzde kac|hangi|nedir|nasil|explain|what is a|why|warum|wie funktioniert|如何)/u.test(source)) return;
  if ((!down && !up) || !rates.test(source)) return;
  const match = source.match(rates)!;
  const unsupported = /(?:kdv|vergi|tax|vat\b|mwst|税|faiz|compound|kupon|coupon|eksi|[-−]\s*\d|taksit)/u.test(source);
  if (unsupported) return {answer:l("Bu hesap ek koşullar içeriyor. İndirim ve vergi gibi işlemleri ayrı ayrı, uygulanma sırasıyla belirtin.", "This includes extra conditions. Specify each adjustment and its order separately.", "Weitere Bedingungen erkannt. Einzelne Änderungen und ihre Reihenfolge angeben.", "含附加条件，请分别说明每步调整和执行顺序。")};
  const other = source.replace(rates," ").match(values) ?? [];
  if ((down && up) || (source.match(/%|yuzde/gu)?.length ?? 0) !== 1 || other.length !== 1 || /[.,]\d{3}(?:\D|$)/u.test(source) || !Number.isFinite(decimal(other[0]))) {
    return {answer:l("Tek tutar ve tek oran yazın. Örneğin “1200 TL'ye %20 indirim”. Binlik ayırıcı kullanmayın.", "Give one amount and one rate, e.g. “20% discount on 1200”. Omit thousands separators.", "Einen Betrag und einen Satz angeben, etwa „20% Rabatt auf 1200“. Ohne Tausendertrennzeichen.", "请输入一个金额和一个百分比，例如“1200 降价 20%”。请勿使用千位分隔符。")};
  }
  const rate = decimal(match[1] ?? match[2]), amount = decimal(other[0]);
  const factor = 1 + (down ? -1 : 1) * rate / 100;
  const reverse = inverse.test(source);
  if (!reverse && /(?:indirimden sonra|zamdan sonra|after (?:a )?discount|nach rabatt|折后)/u.test(source) && /(?:ne kadar(?:di|yd[iı])|kacti|originally|vorher|原来)/u.test(source))
    return {answer:l("İlk fiyatı mı arıyorsunuz? İsteğe “ilk fiyat” ekleyin.", "Looking for the original price? Include “original price”.", "Ausgangspreis gesucht? „Ursprungspreis“ ergänzen.", "求原价时请注明“原价”。")};
  if (factor < 0 || (factor === 0 && reverse) || !Number.isFinite(factor) || rate > 100000 || amount > 1e12) {
    return {answer:l("Bu tutar ve oranla tek bir geçerli fiyat hesaplayamıyorum. Oranı ve ilk fiyatı kontrol edin.", "I cannot derive a unique valid price. Check the rate and original amount.", "Kein eindeutiger gültiger Preis. Prozentsatz und Ausgangsbetrag prüfen.", "无法推算唯一有效价格，请核对比例及原价。")};
  }
  const result = reverse ? amount / factor : amount * factor;
  const title = reverse ? l("İlk fiyat", "Original price", "Ursprungspreis", "原价") : l("Yeni tutar", "New amount", "Neuer Betrag", "新金额");
  const difference = down ? l("İndirim", "Discount", "Rabatt", "减免") : l("Artış", "Increase", "Aufschlag", "增加");
  const unit = /(?:\btl\b|lira)/u.test(source) ? " TL" : "";
  const explanation = follow && explainPrice.test(text)
    ? (down ? l("İndirim oranını 1’den çıkarınca ödenecek pay kalır.", "Subtract the discount rate from 1 to get the share you pay.", "1 minus Rabattsatz ergibt den zu zahlenden Anteil.", "用 1 减去降价比例，得到应付比例。")
      : l("Artış oranını 1’e ekleyince yeni fiyatın çarpanı bulunur.", "Add the increase rate to 1 to get the price multiplier.", "1 plus Aufschlagssatz ergibt den Preisfaktor.", "用 1 加上涨价比例，得到价格系数。"))
    + " " + (reverse ? l("İlk fiyat için son tutarı bu sayıya böleriz.", "Divide the final price by that factor to recover the original.", "Endpreis durch diesen Faktor teilen, um den Ursprungspreis zu erhalten.", "用现价除以这个系数得到原价。")
      : l("İlk tutarı bu sayıyla çarparız.", "Multiply the starting price by that factor.", "Ausgangspreis mit diesem Faktor multiplizieren.", "将原价乘以这个系数。")) + "\n"
    : "";
  return { answer: explanation + title + " · " + fmt(result) + unit + "\n" + difference + " · " + fmt(Math.abs(result-amount)) + unit +
    "\n" + fmt(amount) + (reverse ? " ÷ " : " × ") + "(1 " + (down ? "−" : "+") + " " + fmt(rate) + "/100) = " + fmt(result), usedContext:follow, priceSource:source };
}

function textAction(head: string) {
  if (/list.*(?:karsilastir|fark|kiyasla|vergleich)|compare.*lists|比较列表/u.test(head)) return "compare";
  if (/tekrar.*(?:sil|kaldir|ayikla|temizle)|ayni satir.*(?:sil|kaldir)|tekillestir|(?:remove|delete).*duplicate|dedup|duplikate.*entfern|去重|删除重复/u.test(head)) return "unique";
  if (/bosluk.*(?:temizle|duzelt|kaldir)|(?:clean|normalize).*spaces|leerzeichen.*bereinigen|清理空格/u.test(head)) return "clean";
  if (/(?:gorev|aksiyon|yapilacak).*?(?:cikar|listele|bul|ayikla)|(?:extract|find|list).*tasks|aufgaben.*(?:finden|extrahieren)|提取任务/u.test(head)) return "tasks";
}

/** Only answer site navigation/how-to; do not claim to fetch or publish content. */
function siteHelp(head: string): Answer | undefined {
  const howTo = /\b(?:nasil|nerede|nereden|nereye|ne ise yarar|ne icin|ne yapabilirim)\b/u.test(head);
  const community = /\btoplulu[kg]\w*\b|\bglobal akis\w*\b/u.test(head);
  const namedNews = /\b(?:gundem\w*|guncel haber\w*|haber (?:akis\w*|sayfa\w*|bolum\w*))\b|^(?:peki |ben )?haber(?:ler\w*)?\b/u.test(head);
  const siteReference = /\b(?:bytequant\w*|site(?:de|deki|niz\w*|nin)|ozelli[kg]\w*|sayfa\w*|bolum\w*|sekme\w*)\b/u.test(head);
  const news = namedNews || (siteReference && /\bhaberler\w*\b/u.test(head));
  const communityAction = /\b(?:katil\w*|calis\w*|kullan\w*|oku\w*|ac\w*|baglan\w*|paylas\w*|gonderi\w*|yorum\w*|taslak\w*|bul\w*|erisi\w*|erise\w*|yayinla\w*|yayimla\w*)\b/u.test(head);
  const newsAction = /\b(?:takip\w*|calis\w*|kullan\w*|oku\w*|gor\w*|bak\w*|bul\w*|erisi\w*|erise\w*|incele\w*|kaydet\w*|kayded\w*|filtre\w*|ara\w*)\b/u.test(head);
  const definition = /\b(?:nedir|ne ise yarar|ne icin)\b/u.test(head);
  const where = /\b(?:nerede|nereden|nereye)\b/u.test(head);
  if (/\b(?:discord|reddit|whatsapp|telegram|instagram|facebook|bbc|cnn|google haberler)\b/u.test(head)) return;

  if (community && ((howTo && (communityAction || where)) || (siteReference && definition))) {
    return { siteDestination: "community", answer: "Topluluk sayfasında örnekleri bağlantı kurmadan inceleyebilirsiniz. Gerçek gönderileri okumak için “Global akışa bağlan”ı seçin; okumak için profil gerekmez. Seçili Nostr relay işletmecileri IP adresinizi görebilir.\n\nBir soru veya fikir hazırlamak için taslak açın. Taslak hazırlamak yayınlamak değildir. Herkese açık göndermek veya yanıtlamak için cihazınızda korunan Nostr profilinizi oluşturun ya da açın. Gönderiyi ancak “Yayımla”yı seçtiğinizde akışa gönderirsiniz. Özel taslaklarınızı cihaz arşivinde tutun." };
  }
  if (news && ((howTo && (newsAction || where)) || (siteReference && definition))) {
    return { siteDestination: "news", answer: "Gündem sayfasında tarih sırasındaki bilim, teknoloji ve güvenlik duyurularını görebilirsiniz. Konu, başlık veya kaynak arayın; isterseniz kategori ya da kaynak filtresi kullanın. Bir haberin ayrıntıları için “Resmî kaynaktan oku”yu seçin.\n\n“Kaydet” ile sonra dönmek istediğiniz haberleri “Kaydedilenler”e ekleyebilirsiniz. Kayıt ve okundu bilgisi yalnızca bu cihazda tutulur." };
  }
}

/** Restrict follow-ups to an adjacent request and an explicit data shape. */
export function directAnswer(input: string, locale: Locale, previous?: Prior): Answer | undefined {
  const l = words(locale);
  const text = input.trim();
  const prior = previous?.locale === locale && previous.intent !== "workflow" && previous.mode !== "ai" && previous.goal.length <= 180 ? previous.goal : "";
  const separator = text.search(/[:：\n]/u);
  const head = fold(separator < 0 ? text : text.slice(0,separator)).trim();
  if (head.length > 180 || /(?:yapma\b|istemiyorum|silme\b|kaldirma\b|don't|do not|nicht\b|不要)/u.test(head)) return;
  if (separator < 0 && !/ve sonra|ardindan|then|danach|然后/u.test(head)) {
    // A pack may be written as "500 g €4" or "500 g 4 EUR".
    const normalized = head.replace(/(₺|€|\$|¥)\s*(\d+(?:[.,]\d+)?)(?![\d.,]|\s*(?:kg|g|ml|l)\b)/gu,"$2 $1");
    const packs = [...normalized.matchAll(/(\d+(?:[.,]\d+)?)\s*(kg|kilogram|kilo|grams?|gr|g|ml|litres?|liters?|l|公斤|千克|克|毫升|升|adet|pieces?|pcs|stuck|件|个)\s*(?:icin|for|fur|=|→|\/|,)?\s*(\d+(?:[.,]\d+)?)\s*(tl|₺|eur|€|usd|\$|元|¥)/gu)];
    if (packs.length===2 && /ucuz|avantaj|uygun|hesapli|karsilastir|cheaper|better deal|compare|gunstig|billig|vergleiche|便宜|划算|比较/u.test(head)) {
      const clarify = {tool:"birim-fiyat-karsilastirici",answer:l("Her paket için miktarı ve fiyatı aynı para birimiyle yazın. Örnek: 750 g 60 TL mi, 1 kg 85 TL mi daha ucuz?", "Use the same currency for both prices. Which is cheaper, 750 g 6 EUR or 1 kg 8.50 EUR?", "Beide Preise in derselben Währung angeben. Was ist günstiger, 750 g 6 EUR oder 1 kg 8,50 EUR?", "请使用同一货币。例如，750克6元和1公斤8.50元哪个更划算？")};
      const packsWithUnits = packs.map(([,amount,unit,price,money])=>{
        const measure = /^(ml|毫升)$/.test(unit) ? "ml" : /^(litres?|liters?|l|升)$/.test(unit) ? "L" :
          /^(grams?|gr|g|克)$/.test(unit) ? "g" : /^(kg|kilogram|kilo|公斤|千克)$/.test(unit) ? "kg" : "item";
        return { measure, size:Number(amount.replace(",",".")), price:Number(price.replace(",",".")), currency:({tl:"₺",eur:"€",usd:"$"} as Record<string,string>)[money]??money };
      });
      const [first, second] = packsWithUnits;
      const comparison = comparePacks(first.price,first.size,first.measure,second.price,second.size,second.measure);
      if (!comparison || first.currency!==second.currency || head.match(values)?.length!==4 ||
          /[-−%]|[.,]\d{3}\b|kupon|indirim|discount|rabatt|折扣|kargo|shipping|versand|运费|taksit|kdv|tax|vat\b|mwst|税/u.test(head)) return clarify;
      const {a,b,matchPrice} = comparison;
      const f=new Intl.NumberFormat(locale,{maximumSignificantDigits:10});
      const same=f.format(a.cost)===f.format(b.cost);
      const conclusion=same ? l("Birim fiyatlar gösterilen hassasiyette eşit.","Same unit price at this precision.","Gleicher Preis bei dieser Genauigkeit.","按显示精度计算单价相同。")
        : a.cost<b.cost ? l("İlk paket daha ucuz.","The first pack costs less per unit.","Die erste Packung ist pro Einheit günstiger.","第一包单价更低。")
        : l("İkinci paket daha ucuz.","The second pack costs less per unit.","Die zweite Packung ist pro Einheit günstiger.","第二包单价更低。");
      const unit = a.base==="item" ? l("adet","item","Stück","件") : a.base;
      const threshold = l("İkinci paket bu fiyatta ilkiyle eşitlenir","Break-even price for the second pack","Gleichstand beim zweiten Preis","第二包单价持平时的总价");
      return {tool:clarify.tool,answer:[conclusion,...[a,b].map(p=>f.format(p.price)+" ÷ "+f.format(p.size)+" = "+f.format(p.cost)+" "+first.currency+"/"+unit),threshold+" · "+f.format(matchPrice)+" "+first.currency].join("\n")};
    }
    const price = priceCalculation(head,locale,fold(prior));
    if (price) return price;
  }
  if (/\b(?:ve sonra|ardindan|then|danach)\b|然后/u.test(head)) return;
  const requested = textAction(head);
  if (requested && separator < 0 && /(?:nasil|nedir|neden|how |what |why |wie |warum |为什么|如何)/u.test(head)) return;
  const resume = !requested && prior && !/[:：\n]/u.test(prior) && /^(?:veri|girdi|liste|notlar|data|input|eingabe|daten|数据|输入)$/u.test(head) && separator > 0;
  const action = requested || (resume ? textAction(fold(prior)) : undefined);
  const payload = separator < 0 ? "" : text.slice(separator+1).trim();
  if (action) {
    if (action === "unique" && /(?:csv|json|sql|excel|tablo|sutun|column|spalte|表格)/u.test(head)) return;
    const tool = { compare:"metin-farki-diff", clean:"metin-temizleyici", unique:"satir-siralayici-tekillestirici", tasks:"aksiyon-maddesi-cikarici" }[action];
    const prefix = l("Veri", "Data", "Daten", "数据") + ":\n";
    if (!payload) return {tool, answer:(action === "compare"
      ? l("İki listeyi ayrı satırlarda gönderin. Araya yalnızca --- yazan bir satır koyun.", "Send one item per line. Separate the two lists with a line containing only ---.", "Ein Eintrag je Zeile. Listen durch eine Zeile mit --- trennen.", "每行一项，两组列表用单独一行 --- 分隔。")
      : l("İşlenecek metni bu örnekteki gibi gönderin. Her kayıt ayrı satırda olsun.", "Send the text as below, one item per line.", "Text wie im Beispiel senden, ein Eintrag je Zeile.", "请按示例发送文本，每行一条。")) + "\n\n" + prefix + (action === "compare" ? "A\nB\n---\nB\nC" : action === "tasks" ? "[ ] PDF\n[ ] CSV" : "A12\nA12\nB03")};
    let answer = "";
    if (action === "unique") answer = [...new Set(payload.split(/\r?\n/u).map(x => x.trim()).filter(Boolean))].join("\n");
    if (action === "tasks") answer = processText("tasks",payload,"",locale) || l("Açık bir görev bulamadım. Görevlerin başına [ ] ekleyin.", "No explicit tasks found. Prefix actions with [ ].", "Keine eindeutigen Aufgaben. Mit [ ] markieren.", "未找到明确任务，请用 [ ] 标注。");
    if (action === "clean") answer = processText("clean",payload,"",locale);
    if (action === "compare") answer = quickRequest("Compare lists:\n"+payload, locale) || l("İki dolu listeyi ayrı bir --- satırıyla ayırın ve isteği tekrar gönderin.", "Separate two nonempty lists with a line containing --- and repeat the request.", "Zwei gefüllte Listen mit einer Zeile --- trennen und Anfrage wiederholen.", "请用单独一行 --- 分隔两个非空列表，再次发送请求。");
    if (answer.length > 3000) answer = l("Sohbet çıktıyı kesebilir. Tam sonuç için veriyi küçük parçalara ayırın.", "This result exceeds the chat limit. Split the input into smaller parts.", "Ergebnis zu lang. Eingabe in kleinere Abschnitte aufteilen.", "结果超过聊天长度限制，请分批处理。");
    return {answer,tool,usedContext:!!resume};
  }
  if (/json/u.test(head) && /hatali|neden|hata|gecerli|kontrol|invalid|wrong|valid|fehler|gultig|错误|检查/u.test(head) && /^[\[{]/u.test(payload)) {
    try {
      JSON.parse(payload);
      return {tool:"json-bicimlendirici",answer:l("JSON sözdizimi geçerli. Alanların adlarını ve türlerini beklenen şemayla ayrıca karşılaştırın.", "Valid JSON syntax. Check names and types against the expected schema.", "Gültige JSON-Syntax. Namen und Typen mit dem Schema abgleichen.", "JSON 语法有效。请单独核对字段名称和类型。")};
    } catch {
      const trailing = payload.replace(/"(?:\\.|[^"\\])*"/gu,'""').match(/,\s*[}\]]/u);
      return {tool:"json-bicimlendirici", answer:trailing ? l("Kapanıştan önce fazladan virgül var. Son alanın ardından gelen virgülü kaldırıp yeniden doğrulayın.", "Trailing comma before a closing bracket. Remove it and validate again.", "Überflüssiges Komma vor der schließenden Klammer. Entfernen und erneut prüfen.", "结束括号前多了逗号，请删除后重新验证。") :
        l("JSON ayrıştırılamadı. Anahtarların çift tırnaklarını, öğeler arasındaki virgülleri ve kapanış parantezlerini kontrol edin.", "Cannot parse JSON. Check double-quoted keys, commas between items and closing brackets.", "JSON nicht lesbar. Doppelte Anführungszeichen, Kommas und Klammern prüfen.", "JSON 无法解析，请检查双引号、逗号和括号。")};
    }
  }
  if (separator >= 0) return;
  if (/pdf/u.test(head) && /foto|jpg|jpeg|png|gorsel|resim|image|photo|bild|图片|照片/u.test(head) && !/ayir|split|bolme|compress|sikistir|拆分/u.test(head)) {
    if (/pdf.{0,10}(?:jpg|jpeg|png|foto|resim|image|bild|图片)/u.test(head)) return {answer:l("PDF sayfalarını resme çevirmek mi, fotoğraflardan tek PDF yapmak mı istiyorsunuz?", "Do you want pictures from a PDF or one PDF from pictures?", "Bilder aus einem PDF oder ein PDF aus Bildern?", "需要将 PDF 转成图片，还是把图片合成 PDF？")};
    if (/(?:foto|jpg|jpeg|png|gorsel|resim|image|photo|bild|图片|照片).*pdf/u.test(head))
      return {tool:"gorselden-pdf",answer:l("Fotoğrafları sayfa sırasıyla ekleyin. Özellikle yatay çekilen sayfaları kontrol edin. PDF’yi açıp küçük yazıları yakınlaştırın ve son sayfayı sayın.","Add photos in page order. Check landscape images. Reopen the PDF, zoom in on small print and verify the page count.","Fotos in Seitenfolge hinzufügen. Querformat prüfen. Im fertigen PDF Kleingedrucktes vergrößern und Seiten zählen.","按页序添加照片，检查横版图片。重新打开 PDF，放大小字并核对页数。")};
  }
  if (pdfTopic.test(head))
    return { answer:l("PDF ile hangi işlemi yapalım? “PDF birleştir” veya “PDF böl” yazabilirsiniz.", "Which PDF action? Try “merge PDFs” or “split PDF”.", "Was soll mit der PDF passieren? „PDF verbinden“ oder „PDF teilen“ eingeben.", "要对 PDF 做什么？请输入“合并 PDF”或“拆分 PDF”。") };
  if (/pdf/u.test(head) && /sayfa ayir|pdf.*(?:bol\b|ayir|parcala)|split|trennen|teilen|拆分/u.test(head) && !/birlestir|merge|verbinden|合并/u.test(head))
    return {tool:"pdf-bolme",answer:l("Önce çıkarılacak sayfaları dosya önizlemesinde bulun. Kapak varsa basılı sayfa numarası farklı olabilir. Tek sayfayla deneyin, ardından aralığı seçin.", "Find the pages in the preview first. A cover can shift the printed page numbers. Test one page before selecting a range.", "Seiten zuerst in der Vorschau prüfen. Ein Deckblatt kann die Nummerierung verschieben. Erst eine Seite testen, dann den Bereich wählen.", "先在预览中确认页码。封面可能造成偏移。先试一页再选范围。")};
  if (/^(?:(?:bu |su )?(?:dosyayi|dosyami|pdfi|pdf\x27i|gorseli|fotografi|tabloyu|metni) (?:duzelt|isle|hazirla|duzenle)|(?:fix|process|edit) (?:my|this|the) (?:file|pdf|image)|datei bearbeiten|处理文件)[.!? ]*$/u.test(head))
    return { answer:l("Dosyayla ne yapmak istiyorsunuz? Örneğin “PDF birleştir”, “fotoğraf küçült” veya “CSV tek sütun” yazın. Henüz bir dosya işlemedim.", "What should change? Try “merge PDFs”, “compress photo” or “CSV in one column”. No file has been processed.", "Was soll geändert werden? Zum Beispiel „PDF verbinden“, „Foto verkleinern“ oder „CSV in einer Spalte“. Keine Datei verarbeitet.", "需要做什么？例如“合并 PDF”、“压缩图片”或“CSV 只有一列”。尚未处理文件。") };
  if (/csv|excel|tablo|spreadsheet|tabelle|表格/u.test(head) && /tek sutun|ayirac|one column|single column|eine[r]? spalte|一列|单列/u.test(head))
    return {tool:"csv-ayirac-tespit-araci",answer:l("CSV dosyasının ayırıcısı Excel’in beklediğinden farklıysa bütün satır tek hücreye düşer. İlk iki satırı düz metin olarak açın. Ürün;Fiyat ve Kalem;12,50 görüyorsanız noktalı virgülle içe aktarın. Önizlemede iki sütun olmalı ve 12,50 tek hücrede kalmalı.", "Read the first two lines as text. For Product;Price and Pen;12,50 import with a semicolon. Expect two columns and keep 12,50 in one cell.", "Erste zwei Zeilen als Text lesen. Bei Artikel;Preis und Stift;12,50 mit Semikolon importieren. Zwei Spalten prüfen, 12,50 bleibt zusammen.", "先查看前两行纯文本。商品;价格 和 笔;12,50 应使用分号导入。预览两列，12,50 保持在一格。")};
  if (/pdf/u.test(head) && /birlestir|tek (?:dosya|pdf|belge)|merge|combine|zusammenfug|verbinden|合并/u.test(head) && !/jpg|png|gorsel|fotograf|image|resim|split|bolme|ayir|compress|sikistir/u.test(head))
    return {tool:"pdf-birlestirme",answer:l("PDF’leri birleştirme aracına ekleyin. Sırayı kontrol edip birleştirin. İndirdiğiniz dosyadaki sayfa sayısı kaynakların toplamına eşit olmalı. Özellikle iki belgenin birleştiği sayfaları kontrol edin.", "Add the PDFs, check their order, then merge. Reopen the download and verify the total page count and the transition between documents.", "PDFs hinzufügen, Reihenfolge prüfen und zusammenfügen. Gesamtseitenzahl und Übergang zwischen den Dokumenten kontrollieren.", "添加 PDF，核对顺序并合并。重新打开下载文件，检查总页数和文档衔接处。")};
  if (/(?:gorsel|fotograf|resim|foto|image|photo|bild|图片|照片)/u.test(head) && /kucult|sikistir|mb alt|kb alt|compress|reduce|verkleinern|komprimier|压缩/u.test(head) && !/pdf|jpg.*png|png.*jpg|piksel|pixel/u.test(head))
    return {tool:"gorsel-sikistirici",answer:l("Bir kopya üzerinde sıkıştırmayı deneyin. İndirilen dosyanın boyutunu yükleme sınırıyla karşılaştırın. Küçük yazılar bozuluyorsa kaliteyi yükseltip genişlik ve yüksekliği azaltın.", "Compress a copy. Check the downloaded size against the upload limit. If fine text blurs, raise quality and reduce dimensions.", "Kopie komprimieren und Größe mit dem Limit vergleichen. Bei unscharfer Schrift Qualität erhöhen und Abmessungen reduzieren.", "压缩副本，核对下载文件大小。小字模糊时提高质量并缩小尺寸。")};
  if (locale === "tr") return siteHelp(head);
}

type ContextTurn = Prior & { tools: string[]; usedContext?: boolean };

function adjacentTurns(history: ContextTurn[], locale: Locale) {
  let start = history.length;
  while (start > 0 && history.length - start < 12) {
    const turn = history[start - 1];
    if (turn.locale !== locale || turn.intent !== "conversation" || turn.mode !== "fast" ||
        turn.goal.length > 180 || /[📎🖼…\n\r]/u.test(turn.goal)) break;
    start--;
  }
  return history.slice(start);
}

const pdfChoices = {
  tr:["Birleştir", "Sayfa ayır"], en:["Merge", "Split"], de:["Verbinden", "Teilen"], zh:["合并", "拆分"],
};
const checkOrder = {tr:"Sırayı nasıl kontrol ederim?",en:"How do I check the order?",de:"Wie prüfe ich die Reihenfolge?",zh:"怎么检查顺序？"};
const csvCheck = {tr:"Virgüllü sayılar ne olacak?",en:"What about decimal commas?",de:"Was ist mit Dezimalkommas?",zh:"小数逗号怎么办？"};
const rateExample = {tr:"Peki %25?",en:"What about 25%?",de:"Und 25%?",zh:"那25%呢？"};
const explanationExample = {tr:"Nasıl hesapladın?",en:"Explain the calculation",de:"Rechnung erklären",zh:"解释计算过程"};
const amountExample = {tr:"Tutar 2000 olsun",en:"Amount 2000",de:"Betrag 2000",zh:"金额2000"};
const pdfTopic = /^(?:bu )?(?:pdf|pdfi|pdf'i|pdf'yi|pdf dosyasi)(?: duzelt|i duzelt| yap| hazirla)?[?!. ]*$/u;

function documentFollowUp(text: string, locale: Locale, previous: ContextTurn): Answer | undefined {
  const tool = previous.tools[0];
  const l = words(locale);
  if (pdfTopic.test(fold(previous.goal.trim())) || tool === "pdf-birlestirme" || tool === "pdf-bolme") {
    const merge = /^(?:birlestir(?:mek istiyorum)?|tek dosya|merge|combine|verbinden|zusammenfugen|合并)$/u;
    const split = /^(?:(?:\d+\.?\s*)?sayfa(?:yi)? )?(?:ayir|bol|split|teilen|trennen|拆分)$/u;
    if (merge.test(text) || split.test(text)) {
      const result = directAnswer(merge.test(text) ? "PDF merge" : "PDF split",locale);
      if (result) return { ...result, usedContext:true };
    }
  }
  if (tool === "pdf-birlestirme" && /^(?:sira(?:yi|lama)?(?: nasil)?(?: kontrol ederim)?|how do i check the order|page order|wie prufe ich die reihenfolge|怎么检查顺序)$/u.test(text))
    return {tool, usedContext:true, answer:l(
      "Örneğin 2 sayfalık başvuru önce, 3 sayfalık ek sonra geliyorsa başvuruyu ilk sıraya alın. Çıktı 5 sayfa olmalı. Sayfa 2’de başvurunun sonunu, 3’te ekin başlangıcını görmelisiniz.",
      "For a 2-page form followed by a 3-page appendix, put the form first. Check for 5 pages. Page 2 should end the form and page 3 should start the appendix.",
      "Bei einem zweiseitigen Formular und drei Seiten Anhang kommt das Formular zuerst. Prüfen Sie alle 5 Seiten. Das Formular endet auf Seite 2, der Anhang beginnt auf Seite 3.",
      "例如先放两页申请表，再放三页附件。合并后应有五页，第 2 页是申请表末页，第 3 页是附件首页。")};
  if (tool === "csv-ayirac-tespit-araci" && /^(?:virgullu sayilar(?: ne olacak)?|what about decimal commas|was ist mit dezimalkommas|小数逗号怎么办)$/u.test(text))
    return {tool, usedContext:true, answer:l(
      "Kalem;12,50 satırında ayraç noktalı virgülse 12,50 tek değerdir. Ayraç virgülse aynı satır Kalem,\"12,50\" biçiminde olmalı. Önizlemede iki hücre arayın.",
      'With a semicolon, Pen;12,50 keeps the price together. With a comma use Pen,"12,50". Check that the preview has two cells.',
      'Mit Semikolon bleibt Stift;12,50 in zwei Feldern. Mit Komma schreiben Sie Stift,"12,50". Prüfen Sie die zwei Zellen in der Vorschau.',
      '分号分隔时用 笔;12,50，逗号分隔时用 笔,"12,50"。预览应只有两个单元格。')};
}

/** Reconstruct corrections from consecutive user requests. Never parse assistant output as input. */
function currentPrice(turns: ContextTurn[], locale: Locale) {
  let source = "";
  for (const turn of turns) {
    const text = fold(turn.goal.trim());
    if (turn.tools.length || /[:：]/u.test(text)) source = "";
    else if (turn.usedContext) source = source && amendPrice(text,source) ? priceCalculation(text,locale,source)?.priceSource ?? "" : "";
    else {
      const reply = rates.test(text) ? directAnswer(text,locale) : undefined;
      source = reply?.priceSource ?? "";
    }
  }
  return source;
}

export function resolveFastAnswer(input: string, locale: Locale, history: ContextTurn[]): Answer | undefined {
  const scenario=quickScenario(input,locale,history);
  if(scenario)return scenario;
  const text = fold(input.trim());
  const turns = adjacentTurns(history,locale);
  const previous = turns.at(-1);
  if (text.length <= 180 && previous) {
    const update = dailyFollowUp(input,locale,previous.goal);
    if (update) return {answer:update,usedContext:true};
    let base="";
    for(const turn of turns) base=percentageFollowUp(turn.goal,base)??turn.goal;
    const correction=percentageFollowUp(input,base);
    if(correction && /(?:lira|tl|usd|eur|gbp|euro|dolar)/u.test(fold(correction))){
      const result=resolveFastAnswer(correction,locale,[]);
      if(result) return {...result,usedContext:true};
    }
    const calculation = arithmeticReply(input, turns, locale);
    if (calculation) return { answer: calculation, usedContext: true };
    if (continuation.test(text) || amountEdit.test(text) || explainPrice.test(text)) {
      const source = currentPrice(turns,locale);
      if (source) return priceCalculation(text,locale,source);
    }
    const follow = documentFollowUp(text.replace(/^(?:peki |and |und |那)/u,"").replace(/[?!. ]+$/u,""),locale,previous);
    if (follow) return follow;
  }
  const daily = practicalAnswer(input,locale) ?? dailyAnswer(input,locale);
  if (daily) return { answer:daily };
  const quantity = quantityAnswer(input,locale,turns);
  if (quantity) return quantity;
  const duration = durationAnswer(input, locale, turns);
  if (duration) return duration;
  const answer = mathAnswer(input, locale) ?? scienceAnswer(input, locale) ?? everydayAnswer(input, locale) ?? topicAnswer(input,locale);
  if (answer) return { answer };
  return applied(text,locale) ?? directAnswer(input,locale,previous && !continuation.test(text) ? previous : undefined);
}

export function contextSuggestions(history: ContextTurn[], locale: Locale): string[] {
  const turns = adjacentTurns(history,locale);
  const last = turns.at(-1);
  if (!last) return [];
  const scenario=quickScenario(last.goal,locale,turns.slice(0,-1));
  if(scenario)return scenario.suggestions??[];
  const quantities = quantitySuggestions(turns,locale);
  if (quantities.length) return quantities;
  const chain = arithmeticChain(turns,locale);
  if (chain) return chain.suggestions;
  const goal = fold(last.goal.trim());
  if (pdfTopic.test(goal)) return pdfChoices[locale];
  if (last.tools[0] === "pdf-birlestirme") return [checkOrder[locale],pdfChoices[locale][1]].filter(item => fold(item) !== goal);
  if (last.tools[0] === "csv-ayirac-tespit-araci" && !last.usedContext) return [csvCheck[locale]];
  const duration = durationAnswer(last.goal,locale,turns.slice(0,-1));
  if (duration) return duration.canPause ? [breakExample[locale]] : [];
  if (currentPrice(turns,locale)) return [rateExample[locale],amountExample[locale],explanationExample[locale]].filter(item => fold(item) !== goal);
  return [];
}

import type {Locale} from "./site";
import {fold} from "./search-text";
import {rankSentences} from "./agent-retrieval";
import type {Tool} from "./tools";
import {semanticToolSearch} from "./agent-core";

// Original, offline explanations. Each facet (separated by /) is required;
// aliases belong to the same facet. Keep decision criteria with the example.
type Note=[string,string];
const notes:Record<Locale,Note[]>={
  tr:[
    ["url adres/boşluk","URL yolunda boşluk %20 olarak kodlanır. Örneğin iki kelime → iki%20kelime. Form sorgularında + da boşluk anlamına gelebilir. Gerçek bir artı işaretini %2B olarak gönder."],
    ["utf-8 utf8","UTF-8, Unicode karakterlerini bir ile dört bayt arasında kodlar. Örneğin A bir bayt, ş iki bayt tutar. Türkçe harfler bozuluyorsa dosyayı yeniden kaydetmeden önce doğru karakter kodlamasıyla aç."],
    ["flex flexbox/grid","Flexbox bir eksende yerleştirir. Bir düğme sırasını hizalamak için uygundur. Grid satır ve sütunları birlikte tanımlar. Kartlar hem yatay hem dikey hizalanacaksa Grid seç."],
    ["python/liste list/tuple demet","Liste değiştirilebilir, tuple içindeki öğelere yeniden atama yapılamaz. Bir alışveriş listesine append ile ek yapabilirsin. Koordinat çifti için (x, y) yeterlidir. Tuple içindeki bir liste kendi içinde değişebilir."],
    ["where/having","WHERE, gruplamadan önce tek tek satırları süzer. HAVING, grupların hesaplanan değerini süzer. Örneğin yalnızca ödenmiş siparişleri WHERE ile seç, ardından HAVING COUNT(*) >= 3 ile en az üç siparişli müşterileri tut."],
    ["inner/left/join","INNER JOIN yalnızca eşleşen satırları döndürür. LEFT JOIN sol tablodaki her satırı korur. Siparişi olmayan müşteriler de görünsün istiyorsan müşterileri sola koy. Eşleşmeyen sipariş alanları NULL olur."],
    ["excel/sıfır/baş kaybol","Excel, 00124 değerini sayı olarak yorumladığında baştaki sıfırları atar. Kaynak CSV’yi Veri → Metinden/CSV ile yeniden aç, ilgili sütunu yüklemeden önce Metin yap. Silinmiş sıfır sayısı bilinemiyorsa özgün dosyaya dön."],
    ["png/jpeg jpg","JPEG, fotoğrafta küçük dosya için bazı ayrıntıları kaybedebilir. PNG kayıpsız sıkıştırır ve saydamlığı destekler. İnce yazılı ekran görüntüsünü PNG, fotoğrafı JPEG olarak deneyip aynı ölçekte karşılaştır."],
    ["webp/avantaj fayda özellik neden nedir","WebP, görsellerde kayıplı veya kayıpsız sıkıştırma ile saydamlığı destekler. Sayfa boyutunu azaltabilir. Aynı genişlikte dışa aktar, küçük yazıları ve dosya boyutunu aslıyla karşılaştır."],
    ["api/nedir demek işe","API, iki uygulamanın nasıl istek gönderip yanıt alacağını belirleyen arayüzdür. Bir hava durumu uygulaması şehir kodu gönderir, servis sıcaklık ve ölçüm zamanını döndürür. Yanıtın birimini ve hata durumunu da sözleşme belirler."],
    ["csv/nedir demek işe","CSV, tablodaki her kaydı ayrı satırda taşıyan bir metin biçimidir. Alanları çoğunlukla virgül ayırır. Alanın kendi içinde virgül varsa çift tırnak kullanılır. Örneğin A1,\"İzmir, Türkiye\" iki alandır."],
    ["html/css/fark karşılaştır","HTML belgenin yapısını ve anlamını, CSS görünümünü ve yerleşimini tanımlar. Başlığı HTML’de h1 ile işaretle, rengini ve boyutunu CSS’te ayarla. Stil yüklenmese de başlık olarak kalır."],
    ["pdf/yatay dikey yön","Her sayfayı görselin oranına göre değerlendir. Geniş tablo yatay, telefon ekranı dikey sayfada genellikle daha okunaklıdır. Tek yön seçilebiliyorsa en zor okunan görseli esas al. PDF önizlemesinde kenarları ve küçük yazıları kontrol et."],
    ["krep/süt/yok yerine olmadan","Sütsüz krep için 1 yumurta, 1 su bardağı su, 1 su bardağı un, 1 yemek kaşığı yağ ve bir tutam tuzu çırp. Boza kıvamından daha akışkan olacak kadar su ekle. Hafif yağlı orta sıcak tavaya ince dök, iki yüzünü de pişir."],
    ["omlet/yumurta/yok olmadan","Klasik omlet yumurtasız olmaz. Alternatif olarak yarım bardak nohut ununu yarım bardak su ve biraz tuzla çırp. 10 dakika dinlendir. Az yağlı tavaya ince yay, iki tarafını da içi çiğ kalmayana kadar pişir."],
    ["yoğurt/salatalık","Cacık yapabilirsin. Bir salatalığı küçük doğra. Bir bardak yoğurdu birkaç kaşık soğuk suyla aç, salatalık ve nane ekle. Tuzunu en son ayarla. Koyu istersen suyu azalt."],
    ["pilav/lapa yapış","Fazla su ve yüzey nişastası pirinçleri yapıştırır. Süzgeçte yıka, iyice süz. Aynı pirinç ve tencereyle bir sonraki denemede suyu biraz azalt. Pişerken karıştırma, ocaktan alınca kapağı kapalı dinlendir."],
    ["yulaf/muz/süt","1 porsiyon için yarım bardak yulafı 1 bardak sütle kısık ateşte karıştırarak koyulaştır. Yarım muzu ezip ekle. Kalan muzu dilimleyip üstüne koy. Fazla koyuysa azar azar sütle aç."],
    ["telefon/şarj batarya pil/tüket bit hızlı","Ayarlar → Pil bölümünde son 24 saati incele. Ekran kapalıyken de tüketen uygulamaları kontrol et. Bir gün yalnızca ekran parlaklığını düşürüp benzer kullanım süresindeki tüketimi karşılaştır. Batarya şişmişse kullanmayı ve şarjı bırak."],
    ["wifi wi-fi kablosuz/internet/çekiyor açıl yok bağlan","Wi-Fi simgesi cihazın modeme bağlandığını gösterir. Aynı ağda ikinci bir cihazla iki farklı siteyi aç. İkisi de açılmıyorsa modemin internet ışığını ve sağlayıcı kesintisini kontrol et. Yalnızca bir cihaz etkileniyorsa ağı unutup yeniden bağlan."],
    ["yağ/tutuş alev yangın yanıyor","Hayır, su dökme. Kızgın yağ sıçrar ve alev yayılabilir. Tavayı taşıma. Güvenliyse ocağı kapat ve metal kapağı yandan kaydırarak ört. Soğuyana kadar açma. Güvenli değilse hemen uzaklaş ve yerel acil yardım hattını ara."],
    ["düdüklü tencere/basınç hızlı çabuk/piş kayna","Kapalı tencerede biriken buhar basıncı artırır. Bu yüzden su, deniz seviyesindeki açık bir kaptaki gibi 100 °C’de kaynamaz. Daha yüksek sıcaklıkta kaynar ve yiyecekler daha hızlı pişer. Kapağı açmadan önce cihazın talimatına göre basıncın düşmesini bekle."],
    ["buz/su suyu suda/yüz kal batm","Buz sudan daha az yoğundur. Su donarken moleküller aralıklı bir kristal düzeni kurar. Aynı kütle daha çok hacim kaplar. Buz tamamen batmadan yeterli suyu yer değiştirir ve kaldırma kuvveti ağırlığını dengeler."],
    ["deniz/tuz","Yağmur ve akarsular kayalardan çözünen mineralleri denize taşır. Su buharlaşırken çözünmüş tuzların çoğu kalır. Bir kısmı da tortulara ve kayalara bağlanır. Kapalı denizlerde buharlaşma fazlaysa tuzluluk daha yüksek olabilir."],
    ["ses/uzay boşluk/yay duy ilerle","Ses, taneciklerin titreşim aktardığı mekanik bir dalgadır. Vakumda sesi kulağa taşıyacak yoğun bir madde ortamı yoktur. Astronotların telsizi elektromanyetik dalga kullanır, alıcı da bu sinyali tekrar sese çevirir."],
    ["ay/ışık ışığ/kendi üret par","Ay görünür ışığının büyük bölümünü Güneş’ten alır ve yansıtır. Evreler, aydınlık yarımkürenin Dünya’dan görünen kısmı değiştikçe oluşur. Ay’ın kendi ısısından yayılan kızılötesi ışınım farklı bir olaydır."],
    ["sürtünme/kuvvet örnek nedir","Sürtünme kuvveti, temas eden yüzeylerin birbirine göre kaymasına veya kayma eğilimine karşı koyar. Masada ittiğin kitap elini çekince yavaşlar. Yürürken ise ayağın zemini geriye iter, zemin seni ileri iter."],
    ["çamaşır/kuru","Çamaşırları aralıklı as ve ortamı havalandır. Hava hareketi kumaşın yanındaki nemli havayı uzaklaştırarak buharlaşmayı hızlandırır. Etiket izin veriyorsa ek sıkma yap. Isıtıcının üzerini kapatma."],
  ],
  en:[
    ["svg/png","SVG stores vector shapes, so a logo can scale without pixelation. PNG keeps a fixed pixel grid and works well for screenshots. For untrusted SVG files, avoid inline embedding because they can contain active content."],
    ["scrambled/egg","For one serving, beat two eggs with a pinch of salt. Warm a little butter in a nonstick pan over medium-low heat. Add the eggs and gently fold the edges toward the centre. Cook until the eggs are completely set. Serve immediately."],
  ],
  de:[],
  zh:[
    ["csv/json","CSV 用行和列表示平面表格。JSON 用键值对、对象和数组表示数据，可以嵌套。单张销售表适合 CSV，包含多个地址的客户记录更适合 JSON。"],
    ["二维码","二维码用黑白方块编码文本、链接等数据。扫码时相机读取定位标记，再解码内容。打开链接前先检查域名，不要自动确认付款。"],
  ],
};
const indexed=Object.fromEntries(Object.entries(notes).map(([lang,entries])=>[lang,entries.map(([key,body])=>({
  groups:key.split("/").map(g=>fold(g).split(" ")),body
}))])) as Record<Locale,{groups:string[][];body:string}[]>;
export function libraryAnswer(question:string,locale:Locale){
  if(question.length>195 || /[\n@{}<>]|https?:/iu.test(question))return;
  const t=fold(question);
  if(/api (?:key|anahtar|token)|csv (?:hata|dosya)|cevir|hikaye|siir|kod yaz|cumle yaz|haber|guncel|ara[şs]tir|translation|translate|in spanish|翻译/u.test(t))return;
  if(/(?:\d|^|\s)(?:kac (?:lira|saat|derece|gram|kalori)|kalori|tehlike|zehir|alerji|alerjik|hastalik|ilac|bebek|yan etki|komut|fonksiyon|maliyet|fiyat|tarifini cevir|who|cost|translate)\b/u.test(t))return;
  const tokens=t.match(/[a-z0-9-]+/gu)??[];
  const matches=indexed[locale].filter(entry=>entry.groups.every(alternatives=>alternatives.some(term=>
    locale==="zh"?t.includes(term):tokens.some(w=>w===term || (term.length>=3 && w.startsWith(term)))
  )));
  if(matches.length!==1)return;
  return {answer:matches[0].body};
}

// Resolve a tool question from the published catalogue, including the actual
// instructions. Ambiguous matches stay available to the research/model router.
export function toolExplanation(question:string,locale:Locale,tools:Tool[]){
  const t=fold(question);
  if(t.length>135 || /[\n{}<>"@]|https?:/u.test(t))return;
  if(/foto|gorsel|resim|jpeg|png|photo|image|picture|bild|照片|图片/u.test(t) &&
    /konum|gps|exif|meta ?veri|metadata|location|standort|metadaten|定位|位置|元数据/u.test(t) &&
    /kaldir|temizle|nasil sil|remove|strip|entfern|losch|删除|移除|清除/u.test(t) &&
    !/heic|webp|raw|tiff|komut|python|script|without|silme |ohne/u.test(t)){
    const tool=tools.find(t=>t.slug==="exif-meta-veri-temizleyici");
    if(!tool)return;
    const check=({tr:"Kontrol ederken dosya adını ve fotoğrafta görünen adresleri de incele. EXIF temizliği görüntüdeki yazıları silmez.",
      en:"Check the filename and any visible address too. Removing EXIF does not erase text in the image.",
      de:"Kontrolliere auch Dateinamen und sichtbare Adressen. Das Entfernen von EXIF löscht keine Schrift im Bild.",
      zh:"还需检查文件名和图片中的地址。清除 EXIF 不会抹去图片上可见的文字。"})[locale];
    return {tool:tool.slug,answer:[tool.title[locale],...tool.steps[locale].map((s,i)=>(i+1)+". "+s),check].join("\n")};
  }
  if(!/nasil kullan|hangi arac|ne ise yar|how (?:do i|to) use|which tool|wie benutze|welches werkzeug|怎么使用|哪个工具/u.test(t))return;
  const q=t.replace(/bytequant|nasil kullan[a-z]*|hangi arac[a-z]*|ne ise yar[a-z]*|how (?:do i|to) use|which tool|wie benutze|welches werkzeug|怎么使用|哪个工具|[?？]/gu," ").trim();
  if(q.length<3 || /^(?:ajan|agent|ai)\b/u.test(q))return;
  const [best,second]=semanticToolSearch(q,tools,locale,2);
  if(!best || best.score<=0 || (fold(best.tool.title[locale])!==q && (best.matched.length<2 || second && second.score>best.score*.88)))return;
  const tool=best.tool;
  const sentences=tool.steps[locale].filter(Boolean);
  const relevance=rankSentences(sentences,q,locale);
  const selected=new Set(relevance.slice(0,2).map(row=>row.i));
  const steps=sentences.map((s,i)=>({s,i})).filter(({i})=>!selected.size||selected.has(i)||i===0).slice(0,3);
  return {tool:tool.slug,answer:[tool.title[locale],tool.description[locale],...steps.map(({s,i})=>(i+1)+". "+s)].join("\n")};
}

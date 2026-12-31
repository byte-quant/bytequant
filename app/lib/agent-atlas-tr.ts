// Turkish aliases are folded only for retrieval. Keep display names and
// unrelated attributes separate. Ambiguous names require a matching field.
type Place={name:string;region:string;feature:string};
const locations:Place[]=[
  {name:"İstanbul",region:"Marmara",feature:"Avrupa ve Asya kıtalarında yer alır. İstanbul Boğazı Avrupa ve Anadolu yakalarını ayırır."},
  {name:"Antalya",region:"Akdeniz",feature:"Türkiye’nin güney kıyısında, Antalya Körfezi çevresindedir."},
  {name:"Ankara",region:"İç Anadolu",feature:"Türkiye’nin başkentidir."},
  {name:"İzmir",region:"Ege",feature:"İzmir Körfezi kıyısındadır."},
  {name:"Trabzon",region:"Karadeniz",feature:"Doğu Karadeniz kıyısındadır."},
  {name:"Erzurum",region:"Doğu Anadolu",feature:"Erzurum Ovası’nda yer alır."},
  {name:"Gaziantep",region:"Güneydoğu Anadolu",feature:"İl merkezi Güneydoğu Anadolu Bölgesi’ndedir."},
  {name:"Bursa",region:"Marmara",feature:"Uludağ’ın kuzey eteklerindedir."}
];
import {fold} from "./search-text";

const events:[RegExp,RegExp,string][]=[
  [/cumhuriyet/u,/ilan|kurul|kuruldu|bayram/u,"Türkiye’de Cumhuriyet 29 Ekim 1923’te ilan edildi. TBMM aynı gün Mustafa Kemal Atatürk’ü ilk cumhurbaşkanı seçti."],
  [/tbmm|turkiye buyuk millet meclisi/u,/acil|kurul|kuruldu|ilk toplanti/u,"Türkiye Büyük Millet Meclisi 23 Nisan 1920’de Ankara’da açıldı. İlk toplantı bugün Kurtuluş Savaşı Müzesi olan binada yapıldı."],
  [/birlesmis milletler|\bbm\b/u,/kurul|kuruldu|yururlu/u,"Birleşmiş Milletler 24 Ekim 1945’te BM Şartı’nın yürürlüğe girmesiyle resmen kuruldu. Şart 26 Haziran 1945’te imzalanmıştı."],
  [/ankara/u,/baskent (?:ol|secil)|baskent (?:ne|hangi|kac)/u,"TBMM 13 Ekim 1923’te Ankara’yı başkent olarak kabul etti. Bu karar Cumhuriyet’in ilanından 16 gün önce alındı."],
  [/istanbul|konstantinopolis/u,/feth|fetih|fethet/u,"İstanbul, 29 Mayıs 1453’te II. Mehmed’in komuta ettiği Osmanlı ordusu tarafından fethedildi."],
  [/19 mayis|ondokuz mayis/u,/kutla|anlam|onem|neden|ne oldu/u,"Mustafa Kemal’in 19 Mayıs 1919’da Samsun’a çıkışı Millî Mücadele’nin başlangıcı olarak anılır. Bu nedenle 19 Mayıs, Atatürk’ü Anma, Gençlik ve Spor Bayramı olarak kutlanır."],
  [/30 agustos/u,/kutla|anlam|onem|neden|ne oldu/u,"30 Ağustos Zafer Bayramı, 1922’deki Başkomutanlık Meydan Muharebesi’nin kazanılmasını anar."],
  [/23 nisan/u,/kutla|anlam|onem|neden|ne oldu/u,"23 Nisan Ulusal Egemenlik ve Çocuk Bayramı, TBMM’nin 23 Nisan 1920’de açılmasını anar."]
];
const works:[RegExp,string,string][]=[
  [/\bsefiller/u,"Sefiller (Les Misérables)","Victor Hugo"],
  [/kucuk prens/u,"Küçük Prens (Le Petit Prince)","Antoine de Saint-Exupéry"],
  [/\bnutuk\b/u,"Nutuk","Mustafa Kemal Atatürk"],
  [/mona lisa|la gioconda/u,"Mona Lisa","Leonardo da Vinci"],
  [/suc ve ceza/u,"Suç ve Ceza","Fyodor Dostoyevski"],
  [/savas ve baris/u,"Savaş ve Barış","Lev Tolstoy"],
  [/don kisot/u,"Don Kişot","Miguel de Cervantes"],
  [/yildizli gece/u,"Yıldızlı Gece","Vincent van Gogh"],
  [/istiklal mars/u,"İstiklâl Marşı’nın sözleri","Mehmet Âkif Ersoy"],
  [/kuyucakli yusuf/u,"Kuyucaklı Yusuf","Sabahattin Ali"]
];
const languages:Record<string,string>={portekiz:"Portekizce",brezilya:"Portekizce",almanya:"Almanca",avusturya:"Almanca",fransa:"Fransızca",turkiye:"Türkçe",italya:"İtalyanca",hollanda:"Felemenkçe",yunanistan:"Yunanca",japonya:"Japonca",arjantin:"İspanyolca",meksika:"İspanyolca",kanada:"İngilizce ve Fransızca",isvicre:"Almanca, Fransızca, İtalyanca ve Romanşça"};
const months=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const interesting=[
  "Venüs’ün kendi ekseni etrafındaki bir dönüşü yaklaşık 243 Dünya günü sürer. Güneş çevresindeki turuysa yaklaşık 225 Dünya günüdür.",
  "Ahtapotların üç kalbi vardır. İkisi solungaçlara, üçüncüsü vücudun geri kalanına kan pompalar.",
  "Ay’ın hep aynı yüzünü görmemizin nedeni dönmemesi değil, kendi ekseni etrafındaki dönüşüyle Dünya çevresindeki turunun yaklaşık aynı sürede tamamlanmasıdır.",
  "Güneş’ten çıkan ışık Dünya’ya ortalama 8 dakika 20 saniyede ulaşır. Yani gökyüzünde Güneş’in biraz önceki hâlini görürüz."
];

function atlas(t:string){
  if(t.length>108 || /https|cev[iı]r|roman yaz|siir|hikaye|slogan|tatil plani|bugunku|son dakika/u.test(t))return;
  if(/^(?:bana )?(?:rastgele|ilginc|sasirtici) (?:bir )?bilgi (?:ver|soyle|paylas)/u.test(t))return interesting[Math.floor(Math.random()*interesting.length)];
  if(/kim|kimin|yazar|ressam|kime ait/u.test(t)){
    const found=works.filter(([key])=>key.test(t));
    if(found.length===1 && !/cevirmen|basim|baski|karakter|kahraman|yayinci|nerede|kimler|besteci/u.test(t))return found[0][1]+" · "+found[0][2]+".";
  }
  if(/hangi yil|kac yil|ne zaman|hangi tari|tarih|kimin|kim |kutla|ne oldu|onem|neden/u.test(t)){
    const event=events.filter(([subject,relation])=>subject.test(t)&&relation.test(t));
    if(event.length===1)return event[0][2];
  }
  if(/hangi dil|resmi dil|ne konus/u.test(t)){
    const matches=Object.keys(languages).filter(key=>t.includes(key));
    if(matches.length===1)return languages[matches[0]]+". "+(matches[0]==="portekiz"?"Portekiz’in resmî dili Portekizcedir. Miranda do Douro çevresinde Mirandaca da konuşulur.":"Burada ülke genelindeki başlıca dili veya dilleri belirttim. Bölgesel diller de olabilir.");
  }
  if(/hangi bolge|hangi kita|nerede|nereye bagli|hangi il|neresind|hangi sehir/u.test(t)&&!/neden|nasil|gez|otel|gitmek/u.test(t)){
    if(/kiz kulesi/u.test(t))return "Kız Kulesi İstanbul Boğazı’nda, Üsküdar’ın Salacak kıyısının hemen açığındaki küçük bir adacıkta yer alır.";
    if(/efes(?: antik| nerede| hangi)/u.test(t))return "Efes Antik Kenti İzmir’in Selçuk ilçesinde, Ege Bölgesi’ndedir. Antik kent, bugünkü ilçe merkezinin birkaç kilometre batısında yer alır.";
    const cities=locations.filter(x=>t.includes(fold(x.name)));
    if(cities.length===1&&(!t.includes("kita")||cities[0].name==="İstanbul"))return cities[0].name+" · "+cities[0].region+" Bölgesi. "+cities[0].feature;
  }
  if(/turkiye/u.test(t)&&/kac (?:il\b|ili\b|sehir)|il sayisi/u.test(t)&&!/ilce|eskiden|\d/u.test(t))return "Türkiye’de 81 il vardır. İl, idarî birimdir. Bir il birden çok ilçeden oluşabilir.";
  if(/(?:dunya|yeryuzu|toplam).*kac kita|^kac kita/u.test(t))return "Yaygın yedi kıta modelinde Asya, Avrupa, Afrika, Kuzey Amerika, Güney Amerika, Antarktika ve Avustralya sayılır. Avrupa ile Asya’yı Avrasya olarak birleştiren veya Amerika’yı tek kıta sayan sınıflandırmalar da var.";
  if(/en (?:yuksek|uzun) dag/u.test(t)&&!/turkiye|amerika|afrika|avrupa|mars|ayda/u.test(t))return "Deniz seviyesine göre dünyanın en yüksek dağı Everest’tir. Nepal ile Çin sınırındaki zirvesi 8.848,86 metre yüksektedir. Tabanından ölçersen karşılaştırma değişir.";
  if(/dunya.*(?:en kalabalik ulke|nufusu en (?:yuksek|fazla) ulke)/u.test(t)&&!/\d/u.test(t))return "Hindistan. BM’nin Dünya Nüfus Beklentileri 2024 serisinde Hindistan nüfus bakımından Çin’in önünde yer alıyor. Sıralama nüfus tahminine dayanır.";
  if(/duzine/u.test(t)&&/kac|nedir|tane/u.test(t)&&!/\d/u.test(t))return "Bir düzine 12 adettir. Bir deste ise 10 adettir. Örneğin iki düzine kalem 24 kalem eder.";
  if(/alfabe.*(?:harf|kac)|kac harf.*alfabe/u.test(t)&&!/arap|rus|yunan|cin|kiril/u.test(t)){
    if(/ingiliz/u.test(t))return "İngiliz alfabesi 26 harften oluşur.";
    if(!/^(?:turk(?:ce)? |bizim )?alfabe/u.test(t))return;
    return "Türk alfabesinde 29 harf var. Bunların 8’i ünlü, 21’i ünsüz. Ünlüler a, e, ı, i, o, ö, u, ü.";
  }
  if(/(?:bir |^|1 )yil(?:da)? kac hafta/u.test(t)&&!/\d{2}/u.test(t))return "Normal bir yıl 52 hafta 1 gün, artık yıl 52 hafta 2 gün sürer. 52 × 7 = 364 gün.";
  const length=t.match(/hangi ay\w* (?:tam )?(28|29|30|31)(?: gun)? (?:ceker|surer|var)/u);
  if(length){
    const n=Number(length[1]);
    const year=Number(t.match(/\b\d{4}\b/u)?.[0])||2025;
    if(n<30)return "Şubat normal yıllarda 28, artık yıllarda 29 gün sürer.";
    return months.filter((_,i)=>new Date(Date.UTC(year,i+1,0)).getUTCDate()===n).join(", ")+" · "+n+" gün.";
  }
  if(/satranc/u.test(t)&&/hareket|gider|oynar/u.test(t)){
    if(/\bat\b/u.test(t))return "At bir yönde iki kare, ona dik yönde bir kare giderek L çizer. Aradaki taşların üstünden atlayabilir. Örneğin e4’ten f6’ya gidebilir. Kendi taşının olduğu kareye konamaz.";
    if(/\bfil\b/u.test(t))return "Fil çapraz gider, aradaki taşların üzerinden atlayamaz. Başladığı kareyle aynı renkteki karelerde kalır.";
    if(/\bkale\b/u.test(t))return "Kale yatay veya dikey doğrultuda, yolu açık olduğu sürece istediği kadar kare ilerler.";
  }
  if(/ofsayt.*(?:nedir|ne demek|nasil olur)/u.test(t))return "Takım arkadaşı topa oynadığı anda hücumcu rakip yarı alanda hem toptan hem sondan ikinci rakipten kale çizgisine daha yakınsa ofsayt pozisyonundadır. Kol ve eller sayılmaz. İhlal için oyuna aktif katılması gerekir. Doğrudan taç, kale vuruşu veya köşe vuruşundan top alındığında ofsayt olmaz.";
}
export function atlasAnswer(t:string){
  const answer=atlas(t);
  if(answer)return {answer};
}

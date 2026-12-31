import type { Locale } from "./site";

// Original, labelled utterances, separated by |. Independent languages share
// labels, not parameters. "other" includes close but inappropriate matches.
export const samples = {
  heading: {
    tr:"bir fotoğraf başlığı yaz|gezime başlık bul|tek cümlelik başlık istiyorum|yazıma etkileyici bir başlık önerir misin|kitap için başlık üret|afişe kısa başlık lazım",
    en:"write a headline for my blog|suggest a title|create a caption for this picture|give my story a title|short headline please",
    de:"schreibe eine Überschrift|denke dir einen Titel aus|Titel für den Artikel|eine kurze Bildunterschrift|schlag eine Überschrift vor",
    zh:"给照片写标题|请取个标题|起一个吸引人的标题|为文章拟标题|写一行图注"
  },
  naming: {
    tr:"grubuma ad bul|uygulamaya isim üret|mağaza için isim önerir misin|yeni bir kanala yaratıcı isim lazım|kulübe ad ver|ad önerisi arıyorum|dükkanıma isim bul",
    en:"suggest a name for my club|name my business|come up with a name|what should I call my podcast|find a catchy name",
    de:"schlage einen Namen vor|wie soll mein Laden heißen|finde einen Namen|gib dem Projekt einen Namen|Name für einen Podcast",
    zh:"为商店起名|给社团取个名字|想个新名字|帮我给节目取名|叫什么名字好"
  },
  message: {
    tr:"ekip için motive edici mesaj yaz|iş arkadaşlarıma kısa bir not hazırla|arkadaşıma kutlama mesajı|takıma cesaret veren bir cümle yaz|yeni proje için ekibe moral ver|teşekkür notu yazar mısın|doğum günü dileği yaz|motivasyon mesajı hazırla",
    en:"write a note to my team|encourage the group with a short message|write birthday wishes|draft a thank you note|send an encouraging line to the team",
    de:"kurze Nachricht an das Team|schreibe eine motivierende Notiz|formuliere einen Dank|Glückwünsche zum Geburtstag schreiben|mach meinem Team Mut",
    zh:"给团队写一条消息|写一句鼓励大家的话|写生日祝福|写一张感谢卡|为同事写一段加油的话"
  },
  pantry: {
    tr:"mutfakta soğanım var ne pişireyim|bu malzemelerle ne hazırlasam|akşama ne yemek yapsam|pirinçle kolay bir tarif|evde sebzeler var nasıl değerlendiririm|dolapta yoğurt var ne yapabilirim|öğlen için ne pişirsem|elimde patates var ne çıkar",
    en:"what can I cook with these ingredients|I have rice and vegetables|what could I make for dinner|recipe using leftover carrots|meal idea with these ingredients",
    de:"was kann ich daraus kochen|ich habe Gemüse zu Hause|was koche ich heute Abend|Rezept mit Reis|welches Essen kann ich machen",
    zh:"我有一些食材能做什么菜|今晚吃什么|能煮什么饭|只剩米和蔬菜怎么做|可以做什么晚餐"
  },
  absorption: {
    tr:"ses emilimi nasıl oluyor|kar örtüsü gürültüyü nasıl azaltır|karlı günlerdeki sessizlik|akustik sünger sesi neden emer|karda sesler niçin boğuk|kar ses yutar mı|kar sonrası ortam sessizleşiyor|karın gürültüye etkisi|sokaklar karla kaplandığında sesler azalır mı",
    en:"how does sound absorption work|why does snow muffle noise|fresh snow makes everything quiet|why is acoustic foam effective|snow absorbs sound",
    de:"warum schluckt Schnee Schall|Stille nach dem Schneefall|Schallabsorption im Schaumstoff|warum ist es bei Schnee so leise",
    zh:"雪能吸音吗|下雪后为什么安静|吸音海绵原理|雪地里的声音变小|大雪后很安静"
  },
  echo: {
    tr:"boş odada ses neden yankılanır|yankı nasıl önlenir|evdeki yankıdan nasıl kurtulurum|ses yankısını azaltma|odam çok yankılı",
    en:"how do I reduce echo|sound reverberates in the room|why do empty rooms echo|cut down room reverb",
    de:"Hall im Zimmer reduzieren|warum hallen leere Räume|was hilft gegen Echo|Nachhall mindern",
    zh:"房间有回声怎么办|空屋为什么有回音|减少混响|怎样减轻回声|大厅的回声很响"
  },
  lid: {
    tr:"sıkışan kavanozu nasıl açarım|açılmayan kapak için önerin var mı|cam kavanozun kapağını çeviremiyorum|kavanoz açılmıyor|sıkı kapak nasıl gevşer|konserve kapağını açamadım",
    en:"jar won't open|how to loosen a tight lid|can't twist the lid off|stuck lid on glass jar",
    de:"Deckel sitzt fest|Glas lässt sich nicht öffnen|wie lockere ich den Schraubdeckel|ich kriege das Glas nicht auf",
    zh:"拧不开盖子怎么办|罐头太紧|瓶盖卡住了|怎样拧开罐盖|如何打开很紧的罐子"
  },
  dew: {
    tr:"cam niçin buğu yapar|ayna buğulanması nasıl önlenir|soğuk bardak neden terler|camdaki yoğuşma nasıl olur|gözlük camım buharlandı|gözlüklerde buğu nasıl giderilir|gözlük takınca camlar buğulanır mı",
    en:"why does a mirror fog up|condensation on glass|why does a cold drink sweat|my glasses steam up indoors",
    de:"warum beschlägt die Brille|Kondenswasser am Fenster|warum beschlagen Spiegel|kaltes Glas wird nass",
    zh:"镜子起雾的原因|眼镜为什么有雾气|冷饮杯外的水珠|窗户凝结水汽|镜片上起雾"
  },
  static: {
    tr:"kazak neden elektrikleniyor|saçımda statik elektrik var|kapı kolundan küçük kıvılcım çıkıyor|yün kıyafetler çıtırdıyor|kıyafetlerde elektriklenme|kazağı giyerken çıtırtı geliyor|kazağımdan kıvılcımlar çıkıyor",
    en:"static electricity in clothes|why does my sweater crackle|static shock from doorknob|my hair stands up when I take off a hat",
    de:"Pullover knistert beim Ausziehen|statische Aufladung der Haare|Kleidung elektrisch aufgeladen|kleiner Funke an der Türklinke",
    zh:"毛衣静电噼啪响|摸门把手有静电|脱衣服为什么有火花|头发起静电"
  },
  thermal: {
    tr:"metal neden soğuk gelir|tahta ve demirin ısı iletimi|aynı sıcaklıkta farklı hissetmek|mermer halıdan daha soğuk|çelik neden soğuk hissettirir|metalden farklı olarak ahşap sıcak geliyor|demir sıcaklığı niye farklı hissettiriyor",
    en:"why does metal feel cold|heat transfer from wood versus steel|tile feels colder than carpet|different materials at the same temperature",
    de:"Metall fühlt sich kalt an|Holz und Metall Wärmeleitung|warum sind Fliesen kälter als Teppich|gleiche Temperatur und kaltes Gefühl",
    zh:"金属摸起来冷|木头和铁的导热性|地砖比地毯凉|同样温度手感不同"
  },
  other: {
    tr:"kar nasıl oluşuyor|kar yağışı ne zaman|boş kavanozla ne yapılır|kavanoz kapağı ne işe yarar|sesi neden çıkmıyor|kapağın çapını ölç|sabah karı hakkında şiir yaz|kitabın ismi ne|adım ne|mesajımı çevir|proje planı yap|buğday nasıl yetişir|yemek maliyeti|pirinç fiyatları|takım kaç puan aldı|hatırladığın notları oku|ısıl genleşme nedir|yeni yıl hangi gün|kısa bir hikaye anlat|bugün neden böyle hissediyorum",
    en:"is it going to snow|explain the title|what is my name|please remember my name|how much snow is forecast|clean a glass jar|what is the weather|what did I write|how do I measure heat|price of rice|write a story about a mirror|door is stuck|can I eat this",
    de:"wann schneit es|wie heiße ich|kennst du meinen Namen|was kostet das|was ist Glas|Schnee Gedicht|Nachricht lesen|Reis Preis|Geschichte über einen Spiegel|Tür klemmt",
    zh:"会下雪吗|什么是玻璃|我的名字|我叫什么|镜子的故事|今天的天气|读消息|现在米价|怎么洗罐子|标题是什么"
  }
} satisfies Record<string,Record<Locale,string>>;
export type Route=keyof typeof samples;

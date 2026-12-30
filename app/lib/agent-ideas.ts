import type { Locale } from "./site";
import type { QuickResult } from "./agent-scenarios";
import { showNumber } from "./agent-math";

const say=(locale:Locale)=>(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
const mealRequest=/aksam (?:yemegi|ne (?:yapsam|pisir|yesem))|ne (?:yemek yap|pisir|yesem)|yemek oner|what (?:can|should) i (?:cook|make for dinner)|dinner ideas?|was (?:kann|soll) ich kochen|abendessen|晚饭|晚餐|做什么菜|吃什么/u;
const food=[
  [/yumurta|eggs?\b|eier|鸡蛋/u,/domates|tomato|tomate|番茄|西红柿/u,/biber|pepper|paprika|辣椒|甜椒/u],
  [/makarna|pasta\b|nudeln|意面/u,/domates|tomato|tomate|番茄|西红柿/u],
  [/patates|potato|kartoffel|土豆/u,/yumurta|eggs?\b|eier|鸡蛋/u],
  [/nohut|chickpea|kichererbse|鹰嘴豆/u,/yogurt|yoghurt|joghurt|酸奶/u],
  [/mercimek|lentil|linsen|扁豆/u,/havuc|carrot|karotte|mohre|胡萝卜/u]
];
function portions(s:string){
  return s.match(/(\d{1,3})\s*(?:kisilik|kisiye|kisi|people|servings?|personen|portionen|人份?|份)(?!\p{N})/u);
}

function kitchen(t:string,lang:Locale,previous:string[]):QuickResult|undefined {
  const l=say(lang);
  const next=l("4 kişilik olsun","For 4 people","Für 4 Personen","做4人份");
  let recipe=-1,n=2,asked=false,context=false;
  for(const s of [...previous,t]){
    context=false;
    if(/fiyat|ne kadar tutar|cost|price|kosten|preis|价格|alerji|allerg|intoleran|过敏|istemiyorum|olmasin|haric|without|don't|no eggs|ohne|不要|不吃|yok\b/u.test(s)){recipe=-1;asked=false;continue;}
    const count=portions(s);
    const ask=mealRequest.test(s);
    const index=food.findIndex(pair=>pair.every(r=>r.test(s)));
    if(index>=0&&(ask||asked||/evde|elimde| var\b|tarif|i have|recipe|ich habe|rezept|我有|家里|食谱/u.test(s))){
      recipe=index;
      context=asked&&!ask;
      n=count?+count[1]:2;
      asked=false;
    }else if(ask){
      asked=true;recipe=-1;
    }else if(recipe>=0&&s.length<48&&count&&/^(?:peki |for |fur |make it |做|改成)?\d+\s*(?:kisilik|kisiye|kisi|people|servings?|personen|portionen|人份?|份)(?: olsun| yap| lutfen| instead| bitte|呢)?$/u.test(s)){
      n=+count[1];context=true;
    }else if(recipe>=0&&/^(?:iki kati(?: malzeme lazim)?|iki katina cikar|double (?:it|the recipe)|doppelte menge|verdoppeln|翻倍|加倍)$/u.test(s)){
      n*=2;context=true;
    }else{recipe=-1;asked=false;}
  }
  if(asked)return {answer:l(
    "Hızlı bir akşam yemeği için domatesli makarna, tek tavada bir şey istersen patatesli yumurta yapabilirsin. Evde hangi iki üç malzeme var? Kaç kişilik olduğunu da yazarsan miktarları ayarlayabilirim.",
    "Tomato pasta is quick. A potato and egg skillet uses just one pan. Which two or three ingredients do you have and how many people are eating?",
    "Tomatennudeln gehen schnell. Kartoffeln mit Ei brauchen nur eine Pfanne. Welche zwei oder drei Zutaten hast du da und wie viele essen mit?",
    "赶时间可以做番茄意面，想少洗锅可以做土豆煎蛋。手边有哪些食材？几个人吃？我可以帮你换算用量。"),
    suggestions:[l("Evde patates ve yumurta var","I have potatoes and eggs","Ich habe Kartoffeln und Eier","我有土豆和鸡蛋")]};
  if(recipe<0)return;
  if(n<1||n>50)return {answer:l("1 ile 50 arasında bir kişi sayısı yaz.","Choose 1–50 servings.","Wähle 1 bis 50 Portionen.","请输入 1 到 50 之间的份数。")};
  const f=(a:number)=>showNumber(lang,n*a);
  const entries=[
    l("Menemen\n"+f(2)+" yumurta, "+n+" domates, "+n+" biber.\nBiberleri az yağda yumuşat. Doğranmış domatesi ekleyip fazla suyunu çektir. Yumurtaları kır, kısık ateşte tamamen pişir.",
      "Menemen\n"+f(2)+" eggs, "+n+" tomato(es), "+n+" pepper(s).\nSoften the sliced peppers in a little oil. Cook down the chopped tomatoes. Stir in the eggs over low heat until fully set.",
      "Menemen\nEier × "+f(2)+", Tomaten × "+n+", Paprika × "+n+".\nPaprika in etwas Öl anbraten. Gewürfelte Tomaten einkochen. Die Eier einrühren und bei kleiner Hitze durchgaren.",
      "土耳其番茄炒蛋\n鸡蛋 "+f(2)+" 个，番茄和甜椒各 "+n+" 个。\n少油炒软甜椒，放入番茄丁收汁，再加鸡蛋，小火翻炒至完全凝固。"),
    l("Domatesli makarna\n"+f(90)+" g kuru makarna ve "+f(150)+" g domates.\nDomatesi rendeleyip koyulaşana kadar pişir. Makarnayı paketindeki süreye göre haşla. Biraz makarna suyuyla sosu açıp makarnayla karıştır.",
      "Tomato pasta\n"+f(90)+" g dry pasta and "+f(150)+" g tomatoes.\nSimmer grated tomatoes until thick. Cook pasta as directed on the pack. Add a splash of pasta water to bring the sauce together.",
      "Tomatennudeln\n"+f(90)+" g Nudeln und "+f(150)+" g Tomaten.\nGeriebene Tomaten einkochen. Nudeln nach Packungsangabe kochen und mit etwas Kochwasser unter die Sauce heben.",
      "番茄意面\n干意面 "+f(90)+" 克，番茄 "+f(150)+" 克。\n番茄切碎煮浓。意面按包装说明煮熟，留少量面汤和酱汁一起拌匀。"),
    l("Patatesli yumurta\n"+f(180)+" g patates ve "+f(2)+" yumurta.\nPatatesi küçük küplere doğra. Az yağda kapak kapalı yumuşat, kapağı açıp kızart. Çırpılmış yumurtaları ekle ve tamamen pişir.",
      "Potato and egg skillet\n"+f(180)+" g potatoes and "+f(2)+" eggs.\nDice the potatoes. Cook covered with a little oil until tender, then brown uncovered. Pour in beaten eggs and cook until fully set.",
      "Kartoffelpfanne\n"+f(180)+" g Kartoffeln und "+f(2)+" Eier.\nKartoffelwürfel in wenig Öl zugedeckt weich garen, dann offen bräunen. Verquirlte Eier dazugeben und durchgaren.",
      "土豆煎蛋\n土豆 "+f(180)+" 克，鸡蛋 "+f(2)+" 个。\n土豆切小丁，少油焖软，揭盖煎至金黄。倒入蛋液，煎至完全凝固。"),
    l("Yoğurtlu nohut\n"+f(130)+" g haşlanmış nohut ve "+f(90)+" g yoğurt.\nNohutları süz. Yarısını çatalla ezip yoğurda karıştır. Kalanını üzerine koy. Varsa limon ve nane ekle.",
      "Chickpea yogurt bowl\n"+f(130)+" g cooked chickpeas and "+f(90)+" g yogurt.\nDrain the chickpeas. Mash half into the yogurt, spoon the rest on top and finish with lemon or mint if available.",
      "Kichererbsen mit Joghurt\n"+f(130)+" g gekochte Kichererbsen und "+f(90)+" g Joghurt.\nAbtropfen lassen. Die Hälfte zerdrücken und unter den Joghurt heben. Den Rest daraufgeben, nach Wunsch mit Minze würzen.",
      "酸奶鹰嘴豆\n熟鹰嘴豆 "+f(130)+" 克，酸奶 "+f(90)+" 克。\n沥干豆子，压碎一半拌入酸奶。另一半铺在上面，有薄荷或柠檬可以加一点。"),
    l("Havuçlu mercimek çorbası\n"+f(60)+" g kırmızı mercimek, "+f(50)+" g havuç, "+f(350)+" ml su.\nMercimeği yıka. Rendelenmiş havuç ve suyla kaynat. Kısık ateşte iyice yumuşayınca ezerek kıvamını ayarla.",
      "Carrot and lentil soup\n"+f(60)+" g red lentils, "+f(50)+" g carrots, "+f(350)+" ml water.\nRinse the lentils. Bring to a boil with grated carrots and water. Simmer until soft and mash to thicken.",
      "Möhren-Linsen-Suppe\n"+f(60)+" g rote Linsen, "+f(50)+" g Möhren und "+f(350)+" ml Wasser.\nLinsen abspülen, mit geriebenen Möhren und Wasser aufkochen. Weich köcheln lassen und zerdrücken.",
      "胡萝卜红扁豆汤\n红扁豆 "+f(60)+" 克，胡萝卜 "+f(50)+" 克，水 "+f(350)+" 毫升。\n洗净扁豆，加入胡萝卜丝和水，煮沸后转小火，煮软后压成浓汤。")
  ];
  return {answer:l(n+" kişilik",n===1?"1 serving":n+" servings",n===1?"1 Portion":n+" Portionen",n+" 人份")+" · "+entries[recipe],
    usedContext:context,suggestions:n===4?[]:[next]};
}


function study(t:string,locale:Locale,prior:string[]):QuickResult|undefined{
  const l=say(locale);
  const task=/ders calis|sinav|calisma plani|study |exam |lernen|lernplan|prufung|学习|复习|备考/u;
  const plan=/plan|program|ayir|bol|teile|计划|安排/u;
  const duration=/(\d{1,3})\s*(?:-?\s*)(dakika|dk\b|minuten|minutes?|min\b|saat|hours?|stunden?|分钟|小时)/u;
  const last=prior.at(-1)??"";
  const edit=task.test(last)&&plan.test(last)&&/^(?:peki |make it |nur |改成)?\d+\s*(?:dakika|dk|minuten|minutes?|saat|hours?|stunden?|分钟|小时)(?: olsun| yap| instead|呢)?$/u.test(t);
  if(!edit&&(!task.test(t)||!plan.test(t)))return;
  if((t.match(/\d+/gu)??[]).length!==1||/per day|gunde|her gun|taglich|每天|hafta|week|woche|周/u.test(t))return;
  const m=t.match(duration);
  if(!m)return;
  const total=+m[1]*(/saat|hour|stunde|小时/u.test(m[2])?60:1);
  if(total<10||total>240)return;
  const intro=Math.min(5,Math.floor(total/5)),review=Math.max(2,Math.round(total*.12));
  const blocks=Math.ceil((total-intro-review)/30);
  const work=total-intro-review-(blocks-1)*5;
  let at=0;
  const line=(n:number,what:string)=>{const start=at;at+=n;return start+"–"+at+" "+l("dk","min","Min.","分钟")+" · "+what;};
  const tasks=[
    l("Bir konuyu çalış. Notları kapatıp üç ana fikri yaz.","Study one topic, then close your notes and write three key ideas.","Lies ein Thema und notiere danach aus dem Kopf drei Kerngedanken.","学习一个主题，合上笔记，写出三个要点。"),
    l("Notlara bakmadan soru çöz. Takıldığın yeri işaretle.","Try practice questions without notes. Mark where you get stuck.","Löse Aufgaben ohne Notizen. Markiere schwierige Stellen.","不看笔记做练习，标出卡住的地方。"),
    l("Hataları incele ve bir soruyu baştan çöz.","Review mistakes and redo one problem from scratch.","Prüfe Fehler und löse eine Aufgabe noch einmal von vorn.","分析错因，独立重做一道错题。")
  ];
  const lines=[line(intro,l("Hedefini tek bir soruya dönüştür.","Set one question to answer.","Formuliere eine Leitfrage.","写下这次学习要回答的一个问题。"))];
  for(let i=0;i<blocks;i++){
    if(i)lines.push(line(5,l("Mola ver, ekrandan uzaklaş.","Take a screen break.","Pause ohne Bildschirm.","离开屏幕休息。")));
    lines.push(line(Math.floor(work/blocks)+Number(i<work%blocks),tasks[i%tasks.length]));
  }
  lines.push(line(review,l("İlk soruyu yanıtla. Yarın tekrar edeceğin noktayı seç.","Answer the opening question and pick one point to revisit tomorrow.","Beantworte die Leitfrage und wähle einen Punkt für morgen.","回答开头的问题，选一个明天复习的要点。")));
  return {answer:lines.join("\n"),usedContext:edit};
}

function explain(t:string,locale:Locale,prior:string[]):QuickResult|undefined{
  const l=say(locale);
  const simple=/^(?:bunu |biraz |daha |even |noch |再)*(?:basit(?:ce)? anlat|sadelestir|(?:bir )?cocuga anlat(?:ir misin)?|explain (?:it )?to a child|simpler|explain (?:it )?simply|einfacher(?: erklaren)?|简单一点|说简单点)$/u;
  const follow=simple.test(t);
  const s=follow?prior.at(-1)??"":t;
  if(!/nasil|neden|niye|nedir|anlat|acikla|why|how |what |explain|wie |warum|was ist|erklar|怎么|为什么|如何|什么/u.test(s)||
    /yaz|siir|hikaye|fiyat|bugun|weather|today|write|poem|schreib|heute|今天|写|画|\d/u.test(s))return;
  const short=follow||/basit|cocuk|simply|child|einfach|kindern|简单|小朋友/u.test(s);
  let answer="";
  if(short && /yagmur|rain\b|regen\b|雨/u.test(s) && !/rainbow|regenbogen|gokkusagi|彩虹/u.test(s))
    answer=l("Bulutlar minicik su damlalarıyla doludur. Damlalar birleşip ağırlaşınca hava onları taşıyamaz. Yere düşen damlalara yağmur deriz.",
      "Tiny drops of water join in clouds. When the air cannot hold them up, they fall as rain.",
      "Im Wolkenhimmel verbinden sich winzige Tropfen. Werden sie zu schwer für die aufsteigende Luft, fallen sie als Regen.",
      "云里的小水滴聚在一起，变得越来越重。上升的空气托不住它们时，水滴就落下来，成了雨。");
  else if(/gokkusagi|gok kusagi|rainbow|regenbogen|彩虹/u.test(s))answer=short?
    l("Güneş ışığında pek çok renk bir aradadır. Yağmur damlaları bu renkleri ayırır. Gözümüze her renkten ışık biraz farklı bir yönden gelir.",
      "Sunlight contains many colors. Raindrops separate them and each color reaches your eyes from a slightly different direction.",
      "Im Sonnenlicht stecken viele Farben. Regentropfen trennen sie. Jede Farbe kommt aus einer etwas anderen Richtung bei dir an.",
      "阳光里有许多颜色。雨滴把它们分开，不同颜色的光从稍微不同的方向进入眼睛。"):
    l("Güneş ışığı su damlasına girerken kırılır, içeride yansır ve çıkarken tekrar kırılır. Her renk farklı açıyla saptığı için renkleri ayrı şeritler halinde görürüz.\nGüneş arkandayken önündeki yağmura bak. Bir bahçe fıskiyesinin ince damlalarında da aynı etkiyi görebilirsin.",
      "Light bends on entering a raindrop, reflects inside it and bends again on leaving. Different colors bend by different amounts, so you see separate bands. With the sun behind you, look for the same effect in sprinkler mist.",
      "Das Licht wird beim Eintritt in den Tropfen gebrochen, innen reflektiert und beim Austritt erneut gebrochen. Die Farben werden unterschiedlich stark abgelenkt. Mit der Sonne im Rücken sieht man das auch im Sprühnebel eines Rasensprengers.",
      "阳光进入水滴时折射，在内部反射，离开时再次折射。不同颜色的光偏折角度不同，于是形成彩色条带。背对太阳看洒水器的水雾，也能观察到这一现象。");
  else if(/gokyuzu|gok yuzu|\bsky\b|himmel|天空/u.test(s)&&/mavi|blue|blau|蓝/u.test(s))answer=short?
    l("Hava, güneş ışığının mavi kısmını her yöne daha çok dağıtır. Bu yüzden yukarı baktığında her taraftan mavi ışık gelir.","Air scatters blue light especially well, so blue light reaches you from all over the sky.","Die Luft streut blaues Licht besonders stark. Es kommt deshalb aus allen Himmelsrichtungen zu dir.","空气特别容易把蓝光散向各处，所以你从天空各个方向都能看到蓝光。"):
    l("Havadaki moleküller kısa dalga boylu mavi ışığı kırmızıya göre daha güçlü saçar. Buna Rayleigh saçılması denir. Gün batımında ışık daha uzun bir atmosfer yolu geçer ve doğrudan ulaşan ışıkta kırmızı ile turuncu baskın kalır.",
      "Air molecules scatter shorter blue wavelengths more strongly than red ones. This is Rayleigh scattering. At sunset, light crosses more atmosphere, so the direct light looks redder.",
      "Luftmoleküle streuen kurzwelliges blaues Licht stärker als rotes. Das heißt Rayleigh-Streuung. Abends ist der Weg durch die Atmosphäre länger, sodass das direkte Licht rötlicher wirkt.",
      "空气分子对短波蓝光的散射比对红光更强，这叫瑞利散射。日落时阳光穿过更厚的大气层，直射光就显得偏红。");
  else if(/mevsimler|seasons|jahreszeiten|四季/u.test(s)&&/olus|neden|niye|why|how |warum|entsteh|形成|为什么/u.test(s))answer=short?
    l("Dünya eğik durur. Güneş’e dönük yarımkürede günler daha uzun olur ve yer daha çok ısınır.","Earth is tilted. The half leaning toward the sun gets longer days and warms more.","Die Erde ist geneigt. Die zur Sonne geneigte Hälfte hat längere Tage und erwärmt sich stärker.","地轴是倾斜的。朝向太阳的半球白天更长，地面获得的热量更多。"):
    l("Dünya’nın dönme ekseni yörünge düzlemine dik doğrultudan yaklaşık 23,4° eğiktir. Dünya Güneş’in çevresinde dönerken ışınların geliş açısı ve gün uzunluğu değişir. Haziranda kuzeyde yaz yaşanırken güneyde kış olması bundandır.",
      "Earth’s axis tilts about 23.4° from the perpendicular to its orbit. As Earth orbits the sun, daylight length and the angle of sunlight change. June brings summer to the north and winter to the south.",
      "Die Erdachse ist um rund 23,4° gegen die Senkrechte zur Bahnebene geneigt. Im Jahreslauf ändern sich Tageslänge und Einfallswinkel des Lichts. Im Juni ist im Norden Sommer und im Süden Winter.",
      "地轴与轨道平面的垂线约成 23.4°。地球公转时，日照时长和阳光入射角发生变化，因此六月北半球是夏季，南半球是冬季。");
  if(answer)return {answer,usedContext:follow,suggestions:short?[]:[l("Daha basit anlat","Explain it simply","Einfacher erklären","说简单点")]};
}


function writing(t:string,locale:Locale,prior:string[]):QuickResult|undefined{
  const l=say(locale);
  const short=/^(?:daha kisa(?: yaz)?|kisalt|shorter|make it shorter|kurzer|简短一点)$/u.test(t);
  const s=short?prior.at(-1)??"":t;
  if(/yazma\b|do not|don't|nicht|不要|analiz|incele|ozetle|analy[sz]|translate|cevir|翻译/u.test(s))return;
  if(/is basvurusu|job application|apply for a job|bewerbung|求职/u.test(s)&&/mail|e-posta|eposta|posta|anschreiben|邮件/u.test(s)&&/yaz|hazirla|ornek|draft|write|compose|schreib|verfass|写/u.test(s)){
    const subject=l("Konu: [Pozisyon] başvurusu","Subject: Application for [role]","Betreff: Bewerbung als [Position]","主题：[职位] 应聘申请");
    const greeting=l("Merhaba,","Dear hiring team,","Guten Tag,","招聘团队您好，");
    const opening=l("[Pozisyon] ilanınıza başvurmak istiyorum.","I’m applying for the [role] position.","ich bewerbe mich auf die Stelle als [Position].","我想应聘贵公司的[职位]岗位。");
    const proof=l("[Proje] kapsamında [yaptığın işi] üstlendim ve [somut sonuç] elde ettim. Bu deneyimi ekibinizde [ilandaki hedef] için kullanmak isterim.",
      "On [project], I took responsibility for [task] and achieved [specific result]. I’d like to apply that experience to [goal from the posting].",
      "Im Projekt [Projekt] habe ich [Aufgabe] übernommen und [konkretes Ergebnis] erreicht. Diese Erfahrung möchte ich für [Ziel der Stelle] einsetzen.",
      "在[项目]中，我负责[具体任务]，取得了[实际成果]。希望把这段经验用于[招聘需求]。");
    const close=l("Uygun olduğunuzda deneyimlerimi bir görüşmede paylaşmaktan memnuniyet duyarım.\n\nİyi çalışmalar,\n[Ad Soyad]",
      "I’d welcome the opportunity to discuss my experience with you.\n\nBest regards,\n[Name]",
      "Über ein persönliches Gespräch freue ich mich.\n\nMit freundlichen Grüßen\n[Name]",
      "期待有机会与您进一步交流。感谢您的时间！\n\n[姓名]");
    return {answer:[subject,greeting,opening+(short?"":" "+proof),close].join("\n\n"),usedContext:short,suggestions:short?[]:[l("Kısalt","Make it shorter","Kürzer","简短一点")]};
  }
  if(/siir|poem|gedicht|诗/u.test(s)&&/yaz|olu[sş]tur|write|compose|schreib|dicht|写/u.test(s)&&
    !/tarz|gibi|by |style|stil|im stil|模仿|歌词|lyrics|sarki/u.test(s)){
    const scene=[
      [/yagmur|rain\b|regen|雨/u,l("Camda iki damla yarışıyor,\nbiri duruyor yolun yarısında.\nÖteki dönüp onu bulunca\nbir sokak daha açılıyor suda.",
        "Two raindrops race across the pane.\nOne rests halfway down the glass.\nThe other swerves to pick it up.\nA street appears where both have passed.",
        "Zwei Tropfen rennen übers Glas.\nEiner hält auf halber Strecke.\nDer zweite holt ihn leise ab.\nIm Wasser wächst die Straßenecke.",
        "两滴雨在窗上赛跑，\n一滴停在半山腰。\n另一滴拐回来牵它，\n水里又多了一条街道。")],
      [/deniz|okyanus|\bsea\b|ocean|meer|海/u,l("Kıyıya bir çizgi çektim,\ndeniz altını imzaladı.\nDöndüm, baktım, ikimizin de\nyerine bir martı konmuş.",
        "I drew a line along the sand.\nThe sea signed underneath.\nWhen I looked back, a gull stood there\nin place of both our names.",
        "Ich zog im Sand einen Strich,\ndas Meer unterschrieb darunter.\nAls ich mich umdrehte, stand eine Möwe\ndort, wo unsere Namen waren.",
        "我在沙上画一条线，\n海在下面签了名。\n回头时，一只海鸥\n站在我们名字的位置。")],
      [/gece|night|nacht|夜/u,l("Gece dükkânları kapattı,\nbir tek ayın ışığı kaldı.\nCebimdeki son bozukluğu\nbir dileğe çevirdim.",
        "Night has closed the shops.\nOne lamp is left, the moon.\nI turn the last coin in my coat\ninto a wish.",
        "Die Nacht schließt alle Läden.\nNur der Mond lässt Licht an.\nDie letzte Münze in der Tasche\ntausche ich gegen einen Wunsch.",
        "夜把小店一一关上，\n只剩月亮还亮着灯。\n我把衣兜里最后一枚硬币，\n换成了一个愿望。")]
    ] as const;
    const found=scene.find(([re])=>re.test(s));
    if(found&&!short)return {answer:found[1]};
  }
}

function colorAdvice(t:string,locale:Locale):QuickResult|undefined{
  if(!/logo|afis|poster|plakat|海报|标志|sunum|presentation|prasentation|演示/u.test(t)||
     !/hangi renk|renk oner|palet oner|what colou?r|which colou?r|suggest .*palette|welche farb|配色|什么颜色/u.test(t))return;
  const l=say(locale);
  const cool=/teknoloji|sade|tech|calm|ruhig|科技|简约/u.test(t);
  const [paper,ink,accent]=cool?["#EAF5FA","#122642","#00756C"]:["#FFF1D7","#302142","#CB4627"];
  const answer=l("Açık zeminde koyu yazı kullan. Vurgu rengini tek bir ayrıntıya ayır.",
    "Use dark lettering on a light background. Reserve the accent for one detail.",
    "Setze dunkle Schrift auf einen hellen Grund. Nutze die Akzentfarbe für ein einziges Detail.",
    "浅色背景配深色文字，强调色只用在一个细节上。")+"\n"+
    l("Zemin","Background","Hintergrund","背景")+" "+paper+" · "+l("Yazı","Text","Schrift","文字")+" "+ink+" · "+l("Vurgu","Accent","Akzent","强调色")+" "+accent+
    "\n"+l("Küçük boyutta ve siyah beyaz önizle. Şekil kayboluyorsa ince çizgileri kalınlaştır.",
    "Preview it small and in grayscale. Thicken fine lines if the shape disappears.",
    "Prüfe die Form klein und in Graustufen. Verstärke feine Linien, wenn die Form verschwindet.",
    "缩小并用灰度预览。如果轮廓不清晰，加粗细线。");
  return {answer,suggestions:[l("“Merhaba” başlıklı "+paper+" zeminli kare afiş tasarla",'Create a square poster titled "Hello" with background '+paper,
    'Gestalte ein quadratisches Plakat „Hallo“ mit Hintergrund '+paper,"设计方形海报《你好》，背景"+paper)]};
}

export function dailyIdeas(t:string,locale:Locale,prior:string[]){
  if(!t||/yapma\b|istemiyorum|do not|don't|不要/u.test(t))return;
  return writing(t,locale,prior)??study(t,locale,prior)??explain(t,locale,prior)??colorAdvice(t,locale)??kitchen(t,locale,prior);
}

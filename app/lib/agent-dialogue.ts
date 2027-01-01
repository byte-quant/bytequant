import {understandQuestion} from "./agent-language";
import {fold} from "./search-text";
import type {LocalAIConversationTurn as Turn} from "./local-ai";
import type {Locale} from "./site";

const words=(locale:Locale)=>(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
const clean=(text:string)=>fold(text.trim()).replace(/[?!.。？！]+$/u,"");
const math=/\d\s*[×÷+*/−=]|\d\s*%|yuzde\s*\d|%\s*\d/u;
const first=/\b(?:ilk|basta|basinda|first|earliest|erste\w*)\b|最早|最初/u;
const recall=/hatirl|konusmustuk|demistim|sormustum|soylemistim|daha once|mesajim|onceki|ilk .{0,35}neydi|ne demistim|previous|earlier|did (?:i|we) (?:ask|mention|say|discuss)|remember|vorhin|erinner|gesprochen|之前|刚才|记得|最早/u;
const person=/bilim insan|fizikci|kimyager|scientist|physicist|chemist|wissenschaftler|physiker|科学家|物理学家/u;
const profileQuestion=/adim(?:i| ne)|ismim|yasadigim|nerede yasiyorum|hangi sehirdeyim|my name|where (?:do i live|i live)|mein name|wo wohne ich|我的名字|我叫什么|我住在哪/u;

function identity(goal:string){
  const name=goal.match(/^(?:(?:(?:merhaba|selam|hello|hi|hallo)[ ,.!]*)?(?:(?:benim )?ad[ıi]m|ismim|my name is|ich hei(?:ß|ss)e|mein name ist)\s+|我叫\s*)([\p{L}\p{M}’'-]{2,30})/iu)?.[1];
  const city=goal.match(/(?:^|[\s,])([\p{L}.-]{2,30})['’](?:da|de|ta|te) (?:yaşıyorum|oturuyorum)/iu)?.[1] ??
    goal.match(/(?:i live in|ich wohne in|我住在)\s*([\p{L}.-]{2,30})/iu)?.[1];
  return {name:name && !/^(ne|nedir|neydi|nasıl|ad[ıi]m|sayısı|sayaci|what|was|什么)$/iu.test(name)?name:undefined,city};
}

// Recall user-supplied facts only from this local conversation. A quoted file,
// another language, a search result or a generated answer is never a profile.
export function recallAnswer(input:string,locale:Locale,turns:Turn[]) {
  const t=clean(input);
  const l=words(locale);
  const history=turns.filter(x=>x.locale===locale && x.intent!=="workflow" && !x.lookup && !/[\n📎🖼]/u.test(x.goal));
  // A preference is only learned from an explicit first-person statement.
  // Keep a short, literal value. Never infer it from the assistant's answer.
  const colour=/^(?:(?:en sevdiğim renk|favori rengim|my favou?rite colou?r is|meine lieblingsfarbe ist)\s+|我最喜欢的颜色是)([\p{L} ]{1,28})[。.!]?$/iu;
  const preference=(goal:string)=>{
    const value=goal.match(colour)?.[1]?.trim();
    if(value && !/^(?:ne|nedir|neydi|hangisi|what|was|什么)$/iu.test(value)) return value;
  };
  if(preference(input)) return l("Bu sohbette renk önerilerinde bunu dikkate alırım.","I’ll keep that in mind for colour suggestions in this chat.","Das berücksichtige ich bei Farbvorschlägen in diesem Chat.","这次聊天推荐颜色时我会考虑你的喜好。");
  if(/(?:sevdigim renk|favori rengim|my favou?rite colou?r|meine lieblingsfarbe|我最喜欢的颜色)/u.test(t) && /neydi| nedir| ne$|hangisi|hatirl|what|remember|welche|was ist|什么|记得/u.test(t)){
    const value=history.filter(x=>!x.web).reverse().map(x=>preference(x.goal)).find(Boolean);
    return value?l("En sevdiğin renk ","Your favourite colour is ","Deine Lieblingsfarbe ist ","你最喜欢的颜色是")+value+(locale==="zh"?"。":"."):
      l("Bu sohbette renk tercihini görmedim. En çok hangi rengi seviyorsun?","What colour do you like best?","Welche Farbe magst du am liebsten?","你最喜欢什么颜色？");
  }
  const self=identity(input);
  if(self.name && self.city) return l("Memnun oldum, "+self.name+". Yaşadığın şehri de "+self.city+" olarak hatırlayacağım. Bugün neler yapıyorsun?",
    "Nice to meet you, "+self.name+"! How’s your day in "+self.city+"?", "Freut mich, "+self.name+"! Wie ist dein Tag in "+self.city+"?",self.name+"，很高兴认识你！今天在"+self.city+"过得怎么样？");
  if(self.name) return l("Memnun oldum, "+self.name+"! Günün nasıl gidiyor?","Nice to meet you, "+self.name+"! How’s it going?","Freut mich, "+self.name+"! Wie geht’s dir?",self.name+"，很高兴认识你！今天过得怎么样？");
  if(self.city && t.length<56) return l("Yaşadığın şehirde en çok neyi seviyorsun?","What do you like most about living in "+self.city+"?","Was gefällt dir am Leben in "+self.city+" am besten?","住在"+self.city+"，你最喜欢的是什么？");
  if (profileQuestion.test(t) && !self.name && !self.city && /hatirl|neydi|nerede yasiyorum|hangi sehir|my name|where do i live|wo wohne|我住在哪|我叫什么|adim ne|ismim ne/u.test(t)) {
    const facts=history.filter(x=>!x.web).reverse().map(x=>identity(x.goal));
    const name=facts.find(f=>f.name)?.name;
    const city=facts.find(f=>f.city)?.city;
    const parts=[];
    if(name && /adim|ismim|name|名字|我叫/u.test(t)) parts.push(l("Adın ","Your name is ","Dein Name ist ","你叫")+name);
    if(city && /sehir|yas|where|wohne|city|住/u.test(t)) parts.push(l("Yaşadığın şehir ","You live in ","Du wohnst in ","你住在")+city);
    if(parts.length) return parts.join(locale==="zh"?"。":". ")+(locale==="zh"?"。":".");
    return l("Bu sohbette bu bilgiyi bulamadım. Nasıl hitap etmemi istersin?","I can’t find that in this chat. What should I call you?","Das finde ich hier nicht. Wie darf ich dich nennen?","这段对话中没有找到这条信息。该怎么称呼你？");
  }
  if(!recall.test(t) || !history.length) return;
  if(/neler konus|ne konus|hangi konular|what (?:have|did) we (?:talk|discuss)|woruber haben wir|聊过什么/u.test(t)) {
    const topics=new Set<string>();
    for(const x of [...history].reverse()){
      if(x.usedContext || recall.test(clean(x.goal)) || identity(x.goal).name || identity(x.goal).city || /[\d]{7,}|@|parola|password|passwort|密码/iu.test(x.goal)) continue;
      topics.add(x.web?.topic || x.goal.slice(0,80));
      if(topics.size===4) break;
    }
    if(topics.size) return l("Son konuştuğumuz konular","Recent topics","Unsere letzten Themen","最近的话题")+"\n• "+Array.from(topics).reverse().join("\n• ");
  }
  const ordered=first.test(t)?history:history.reverse();
  const category=person.test(t)?person:/yuzde|percent|prozent|百分/u.test(t)?/yuzde|%|percent|prozent|百分/u:
    /hesap|result|calculation|rechnung|计算/u.test(t)?math:
    /kitap|roman|book|buch|书/u.test(t)?/yazar|kim yazdi|wrote|author|buch|autor|作者/u:
    /sehir|hava|weather|wetter|天气/u.test(t)?/hava|weather|wetter|天气/u:undefined;
  const terms=t.match(/[\p{Script=Latin}]{4,}|\p{Script=Han}{2,}/gu)?.filter(word=>
    !/^(?:daha|once|onceki|bana|senin|benim|hakkinda|sana|hangi|neydi|ilgili|what|have|earlier|previous|about|remember|vorhin|gesprochen)$|hatirl|konus|soylemis|sormus/u.test(word))??[];
  const eligible=ordered.filter(x=>!recall.test(clean(x.goal)) && !/[\d]{7,}|@|parola|password|passwort|密码/iu.test(x.goal));
  const match=category?eligible.find(x=>category.test(clean(x.goal+" "+x.answer))):
    first.test(t) && /mesaj|soru|message|question|frage|消息|问题/u.test(t)?eligible[0]:
    eligible.find(x=>terms.some(word=>clean(x.web?.topic || x.goal).split(/[^\p{L}]+/u).includes(word)));
  if(match) {
    if(match.web) return match.answer.replace(/\s*\[\d+\]/gu,"").slice(0,260);
    return match.goal+"\n"+match.answer.slice(0,340);
  }
  if(category || /hatirl|demistim|sormustum|did we|remember|erinner|记得/u.test(t)) return l("Bu konuşmada buna uyan bir mesaj bulamadım. Bir anahtar kelime verir misin?","I couldn’t find a matching turn. Can you give me a keyword?","Ich finde dazu nichts im Gespräch. Hast du ein Stichwort?","没找到对应的对话，可以提供一个关键词吗？");
}

const egg=/yumurta|eggs?|eier|鸡蛋/u;
const tomato=/domates|tomato|tomate|番茄|西红柿/u;
const cooking=/pisir|yemek|kahvalti|tarif|yapabilirim|cook|recipe|breakfast|kochen|rezept|做饭|吃什么|怎么做/u;
const study=/ogren|calis|learn|study|lernen|学习/u;
const language=/ingilizce|almanca|fransizca|english|german|french|englisch|deutsch|英语|德语|法语/u;
const delay=/gecik|gec kal|late\b|verspat|迟到/u;
const drafting=/mesaj|yazar|yaz\b|haber ver|text|write|message|nachricht|schreib|消息|短信/u;
const simpler=/^(?:bunu |biraz |onu |daha |lutfen |bir )*(?:basit|sade|kolay|kisa|kisaca|cocuga|cocuklara|ornekle)|simpler|more simply|like i.m five|einfacher|简单点|通俗/u;
const style=/samimi|resmi|kisa(?:lt)?|friendlier|formal|warmer|shorter|lockerer|formell|kurzer|随意|正式|简短/u;

export function dialogueAnswer(input:string,locale:Locale,turns:Turn[]){
  if(input.length>250 || /[\n\r@{}<>]/u.test(input)) return;
  const l=words(locale);
  const t=clean(input);
  const previous=turns.at(-1);
  const last=previous && previous.locale===locale && previous.intent!=="workflow" && !previous.lookup && !/[\n📎🖼]/u.test(previous.goal)?previous:undefined;
  // Follow only adjacent revisions of the same task. A new subject, file
  // or lookup ends the chain, even if a similar task appeared further back.
  const previousTopic=(modifier:RegExp)=>{
    for (const turn of turns.slice(-6).reverse()) {
      if(turn.locale!==locale || turn.intent==="workflow" || turn.lookup || turn.web || /[\n📎🖼]/u.test(turn.goal)) break;
      const goal=clean(understandQuestion(turn.goal,locale));
      if(!turn.usedContext || !modifier.test(goal)) return goal;
    }
    return "";
  };
  const before=clean(understandQuestion(last?.goal??"",locale));
  const memory=recallAnswer(input,locale,turns);
  if(memory) return {answer:memory,usedContext:!!last && !identity(input).name};
  if(/^(?:tesekkur(?:ler| ederim)?[, ]*|thanks[, ]*|danke[, ]*)?(?:iyi geceler|good night|gute nacht|晚安)$/u.test(t))
    return {answer:l("İyi geceler, güzel dinlen. Yine görüşürüz!","Good night! Sleep well.","Gute Nacht, schlaf gut!","晚安，祝你好梦！")};
  if(/^(?:gunaydin|hayirli sabahlar|good morning|guten morgen|早上好|早安)$/u.test(t))
    return {answer:l("Günaydın! Güne nasıl başladın?","Good morning! How’s your day starting?","Guten Morgen! Wie ist dein Tag gestartet?","早上好！今天过得怎么样？")};
  if(/^(?:iyi aksamlar|good evening|guten abend|晚上好)$/u.test(t))
    return {answer:l("İyi akşamlar! Günün nasıl geçti?","Good evening! How was your day?","Guten Abend! Wie war dein Tag?","晚上好！今天过得怎么样？")};
  if(/^(?:merhaba|selam|hey|hello|hi|hallo|你好)[, !]*(?:nasilsin|naber|how are you|wie geht.s|你好吗)?$/u.test(t))
    return {answer:l(/nasilsin|naber/u.test(t)?"İyiyim, teşekkür ederim. Sen nasılsın, günün nasıl geçiyor?":"Merhaba! Günün nasıl geçiyor?","Hi! How’s your day going?","Hallo! Wie läuft dein Tag?","你好！今天过得怎么样？")};
  // A reply to our own check-in is not a standalone fact question.
  // Require the adjacent invitation and a whole reply. Never consume a
  // new task just because it starts with a greeting or acknowledgement.
  if(last && !last.web && !last.tools?.length && /gunun nasil|gune nasil|sen nasilsin|how.s your day|how was your day|wie (?:lauft|war) dein tag|今天过得怎么样/u.test(fold(last.answer))){
    const reply=t.replace(/[\p{Extended_Pictographic}\uFE0F,，!?.。？！]+/gu," ").replace(/\s+/gu," ").trim();
    const mood=reply.replace(/^(?:ben de|benim de|bugun|gunum|ben|today) /u,"")
      .replace(/(?:\s+(?:sag ?ol(?:asin)?|tesekkur(?:ler| ederim)?|cok sukur|sukur(?:ler olsun)?|eyvallah|thanks|thank you|danke|sen nasilsin|ya sen|sen|and you|und dir)|谢谢|你呢)+$/u,"")
      .replace(/^(?:cok sukur|sukur|thanks|danke) /u,"");
    const positive=/^(?:(?:gayet|cok|oldukca|baya) )?(?:iyi(?:yim|dir|yiz)?|guzel|harika|super|keyifli|mukemmel|fena degil|yolunda|great|good|fine|pretty good|very well|i.m good|i am fine|gut|sehr gut|mir geht.s gut|很好|挺好|还不错)(?: (?:gidiyor|geciyor|gecti|basladi|simdilik))?$/u;
    if(positive.test(mood)||/^(?:cok sukur|sukur|iyidir) (?:sag ?ol|tesekkurler)$/u.test(reply))
      return {answer:l("Sevindim! Bugün seni en çok ne mutlu etti?","Glad to hear it! What’s been the best part of your day?","Das freut mich! Was war heute besonders schön?","真好！今天最让你开心的是什么？"),usedContext:true};
    if(/^(?:pek |hic |cok |biraz )?(?:iyi degil(?:im)?|kotu(?:yum)?|yorgun(?:um)?|idare eder|eh iste|zor|berbat|not (?:so )?(?:good|great|well)|tired|rough|nicht so gut|schlecht|mude|不太好|很累)(?: (?:gidiyor|geciyor|gecti))?$/u.test(mood))
      return {answer:l("Bugün seni en çok ne zorladı? İstersen anlat, dinliyorum.","What’s been the hardest part of today? I’m here if you’d like to talk.","Was war heute besonders schwer? Wenn du magst, erzähl mir davon.","今天最难的是什么？愿意的话可以和我说说。"),usedContext:true};
  }
  if(last && /^(?:iyiyim|fena degil|guzel|idare eder|i.m fine|pretty good|mir geht.s gut|还不错)[, !]*(?:tesekkurler|tesekkur ederim|sag ol|thanks|danke|谢谢)?$/u.test(t))
    return {answer:l("Sevindim. Bugün aklında ne var?","Glad to hear it. What’s on your mind?","Das freut mich. Was beschäftigt dich heute?","真好！今天想聊什么？"),usedContext:true};

  if(last && /^(?:sadece dinle|sadece konusmak istiyorum|just listen|hor (?:mir )?nur zu|听我说)$/u.test(t))
    return {answer:l("Buradayım, seni dinliyorum. İstediğin yerden başlayabilirsin.","I’m here. Take your time and start wherever you like.","Ich höre dir zu. Fang an, wo du möchtest.","我在听，你可以慢慢说。"),usedContext:true};
  if(last && /moralim|uzgun|zor bir gun|stres|overwhelm|rough day|traurig|难过/u.test(before) &&
     /^(?:isler|isim|okul|sinav|ders|is yer|work|school|exams?|arbeit|schule|工作|考试)/u.test(t) && !/[?？]/u.test(input))
    return {answer:l("Bunca yük üst üste gelince yorulman çok anlaşılır. Şu an seni en çok hangi kısmı zorluyor?","That sounds draining. Which part has been hardest lately?","Das klingt anstrengend. Was ist gerade am schwierigsten für dich?","听起来真的很累。现在最让你为难的是哪一部分？"),usedContext:true};
  if(last && simpler.test(t) && /fotosentez|photosynth|光合作用/u.test(before)) return {
    usedContext:true,answer:l("Yaprağı güneşle çalışan küçük bir mutfak gibi düşün. Bitki kökleriyle su, yapraklarıyla havadan karbondioksit alır. Işığın enerjisiyle bunlardan şeker yapar. Bu sırada oksijen açığa çıkar.",
    "Think of a leaf as a solar kitchen. It uses sunlight to turn water and carbon dioxide into sugar, releasing oxygen.",
    "Ein Blatt ist wie eine Solarküche. Mit Licht stellt es aus Wasser und Kohlendioxid Zucker her. Dabei entsteht Sauerstoff.",
    "把叶子想成太阳能厨房。它用阳光将水和二氧化碳制成糖，同时释放氧气。")};
  if(last?.web && /^(?:kaynaklar(?:in|i)?(?: neler| ne| hangileri| nedir| goster)?|kaynak goster|(?:show )?(?:your |the )?sources|quellen(?: anzeigen)?|来源|参考资料)$/u.test(t)) {
    const list=[...last.web.articles,...last.web.papers];
    if(list.length) return {usedContext:true,answer:list.map((x,i)=>"["+(i+1)+"] "+x.title+" · "+x.provider+"\n"+x.href).join("\n\n")};
  }
  if(last?.web?.articles.length && /^(?:bu konuyu biraz daha acabilir misin|biraz daha anlat|daha fazla bilgi ver|detaylandir|tell me more|mehr dazu|详细解释)$/u.test(t)){
    const record=last.web.articles.find(x=>x.provider==="Wikidata");
    if(record?.fact && record.excerpt && !last.answer.includes(record.excerpt))
      return {usedContext:true,answer:record.title+" — "+record.excerpt+"\n"+record.fact};
    return {usedContext:true,answer:last.web.topic+" — "+l("Hangi yönünü açayım? Bir örnek, çalışma mantığı veya kaynaklar üzerinden ilerleyebiliriz.","Which part would help most, an example, the mechanism or the sources?","Was möchtest du vertiefen, ein Beispiel, die Funktionsweise oder die Quellen?","想进一步了解实例、原理还是来源？")};
  }
  if(last && simpler.test(t) && last.web?.articles.length && !last.web.reading) {
    const record=last.web.articles.find(s=>s.provider==="Wikidata" && s.excerpt);
    if(record) return {answer:record.title+" — "+record.excerpt+(record.fact?"\n"+record.fact:""),usedContext:true};
  }

  const servings=t.match(/(\d{1,2}|bir|iki|uc|dort|one|two|three|four|zwei|drei|四|两|三)\s*(?:kisilik|kisi|people|servings?|personen|人份)/u);
  const resize=!!servings && !egg.test(t) && !/alerji|allerg|vegan|olmasin|without|ohne|过敏|[=+*/]/u.test(t) && t.length<70;
  const meal=resize?previousTopic(/kisilik|kisi|people|servings?|personen|人份/u):t;
  if(cooking.test(meal) && egg.test(meal) && tomato.test(meal) && !/alerji|allerg|vegan|yok|without|ohne|过敏/u.test(meal)){
    const n=servings?(Number(servings[1])||(/iki|two|zwei|两/u.test(servings[1])?2:/uc|three|drei|三/u.test(servings[1])?3:/dort|four|四/u.test(servings[1])?4:1)):1;
    if(n>0 && n<=16) {
      const pepper=/biber|pepper|paprika|椒/u.test(meal);
      const quantities=[n*2,n,Math.ceil(n/2)];
      const [eggs,tomatoes,peppers]=quantities;
      return {usedContext:resize,answer:l(
        n+" kişilik "+(pepper?"menemen":"domatesli yumurta")+" yapabilirsin. "+eggs+" yumurta, "+tomatoes+" büyük domates"+(pepper?", "+peppers+" biber":"")+" ve biraz yağ yeter.\n\n"+(pepper?"Önce biberi yağda 2–3 dakika yumuşat. ":"")+"Doğranmış domatesi ekleyip fazla suyunu çektir. Yumurtaları kır, hafifçe karıştır ve tamamen pişene kadar kısık ateşte tut.",
        "Try eggs with tomatoes. For "+n+" serving(s), use "+eggs+" eggs, "+tomatoes+" large tomato(es)"+(pepper?" and "+peppers+" pepper(s)":"")+". Soften the vegetables in oil, reduce the juices, then stir in the eggs and cook through.",
        "Tomatenrührei für "+n+" Person(en) mit "+eggs+" Eiern, "+tomatoes+" großen Tomate(n)"+(pepper?" und "+peppers+" Paprika":"")+". Gemüse in Öl dünsten, Flüssigkeit einkochen und die Eier unter Rühren durchgaren.",
        n+"人份番茄炒蛋可用"+eggs+"个鸡蛋、"+tomatoes+"个大番茄"+(pepper?"和"+peppers+"个青椒":"")+"。先用油炒软蔬菜，收汁后倒入蛋液，翻炒至熟。")};
    }
  }
  const minutes=t.match(/(\d{1,3})\s*(?:dakika|min(?:ute)?s?|minuten|分钟)/u);
  const adjust=!!minutes && !language.test(t) && t.length<64 && !/saniye|cevir|saat|second|hour|convert|sekunde|stunde|换算|秒|[=+*/]/u.test(t);
  const topic=adjust?previousTopic(/dakika|min(?:ute)?s?|minuten|分钟/u):t;
  if(language.test(topic) && study.test(topic) && !/kod|program|python|javascript/u.test(topic)){
    const total=minutes?Number(minutes[1]):30;
    if(total>=5 && total<=180){
      const listen=Math.floor(total*.4),speak=Math.floor(total*.35),review=total-listen-speak;
      return {usedContext:adjust,answer:l(
        "İlk hafta tek bir günlük durum seç, mesela kendini tanıtmak. Her gün "+total+" dakikayı şöyle böl.\n\n• "+listen+" dk kısa bir diyaloğu dinle. İlk seferde genel anlamı yakala, sonra metinle kontrol et.\n• "+speak+" dk konuşmacının ardından sesli tekrar et ve bir cümleyi kendine uyarla.\n• "+review+" dk metne bakmadan kendini kaydet. Ertesi gün önce zorlandığın cümleyi tekrar et.",
        "Practise one situation this week, such as introducing yourself. Listen to a short exchange for "+listen+" min, repeat it aloud for "+speak+" min, then spend "+review+" min recording your own version without notes. Revisit one difficult phrase tomorrow.",
        "Übe diese Woche eine Situation, etwa dich vorzustellen. Höre "+listen+" Min. einen Dialog, sprich "+speak+" Min. nach und nimm "+review+" Min. eine eigene Version ohne Notizen auf. Wiederhole morgen den schwierigsten Satz.",
        "这周只练一个场景，例如自我介绍。每天听对话"+listen+"分钟，跟读"+speak+"分钟，再用"+review+"分钟脱稿录音。第二天先复习最难的一句。")};
    }
  }

  const revision=!!last && style.test(t) && !delay.test(t) && t.length<65;
  const draft=revision?previousTopic(style):t;
  if(delay.test(draft) && drafting.test(draft)) {
    const formal=/resmi|formal|formell|正式/u.test(t);
    const casual=/samimi|friendlier|warmer|lockerer|随意/u.test(t);
    return {usedContext:revision,answer:formal?l("Merhaba, gecikeceğim için özür dilerim. Varış saatim netleşince sizi bilgilendireceğim.","I apologise for the delay. I’ll confirm my arrival time as soon as possible.","Bitte entschuldigen Sie meine Verspätung. Ich melde mich, sobald die Ankunftszeit feststeht.","抱歉，我会晚到。确定到达时间后马上告知您。"):
      casual?l("Ya, biraz geç kalacağım. Seni beklettiğim için kusura bakma. Ne zaman varacağımı netleştirince hemen yazarım!","Hey, I’m running a bit late. Sorry to keep you waiting! I’ll text as soon as I know when I’ll be there.","Hey, ich komme etwas später. Tut mir leid, dass du warten musst! Ich schreib dir gleich, wann ich da bin.","我会晚到一会儿，让你久等啦！确定时间就告诉你。"):
      l("Selam, biraz gecikeceğim. Kusura bakma, varış saatim netleşince sana haber vereceğim.","Hi, I’ll be a little late. Sorry for the delay. I’ll let you know when I expect to arrive.","Hallo, ich verspäte mich etwas. Entschuldige bitte. Ich gebe dir Bescheid, wann ich ankomme.","你好，我会晚到一会儿。抱歉，确定到达时间后我会告诉你。")};
  }
}

export function practicalConversation(input:string,locale:Locale) {
  if(input.length>190 || /[\n@{}]/u.test(input)) return;
  const t=clean(input);
  const l=words(locale);
  if(/(?:metni|yazi|text|文本)/u.test(t) && /pdf/u.test(t) && /nasil|cevir|kaydet|how|save|convert|wie|umwandeln|转为|怎么/u.test(t) && !/pdf.{0,10}(?:metne|to text|in text|转为文本)/u.test(t))
    return l("Metni bir belge düzenleyicisine yapıştır. Dosya menüsünde PDF olarak dışa aktar seçeneğini kullan. Bu seçenek yoksa Yazdır’ı açıp hedef olarak PDF’ye kaydet’i seç.\n\nÖnizlemede Türkçe harfleri ve sayfa sonlarını kontrol et. Kaydettikten sonra dosyada bir kelime arayarak metnin seçilebilir kaldığını doğrula.",
      "Paste the text into a document editor. Export as PDF or choose Print → Save as PDF. Preview the page breaks, then reopen the PDF and search for a word to check that the text is selectable.",
      "Füge den Text in ein Dokument ein. Wähle PDF-Export oder Drucken → Als PDF speichern. Prüfe die Seitenumbrüche und suche im fertigen PDF nach einem Wort.",
      "将文字粘贴到文档编辑器，选择导出 PDF，或打印 → 另存为 PDF。检查分页，再打开文件搜索一个词，确认文字可以选择。");
  if(/bilgisayar|laptop|computer|rechner|电脑/u.test(t) && /yavas|donuyor|slow|langsam|很卡|变慢/u.test(t))
    return l("Yavaşlık yalnızca bir uygulamada mı, yoksa bilgisayarın tamamında mı?\n\n1. Açık işlerini kaydet ve bilgisayarı yeniden başlat.\n2. Windows’ta Ctrl + Shift + Esc ile Görev Yöneticisi’ni, Mac’te Etkinlik Monitörü’nü aç. Yavaşlama sırasında işlemci, bellek ve disk kullanımına bak.\n3. Tek bir uygulama öne çıkıyorsa onu normal şekilde kapatıp yeniden dene. Tanımadığın sistem işlemlerini sonlandırma.\n\nHangi işletim sistemini kullanıyorsun?",
      "Is it one app or the entire computer? Save your work and restart. During a slowdown, check CPU, memory and disk in Task Manager on Windows or Activity Monitor on macOS. Close a resource-heavy app normally and compare. Leave unfamiliar system processes alone. Which system do you use?",
      "Ist nur eine App langsam? Speichere deine Arbeit und starte neu. Prüfe CPU, Speicher und Datenträger im Task-Manager oder in der Aktivitätsanzeige. Schließe die belastende App normal und vergleiche. Beende keine unbekannten Systemprozesse. Welches System nutzt du?",
      "只有一个应用卡，还是整台电脑都慢？先保存并重启。再次卡顿时，用任务管理器或活动监视器查看 CPU、内存和磁盘，正常关闭占用高的应用后对比。不要强制结束不认识的系统进程。你用哪个系统？");
  if(/(?:ic aci|interior angle|innenwinkel|内角)/u.test(t) && /toplam|sum|总和|内角和/u.test(t) && !/kure|spher|kugel|球面/u.test(t)){
    const shape=t.match(/ucgen|triangle|dreieck|三角形|dortgen|quadrilateral|viereck|四边形|besgen|pentagon|funfeck|五边形|altigen|hexagon|sechseck|六边形|(\d{1,4})[ -]*(?:kenarli|sided|eck|边形)/u);
    if(!shape) return;
    const n=shape[1]?+shape[1]:/ucgen|triangle|dreieck|三角形/u.test(t)?3:/dortgen|quadrilateral|viereck|四边形/u.test(t)?4:/besgen|pentagon|funfeck|五边形/u.test(t)?5:6;
    if(n<3) return;
    return (n-2)*180+"°\n("+n+" − 2) × 180° = "+(n-2)*180+"°\n"+l("Düzlemde basit bir çokgenin iç açıları toplamı için kenar sayısından 2 çıkarıp 180° ile çarparsın.",
      "A simple flat polygon can be divided into two fewer triangles than its number of sides. Each contributes 180°.",
      "Ein einfaches ebenes Vieleck lässt sich in zwei Dreiecke weniger als seine Seitenzahl zerlegen. Jedes trägt 180° bei.",
      "平面简单多边形可分成比边数少两个的三角形，每个三角形的内角和为 180°。");
  }
  if(/okyanus|ocean|ozean|大洋/u.test(t) && /en buyuk|largest|grosste|最大/u.test(t) && !/ikinci|second|zweit|第二/u.test(t))
    return l("Yüzölçümü bakımından en büyüğü Pasifik Okyanusu, diğer adıyla Büyük Okyanus. Batısında Asya ve Avustralya, doğusunda Kuzey ve Güney Amerika yer alır. Dünya yüzeyinin yaklaşık üçte birini kaplar.",
      "The Pacific is the largest ocean by area. It lies between Asia and Australia to the west and the Americas to the east, covering roughly a third of Earth’s surface.",
      "Der Pazifik ist der flächenmäßig größte Ozean. Er liegt zwischen Asien, Australien und Amerika und bedeckt etwa ein Drittel der Erdoberfläche.",
      "太平洋是面积最大的大洋，西临亚洲和澳大利亚，东临南北美洲，覆盖地球表面约三分之一。");
}

// A local draft for short naming requests. Qwen can still write its own
// answer when enabled. These are suggestions, never claims of availability.
export function clubNameDraft(input:string,locale:Locale,previous?:Turn) {
  if(input.length>155 || /[\n@{}:=]/u.test(input)) return;
  const t=clean(input);
  const next=/^(?:baska(?: bir tane)?|bir tane daha|daha (?:eglenceli|samimi)|another(?: one)?|one more|noch eins|再来一个)$/u.test(t);
  const subject=next && previous?.locale===locale && !previous.web && previous.intent!=="workflow" && !/[📎🖼\n]/u.test(previous.goal)?clean(previous.goal):t;
  if(!/kulub|kulup|topluluk|grub|grup|club|group|klub|verein|gruppe|社团|俱乐部|读书会/u.test(subject) ||
    !/isim|ismi|ad oner|ad bul|name|namen|名/u.test(subject) ||
    !/oner|bul|dusun|uret|ver|suggest|propose|give|find|schlag|vorschlag|gib|起|取|推荐/u.test(subject) ||
    /tek kelime|uc kelime|one word|three words|ein wort|drei wort|kullanma|istemiyorum|without|ohne|不要/u.test(subject)) return;
  const l=words(locale);
  if(/kitap|okuma|edebiyat|book|read|buch|lese|读书|阅读/u.test(subject))
    return next?l("Satır Molası","Paperback Pause","Bunte Lesepause","书页小憩"):l("Sayfa Komşuları","Page Neighbours","Leise Seiten","书页邻里");
  if(/muzik|sarki|music|choir|musik|chor|音乐|合唱/u.test(subject))
    return next?l("Ritim Bahçesi","Rhythm Garden","Bunte Takte","节奏花园"):l("Ses Avlusu","Melody Courtyard","Klingender Hof","旋律小院");
  if(/yuruyus|doga|walk|hiking|nature|wandern|wander|natur|徒步|自然/u.test(subject))
    return next?l("Patika Arkadaşları","Trail Friends","Grüne Wege","小径伙伴"):l("Sabah Rotası","Sunrise Trail","Frühe Schritte","晨光小径");
  if(/bilim|teknoloji|science|tech|wissenschaft|forscher|科技|科学/u.test(subject))
    return next?l("Fikir Atölyesi","Idea Workshop","Offene Werkstatt","灵感工坊"):l("Merak İstasyonu","Curiosity Station","Neugier Labor","好奇站台");
}

import { predictIntent } from "./agent-intent";
import { fold } from "./search-text";
import type { Locale } from "./site";

export type Brief = "message"|"heading"|"naming";

// Never substitute a short draft for a transformation, a request for
// multiple alternatives, or a question asking for an existing name.
export function briefType(input:string,locale:Locale): Brief|undefined {
  const t=fold(input);
  if(input.length>200 || /[\d<>@\n:{}]|\b(?:iki|uc|dort|bes|two|three|vier|zwei|nasil|neden|kim|nedir|what is|how|who|warum|ist|cevir|duzelt|degistir|yazma|anlat|hatirliyor|remember|weißt|weisst|know|translate|rewrite|don't|nicht|ohne)\b|我叫|翻译|改写|不要|是什么|两个|三个/u.test(t))return;
  const route=predictIntent(input,locale)?.route;
  if(route==="heading"&&/baslik|baslig|title|headline|caption|titel|uberschrift|bildunterschrift|标题|图注/u.test(t))return route;
  if(route==="naming"&&/\b(?:isim|ad|name|namen|call)\b|起名|取名|名字/u.test(t))return route;
  if(route==="message"&&/mesaj|\bnot\b|motive|motivasyon|dileg|kutlama|note|encourag|message|birthday|nachricht|notiz|ermutig|geburtstag|消息|鼓励|祝福|加油/u.test(t))return route;
}

// Only used when a model is unavailable, too slow or rejected. Keep the
// original subject in the title, including accents, case and word order.
export function composeBrief(input:string,locale:Locale) {
  const type=briefType(input,locale);
  if(!type)return;
  const t=fold(input);
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  if(type==="heading"){
    const subject=({
      tr:/^(?:bana\s+)?(?:bir\s+)?(.{3,68}?)\s+(?:için|hakkında|konulu|üzerine)\s/iu,
      en:/\b(?:about|for|on) (?:a |an |the )?(.{3,68}?)[.!?]*$/iu,
      de:/\b(?:über|für|zum Thema) (.{3,68}?)[.!?]*$/iu,
      zh:/^(?:请)?(?:为|给)(.{2,25}?)(?:写|拟|起)/u
    })[locale].exec(input.trim())?.[1]?.trim();
    if(!subject || /[?!.。！？]|baslik|yaz |title |caption |schreib/iu.test(fold(subject)))return;
    const name=subject[0].toLocaleUpperCase(locale)+subject.slice(1);
    if(/sabah|sunrise|morning|morgen|清晨|早晨/u.test(t))return l(name+" şehrin ilk sesinden önce başlıyor.",name+" before the city wakes",name+", bevor die Stadt erwacht",name+"，在城市醒来之前");
    if(/yuru|gezi|yolculuk|hik(e|ing)|journey|wander|reise|徒步|旅行/u.test(t))return l(name+" — son virajın ardında",name+" beyond the last bend",name+" hinter der letzten Kurve",name+"，在最后一个转弯之后");
    return l(name+" üzerine gözden kaçan ayrıntılar",name+" in the details",name+" im Detail",name+"，从细节说起");
  }
  if(type==="naming"){
    const kids=/cocuk|minik|kids?|children|kinder|儿童|孩子/u.test(t);
    const audio=/radyo|sesli|podcast|radio|music|muzik|musik|电台|广播|播客/u.test(t);
    if(audio)return kids?l("Minik Kulaklar Yayında","Little Ears on Air","Kleine Ohren auf Sendung","小耳朵开播啦"):l("Ses Arası","Between Sounds","Klangpause","声音之间");
    if(/kitap|dergi|book|magazine|buch|zeitschrift|书|杂志/u.test(t)){
      const word=locale==="tr"?input.match(/^(\p{L}{3,24})le(?: ilgili| alakalı)\b/iu)?.[1]:undefined;
      return word?word+" Defteri":l("Sayfa Arası","Page Turn","Blattwechsel","翻页之间");
    }
  }
  if(type==="message"){
    if(/tesekkur|thank|dank|感谢/u.test(t) && /is gorusme|mulakat|interview|vorstellungsgesprach|面试/u.test(t))
      return l("Merhaba, görüşmemizde bana zaman ayırdığınız ve ekibin çalışma biçimini anlattığınız için teşekkür ederim. Ekibinize katılma fikri beni heyecanlandırıyor. Sonraki adımları öğrenmek isterim.",
        "Thank you for taking the time to discuss the role and how your team works. I’m excited about the opportunity to join you and look forward to hearing about the next steps.",
        "Vielen Dank für das Gespräch und den Einblick in die Aufgaben und die Zusammenarbeit im Team. Die Stelle interessiert mich sehr. Ich freue mich auf die nächsten Schritte.",
        "感谢您抽出时间介绍岗位和团队的工作方式。面试后，我对加入团队更感兴趣了，期待了解后续安排。");
    if(/tesekkur|thank|dank|感谢/u.test(t))return l("Bana zaman ayırıp yükümü hafiflettiğin için çok teşekkür ederim.","Thank you for making time for me when I needed a hand.","Danke, dass du dir Zeit genommen und mir geholfen hast.","谢谢你在我需要帮助的时候抽出时间陪我。");
    if(/dogum gun|birthday|geburtstag|生日/u.test(t))return l("İyi ki doğdun, bu yıl en çok da kendine ayırdığın güzel günlerle dolsun!","Happy birthday, may this year leave you plenty of time for the things you love!","Alles Gute zum Geburtstag und viel Zeit für das, was du liebst!","生日快乐，愿新的一岁有更多时间做自己喜欢的事！");
    if(/ekib|ekip|takim|team|gruppe|nachricht an alle|团队|同事/u.test(t)&&/heyecan|motive|motivasyon|moral|cesaret|basl|yeni proje|encourag|motivat|kickoff|mut\b|鼓励|加油/u.test(t))return l(
      "Herkesin aklındaki bir fikri duymak için sabırsızlanıyorum. Gelin en merak ettiğimiz fikri birlikte seçip ilk denemeyi bugün yapalım!",
      "I’d love to hear one idea from each of you. Let’s pick the one we’re most curious about and try it together today!",
      "Ich bin gespannt auf eure Ideen. Lasst uns heute gemeinsam die ausprobieren, die uns am neugierigsten macht!",
      "很期待听到大家各自的想法。今天一起挑一个最想尝试的点子，动手试试吧！"
    );
    if(/ders|sinav|study|studying|lern|学习|考试/u.test(t)&&/motive|motivasyon|cesaret|encourag|motivat|鼓励|加油/u.test(t))
      return l("Bugün sadece ilk soruyu çözerek başla, gerisi için şimdiden hazır olman gerekmiyor.","Start with a single question and let that small win carry you to the next one.","Fang mit einer Aufgabe an und nimm den ersten kleinen Erfolg mit zur nächsten.","先做一道题，让这小小的成就感带你走向下一道。");
  }
}

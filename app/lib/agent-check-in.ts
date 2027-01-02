import {oneEdit} from "./agent-language";
import type { Locale } from "./site";
import { fold } from "./search-text";

// Parse a whole reply to the immediately preceding invitation. Any unconsumed
// words (including a new request) leave the message for the normal router.
const checkIn=/gunun nasil|gune nasil|sen nasilsin|how.s your day|how was your day|wie (?:lauft|war) dein tag|wie ist dein tag gestartet|今天过得怎么样/u;
const followUp=/seni en cok ne (?:mutlu etti|zorladi)|best part of your day|hardest part of today|was war heute besonders|今天最(?:让你开心|难的)/u;
const moods=[
  ["low", /^(?:iyi degil(?:im|iz|di)?|iyi sayilmam|iyi hissetmiyorum|iyi gitmiyor|iyi gecmiyor|iyi olmadim|mutlu degil(?:im)?|kotu(?:yum|yuz|ydu)?|berbat|uzgun(?:um)?|keyifsiz(?:im)?|moralim bozuk|hic sorma|mutsuz(?:um)?|stresli(?:yim)?|zor(?:du|laniyorum)?|not (?:so |too |doing )?(?:good|great|well|fine|happy|okay)|rough|bad|sad|struggling|nicht (?:so )?(?:gut|toll)|schlecht|traurig)(?= |$)|^(?:不太好|不好|很糟|有点难过)/u],
  ["tired", /^(?:yorgun(?:um|uz|dum)?|yoruldum|yorucu(?:ydu)?|bitkinim|yogun(?:um|du)?|tired|exhausted|busy|mude|anstrengend)(?= |$)|^(?:有点累|很累|累了|很忙)/u],
  ["neutral", /^(?:idare (?:eder|ediyorum)|eh iste|soyle boyle|ayni|her zamanki gibi|orta|yuvarlanip gidiyoruz|ne iyi ne kotu|so so|okay|ok|geht so)(?= |$)|^(?:还行|一般)/u],
  ["good", /^(?:fena degil(?:im|di)?|kotu degil(?:im)?|iyi(?:yim|yiz|dir|ydi|m|im)?|iy(?:ym|yim|im|iym)|guzel(?:di)?|harika(?:ydi)?|super|keyifli(?:yim|ydi)?|mukemmel|mutlu(?:yum)?|keyfim yerinde|(?:her sey )?yolunda|great|good|fine|well|happy|not (?:too )?bad|gut|prima|nicht schlecht)(?= |$)|^(?:很好|很开心|挺好的?|还不错|不错)/u],
  ["thanks", /^(?:sag? ?ol(?:asin|un)?|tesekkur(?:ler| ederim)?|tesekurler|tsk(?:ler)?|eyvallah|sukur(?:ler olsun)?|tesekkur ediyorum|elhamdulillah|thanks|thank you|thx|danke(?: schon)?)(?= |$)|^谢谢(?:你)?/u],
  ["return", /^(?:ya sen|sen(?: nasilsin)?|senden (?:ne haber|naber)|how about you|and you|und dir)(?= |$)|^你呢/u],
  ["filler", /^(?:benim de|ben de|bende|ben|kendimi|de|da|bugun|gunum|sabah|okul|isler|is|biraz|bir tik|cok|gayet|pek|hic|baya(?:gi)?|oldukca|yani|aslinda|simdilik|valla|ya|ama|ve|fakat|gidiyor|geciyor|gecti|basladi|hissediyorum|today|i m|im|i am|doing|i feel|a bit|pretty|very|really|and|but|heute|mir geht(?: es| s|s)?|ich bin|sehr|ziemlich|etwas|aber|und)(?= |$)|^(?:我|今天|但是|不过)/u],
] as const;

export function checkInReply(input:string, previous:string, locale:Locale) {
  if(input.length>120 || /[\d+*/=:@]/u.test(input))return;
  const last=fold(previous);
  const follow=followUp.test(last);
  if(!follow && !checkIn.test(last))return;
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  let reply=fold(input).replace(/[\p{Extended_Pictographic}\uFE0F\p{P}\s]+/gu," ").trim()
    .replace(/([a-z])\1{2,}/gu,"$1").replace(/\biyi+y+i+m+\b/gu,"iyiyim");
  if(locale==="tr"){
    reply=reply.replace(/\b[a-z]{5,14}\b/gu,token=>{
      const candidates=["iyiyim","tesekkurler","yorgunum","mutsuzum","mutluyum","keyifsizim","gecti","geciyor","gidiyor","degilim","nasilsin"]
        .filter(word=>word[0]===token[0] && oneEdit(token,word));
      return candidates.length===1?candidates[0]:token;
    });
  }
  if(follow && /^(?:is(?:ler|im)?|okul|ailem|arkadaslarim|sinav(?:lar)?|dersler|work|school|family|friends|arbeit|schule|familie|工作|学校|家人)$/u.test(reply))
    return l("Bunu biraz açar mısın? Bugün ne oldu?","Tell me a little more. What happened today?","Erzähl mir mehr. Was ist heute passiert?","能多说一点吗？今天发生了什么？");
  const signals=new Set<string>();
  while(reply){
    const match=moods.find(([,pattern])=>pattern.test(reply));
    if(!match)return;
    signals.add(match[0]);
    reply=reply.replace(match[1],"").trimStart();
  }
  if(signals.has("low"))
    return follow ? l("Dinliyorum. İstersen en son olan şeyden başla.","I’m listening. Start with what just happened if you like.","Ich höre zu. Erzähl gern, was zuletzt passiert ist.","我在听，可以从最近的事说起。")
      : l("Bugün seni en çok ne zorladı? İstersen anlat, dinliyorum.","What’s been the hardest part of today? I’m here if you’d like to talk.","Was war heute besonders schwer? Wenn du magst, erzähl mir davon.","今天最难的是什么？愿意的话可以和我说说。");
  if(signals.has("tired"))
    return l("Biraz soluklanma fırsatın oldu mu?","Have you had a chance to take a break?","Konntest du schon ein bisschen durchatmen?","有时间休息一下吗？");
  if(signals.has("neutral"))
    return l("Anladım. Gününden mi konuşalım, biraz kafanı mı dağıtalım?","Would you like to talk about your day or switch gears?","Magst du vom Tag erzählen oder dich etwas ablenken?","想聊聊今天的事，还是换个话题放松一下？");
  if(signals.has("return") && !signals.has("good"))
    return l("İyiyim, sorduğun için teşekkürler. Senin günün nasıl geçiyor?","I’m doing well, thanks. How’s your day going?","Danke, mir geht es gut. Wie läuft dein Tag?","我很好，谢谢。你今天过得怎么样？");
  if(signals.has("return"))return l("Sevindim! Ben de iyiyim, sorduğun için teşekkürler.","I’m doing well too, thanks for asking!","Mir geht es auch gut, danke der Nachfrage!","我也很好，谢谢关心！");
  if(signals.has("good") && !follow)
    return l("Sevindim! Bugün seni en çok ne mutlu etti?","Glad to hear it! What’s been the best part of your day?","Das freut mich! Was war heute besonders schön?","真好！今天最让你开心的是什么？");
  if(signals.has("thanks")||signals.has("good"))
    return l("Ne güzel. Bugün aklında ne var?","What’s on your mind today?","Was beschäftigt dich heute?","今天想聊点什么？");
}

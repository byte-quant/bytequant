import { imagery } from "./agent-imagery";
import { exactWords, requestedShape, requiredStoryWord } from "./agent-answer-shape";
import { fold } from "./search-text";
import type { Locale } from "./site";

// An offline draft needs a complete subject. Keep the original inflection
// and do not generate a scene for a translation, quotation or continuation.
export function miniature(input:string,locale:Locale){
  const q=input.trim().replace(/[.?!。？！]+$/u,"");
  if(q.length>156 || /[^“”„"\p{L}\p{M} \d'’\-]|(?:devam|tekrar|cevir|translate|ubersetz|continue|翻译|续写)/u.test(fold(q)))return;
  const slots=imagery(q,locale);
  if(slots)return slots.map(group=>group[0]).join(locale==="zh"?" ":", ")+(locale==="zh"?"。":".");
  const words=exactWords(q);
  if(words && words>=2 && words<=5 && locale==="tr" && /^[\p{L} -]{3,48} (?:iki|üç|dört|beş|[2-5]) (?:kelime|sözcük)(?:yle|le| ile) (?:betimle|tasvir et)$/iu.test(q)){
    // Select just the requested number of sensory details. Do not pad
    // descriptions when there are no observations for that kind of place.
    const topic=fold(q).split(/ (?:\d|iki |uc |dort |bes )/u)[0];
    const details=[
      [/tren|istasyon|peron|vagon/u,["Raylar","düdük","vedalar","bavullar","kavuşmalar"]],
      [/deniz|kiyi|kumsal|sahil|okyanus/u,["Tuz","köpük","uğultu","yosun","serinlik"]],
      [/orman|koru|agaclik/u,["Reçine","hışırtı","gölge","yosun","serinlik"]],
      [/kent|sehir|cadde|sokak/u,["Kalabalık","uğultu","ışıklar","koşuşturma","vitrinler"]],
      [/yagmur|saganak/u,["Damlalar","çatırtı","toprak","serinlik","yansımalar"]]
    ] as const;
    const scene=details.filter(([pattern])=>pattern.test(topic));
    if(scene.length===1)return scene[0][1].slice(0,words).join(", ")+".";
  }
  // Render a first-person miniature only when the perspective is clear.
  // Preserve the speaker's genitive rather than trying to reconstruct a name.
  const narrator=locale==="tr" && q.match(/^([\p{L} -]{3,54}?[ıiuü]n) (?:gözünden|ağzından) (?:iki|2) cümlelik (?:bir )?(?:masal|öykü|hik[aâ]ye) (?:yaz|anlat)$/iu);
  if(narrator){
    const who=narrator[1][0].toLocaleUpperCase(locale)+narrator[1].slice(1);
    const scene=fold(who);
    if(/gise|peron|istasyon|durak|iskele|terminal/u.test(scene))
      return who+" günlüğünden\n\nHer sabah yüzlerce yolcu önümden geçer, ben aynı yerde kalırım. Bugün küçük bir kız gideceği şehrin resmini camıma yapıştırdı, ilk kez ben de yola çıktım.";
    if(/defter|kitap|mektup|gunluk|gazete/u.test(scene))
      return who+" günlüğünden\n\nBeni yıllardır kimse açmamıştı. Bu sabah iki sayfamın arasından kurumuş bir çiçek düşünce karşımdaki yüzün birden gençleştiğini gördüm.";
  }
  if(requestedShape(q)!=="sentence")return;
  const seed=requiredStoryWord(q);
  if(seed)return ({
    tr:"Çocuk defterine “"+seed+"” yazınca harfler canlanıp onu kâğıdın öteki yüzünde saklanan ülkeye götürdü.",
    en:"At midnight the word “"+seed+"” slipped off the page and unlocked a tiny door in the moon.",
    de:"Als das Kind „"+seed+"“ flüsterte, verwandelte sich sein Schatten in einen Vogel und zeigte ihm den Heimweg.",
    zh:"孩子轻声念出“"+seed+"”，那几个字就变成萤火虫，带着他穿过了迷雾。"
  })[locale];
  const about={
    tr:/^(?:bana )?(.{2,56}?) (?:hakkında|üzerine|konulu) (?:tek|bir|1) cümle(?:lik|de|yle) (?:bir )?(?:masal|öykü|hik[aâ]ye) (?:yaz|anlat|uydur)$/iu,
    en:/^(?:write|tell)(?: me)? a (?:one[- ]sentence|single[- ]sentence) (?:story|tale|fairy tale) about (.{2,56})$/iu,
    de:/^(?:schreib|schreibe|erzähl|erzähle)(?: mir)? (?:eine Geschichte|ein Märchen) über (.{2,56}) in einem Satz$/iu,
    zh:/^(?:请)?用一句话(?:写|讲)(?:一个)?(?:关于)?(.{2,24}?)(?:的)?(?:故事|童话)$/u
  }[locale].exec(q)?.[1];
  if(about && !/\d|\b(?:hakkinda|about|uber|yaz|anlat|her|bunu|onceki|previous|this|that)\b|这个|那个/u.test(fold(about))){
    const hero=about[0].toLocaleUpperCase(locale)+about.slice(1);
    if(locale==="de")return "Im Märchen über "+about+" entdeckte ein Kind unter seinem Kopfkissen eine Tür zu all den Träumen, die es je vergessen hatte.";
    if(locale==="zh")return hero+"把迷路的星星藏进灯笼，沿着河岸一盏一盏地送回了天上。";
    if(locale==="en")return hero+" found a door in the moonlight and slipped through just in time to catch the very first snowflake of summer.";
    const subject=fold(about);
    if(/kus|balon|kanat|bulut|ucurtma|ucak|ruzgar|kelebek/u.test(subject))
      return hero+", gökyüzünün yırtıldığını görünce bir yıldızdan iğne, ay ışığından iplik yapıp geceyi baştan başa dikti.";
    if(/deniz|dere|sandal|gemi|balik|gol |nehir/u.test(subject))
      return hero+", denize düşen ayı kıyıya taşıyana kadar bütün dalgalar nefesini tuttu.";
    return hero+", her gece aynı saatte açılan küçücük kapıdan geçince yıllardır kayıp olan yazı buldu.";
  }
  if(locale!=="tr")return;
  const voice=q.match(/^(.{3,44}?) (?:konuşsa|dile gelse) (.{2,36}?) (?:tek|bir|1) cümle(?:de|yle) ne (?:söylerdi|derdi)$/iu);
  if(voice && !/[0-9]/u.test(voice[1]+voice[2])){
    const [,speaker,listener]=voice;
    const subject=fold(speaker);
    const line=/agac|cinar|mese|sogut|orman|yaprak/u.test(subject)?"Güneş seni yorarsa gölgemin en serin yeri senin.":
      /saat|takvim|zaman/u.test(subject)?"Ben hep ileri gidiyorum ama sen arada durup etrafına bak.":
      /dere|deniz|nehir|su |dalga/u.test(subject)?"Benimle gelirsen sana taşların bile nasıl şarkı söylediğini duyururum.":
      "Bugün dünyayı bir de senin gözlerinle görebilir miyim?";
    return speaker+" "+listener+" dönüp “"+line.replace(/[.?]$/u,"")+"” derdi.";
  }
  const warning=q.match(/^(.{3,48}?) (?:ağzından|dilinden) (?:tek|bir|1) cümlelik (?:bir )?uyarı yaz$/iu);
  if(warning){
    const voice=warning[1];
    const line=/kus|kartal|serce|karga|marti|kanat/u.test(fold(voice))?
      "Ben yukarıdan yolun bittiğini görebiliyorum, sen de bir adım daha atmadan önce önüne bak!":
      "Az önce duyduğun çıtırtı rüzgârdan gelmedi, sakın arkana dönme!";
    return voice+" sesi karanlıkta yankılandı, “"+line+"”";
  }
}

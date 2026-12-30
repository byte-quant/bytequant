// Only explicit design requests enter the editor. No user text is sent to a remote service.
const colors: [RegExp,string][] = [
  [/mavi|blue|blau|蓝色/iu,"#cee6ff"], [/yeşil|green|grün|绿色/iu,"#b9ebd0"],
  [/turuncu|orange|橙色/iu,"#ffbc91"], [/sarı|yellow|gelb|黄色/iu,"#ffe57b"],
  [/pembe|pink|rosa|粉色/iu,"#ffc9df"], [/\bmor\b|purple|violett|lila|紫色/iu,"#d8c8ff"],
  [/kırmızı|\bred\b|\brot\b|红色/iu,"#ff726c"], [/siyah|black|schwarz|黑色/iu,"#171825"],
  [/beyaz|white|weiß|白色/iu,"#ffffff"],
];
function background(input:string) {
  const found=colors.flatMap(([pattern,color])=>{
    const at=input.search(pattern);
    return at<0?[]:[{at,color}];
  });
  for(const m of input.matchAll(/#[0-9a-f]{6}(?![0-9a-f])/giu)) found.push({at:m.index,color:m[0]});
  const [first,last]=found.sort((a,b)=>a.at-b.at);
  if(first&&last&&/geçiş|gecis|gradyan|gradient|verlauf|渐变/iu.test(input)){
    const angle=Number(input.match(/(?:^|\s)(\d{1,3})\s*(?:°|derece|degrees?|grad\b|度)/iu)?.[1]??135);
    return {paper:first.color,gradient:{color:last.color,angle:angle<=360?angle:135}};
  }
  return {paper:first?.color};
}

const formats: [RegExp,[number,number]][] = [
  [/hik[aâ]ye|story|故事/iu,[1080,1920]], [/kare|square|quadratisch|方形/iu,[1080,1080]],
  [/dikey|portrait|hochformat|竖版/iu,[1080,1350]], [/yatay|landscape|querformat|横版/iu,[1920,1080]],
];

export function designBrief(input:string){
  const quoted=input.match(/["“「‘«„《']([^"”」’»“》\n]{1,80})["”」’»“》']/u);
  const request=quoted?input.replace(quoted[0],""):input;
  const exact=request.match(/(?:^|\D)(\d{2,4})\s*[x×]\s*(\d{2,4})(?!\d)/iu);
  const custom=exact?[Number(exact[1]),Number(exact[2])]:undefined;
  const size=custom?.every(edge=>edge>=64&&edge<=4096)?custom:formats.find(([pattern])=>pattern.test(request))?.[1];
  const paint=background(request);
  const template=/sergi|sanat|galeri|exhibition|gallery|ausstellung|galerie|展览|画廊/iu.test(request)?4:
    /indirim|kampanya|sale\b|discount|rabatt|angebot|优惠|促销/iu.test(request)?5:
    /doğa|gezi|yürüyüş|dağ|hiking|nature|outdoor|natur|wander|自然|徒步/iu.test(input)?1:
    /menü|menu|yemek|tatlı|food|cafe|kafe|restaurant|speise|美食|菜单/iu.test(input)?3:
    /kapak|kapağı|teknoloji|sunum|atölye|etkinlik|event|tech|cover|workshop|titelbild|科技|封面|活动/iu.test(input)?2:0;
  return {template,...paint,size,headline:quoted?.[1].trim()};
}

export type DesignRevision={
  paper?:string;gradient?:{color:string;angle:number};headline?:string;size?:number[];
  align?:"left"|"center"|"right";titleColor?:string;
  emphasis?:"bold"|"italic"|"normal";
};

export function reviseDesign(input:string):DesignRevision|undefined{
  if(input.length>190||/[\n?？]/u.test(input))return;
  const {paper,headline,size}=designBrief(input);
  const request=input.replace(/["“「‘«„《'].*?["”」’»“》']/gu,"");
  if(!/değiştir|olsun|yap\b|ayarla|çevir|ortala|hizala|change|make|\bset\b|replace|resize|align|cent(?:er|re)|änder|setz|mach|zentrier|ausrichten|改为|改成|调整|设置|居中|对齐/iu.test(request))return;
  const hasTitle=/başlı[kğ]|headline|title|titel|überschrift|标题/iu.test(request);
  const colorTarget=/arka\s*plan|zemin|background|hintergrund|背景/iu.test(request);
  const delta:DesignRevision={};
  // Scope colors to their subject. A title color must not paint the canvas.
  const pieces=request.split(/başlı[kğ]\p{Letter}*|headline|title|titel|überschrift|标题|arka\s*plan\p{Letter}*|zemin\p{Letter}*|background|hintergrund|背景/iu);
  const titleFirst=/^(?:başlı[kğ]|headline|title|titel|überschrift|标题)/iu.test(request.slice(pieces[0].length,pieces[0].length+12));
  const scoped=hasTitle&&colorTarget;
  const paint=background(scoped?pieces[titleFirst?2:1]??"":request);
  if(colorTarget&&paint.paper)Object.assign(delta,paint);
  if(size&&/tuval|tasarım|afiş|canvas|poster|design|format|leinwand|画布|海报/iu.test(request))delta.size=size;
  if(hasTitle){
    if(headline)delta.headline=headline;
    const titleColor=scoped?background(pieces[titleFirst?1:2]??"").paper:paper;
    if(titleColor)delta.titleColor=titleColor;
    if(/ortala|cent(?:er|re)|zentrier|居中/iu.test(request))delta.align="center";
    else if(/sola|left|links|左对齐/iu.test(request))delta.align="left";
    else if(/sağa|right|rechts|右对齐/iu.test(request))delta.align="right";
    if(/kalın|bold|fett|加粗/iu.test(request))delta.emphasis="bold";
    else if(/italik|italic|kursiv|斜体/iu.test(request))delta.emphasis="italic";
    else if(/normal|regular|常规/iu.test(request))delta.emphasis="normal";
  }
  if(Object.keys(delta).length)return delta;
}

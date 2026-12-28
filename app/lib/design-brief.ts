// Only explicit design requests enter the editor. No user text is sent to a remote service.
const colors: [RegExp,string][] = [
  [/mavi|blue|blau|蓝色/iu,"#cee6ff"], [/yeşil|green|grün|绿色/iu,"#b9ebd0"],
  [/turuncu|orange|橙色/iu,"#ffbc91"], [/sarı|yellow|gelb|黄色/iu,"#ffe57b"],
  [/pembe|pink|rosa|粉色/iu,"#ffc9df"], [/\bmor\b|purple|violett|lila|紫色/iu,"#d8c8ff"],
  [/kırmızı|\bred\b|\brot\b|红色/iu,"#ff726c"], [/siyah|black|schwarz|黑色/iu,"#171825"],
  [/beyaz|white|weiß|白色/iu,"#ffffff"],
];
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
  const paper=request.match(/#[0-9a-f]{6}(?![0-9a-f])/iu)?.[0]??colors.find(([pattern])=>pattern.test(request))?.[1];
  const template=/doğa|gezi|yürüyüş|dağ|hiking|nature|outdoor|natur|wander|自然|徒步/iu.test(input)?1:
    /menü|menu|yemek|tatlı|food|cafe|kafe|restaurant|speise|美食|菜单/iu.test(input)?3:
    /kapak|kapağı|teknoloji|sunum|atölye|etkinlik|event|tech|cover|workshop|titelbild|科技|封面|活动/iu.test(input)?2:0;
  return {template,paper,size,headline:quoted?.[1].trim()};
}

export function reviseDesign(input:string){
  if(input.length>190||/[\n?？]/u.test(input))return;
  const {paper,headline,size}=designBrief(input);
  const update=/değiştir|olsun|yap\b|ayarla|çevir|change|make|set\b|replace|resize|änder|setz|mach|改为|改成|调整|设置/iu;
  if(!update.test(input))return;
  const title=/başlı[kğ]|headline|title|titel|überschrift|标题/iu.test(input)?headline:undefined;
  const background=/arka\s*plan|zemin|background|hintergrund|背景/iu.test(input)?paper:undefined;
  const dimensions=/tuval|tasarım|afiş|canvas|poster|design|format|leinwand|画布|海报/iu.test(input)?size:undefined;
  if(title||background||dimensions)return {headline:title,paper:background,size:dimensions};
}
export type DesignRevision=NonNullable<ReturnType<typeof reviseDesign>>;

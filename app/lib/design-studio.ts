import { contrastPair } from "./contrast";
import type { DesignRevision } from "./design-brief";
import type { Locale } from "./site";

export const shapes = ["box", "disc", "arch", "diamond", "star", "spark", "ring", "wave", "record", "sun", "hills", "flower"] as const;
export const fonts = ["Arial, sans-serif", "Georgia, serif", "Courier New, monospace", "system-ui, sans-serif"] as const;
export type Shape = typeof shapes[number];
export type Kind = Shape | "text" | "image";
export type Layer = {
  id: number; kind: Kind; x: number; y: number; w: number; h: number;
  angle: number; opacity: number; color: string; locked: boolean; hidden: boolean;
  text: string; font: number; bold: boolean; italic: boolean; align: "left" | "center" | "right"; tracking: number;
  src: string; focus?: number; fit: "cover" | "contain"; radius: number;
};
export type Design = { width: number; height: number; name: string; paper: string; gradient?: {color:string;angle:number}; layers: Layer[] };
export const MAX_LAYERS = 60;
export const MAX_PROJECT = 32 * 1024 * 1024;
export const MAX_EDGE = 4096;
export const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low,n));
export const nextId = (doc: Design) => Math.max(0, ...doc.layers.map(layer => layer.id)) + 1;
export const ink = "#211b3d";
export const swatches = [ink,"#ffffff","#7042ed","#385dec","#58d5bd","#ffcf3e","#ff6b49","#f39dd9"];

export function layer(id: number, kind: Kind, x: number, y: number, w: number, h: number, color: string, extra: Partial<Layer> = {}): Layer {
  return { id, kind, x, y, w, h, color, angle:0, opacity:100, hidden:false, locked:false, font:0, text:"", bold:true,
    italic:false, align:"left", tracking:0, src:"", fit:"cover", radius:0, ...extra };
}

export function templates(locale: Locale) {
  const t = (tr:string,en:string,de:string,zh:string) => ({tr,en,de,zh})[locale];
  const title = (text:string) => ({ text });
  const project = (name:string, width:number, height:number, paper:string, layers:Layer[]):Design => ({name,width,height,paper,layers});
  return [
    project(t("Yaz ritmi","Summer beats","Sommerbeats","夏日节拍"),1080,1080,"#ffb397",[
      layer(1,"disc",630,-160,660,660,"#ff6747"),
      layer(2,"record",555,318,704,704,ink,{angle:-20}),
      layer(3,"star",796,90,180,180,"#ffec62",{angle:10}),
      layer(4,"text",70,64,784,48,ink,{...title(t("AÇIK HAVA  /  CANLI MÜZİK","OPEN AIR  /  LIVE MUSIC","OPEN AIR  /  LIVEMUSIK","户外现场  /  音乐节")),font:2}),
      layer(5,"text",58,143,525,392,ink,title(t("YAZ\nRİTMİ","SUN\nBEATS","SOUND\nWELLE","夏日\n节拍"))),
      layer(6,"wave",-40,744,1190,155,"#fff5de",{angle:-10}),
      layer(7,"spark",560,607,126,126,"#ffec62"),
      layer(8,"text",70,926,475,62,ink,{...title(t("12 TEM  •  19.00","12 JUL  •  7 PM","12 JUL  •  19 UHR","7月12日  •  19:00")),font:2}),
    ]),
    project(t("Doğaya dönüş","Outdoors","Auszeit","回归自然"),1080,1350,"#f7e6bf",[
      layer(1,"disc",545,414,438,438,"#f58655"),
      layer(2,"hills",0,515,1080,835,"#72988d"),
      layer(3,"hills",-270,686,1450,664,"#245b56"),
      layer(4,"hills",-42,922,1540,435,"#123437"),
      layer(5,"text",88,90,904,64,"#123437",{...title(t("HAFTA SONU  /  01","WEEKEND  /  01","WOCHENENDE  /  01","周末  /  01")),font:2,align:"center"}),
      layer(6,"text",56,170,968,208,"#123437",{...title(t("Doğaya dön","Get outside","Raus ins Grün","走进自然")),font:1,italic:true,align:"center"}),
      layer(7,"text",90,1192,900,58,"#f7e6bf",{...title(t("Yürüyüş • Göl rotası","Hiking • Lakeside trail","Wandern • Seeweg","徒步 • 湖畔小径")),align:"center",bold:false}),
    ]),
    project(t("Yaratıcı buluşma","Creative meetup","Kreativtreff","创意聚会"),1600,900,"#23204e",[
      layer(1,"disc",970,-90,802,802,"#6744e7"),
      layer(2,"flower",835,85,710,710,"#dfa5ff",{angle:18}),
      layer(3,"spark",1022,272,336,336,"#23204e"),
      layer(4,"disc",1162,412,56,56,"#c7ff64"),
      layer(5,"text",83,92,620,58,"#c7ff64",{...title(t("TASARIM  /  03","DESIGN  /  03","DESIGN  /  03","设计  /  03")),font:2}),
      layer(6,"text",76,217,764,387,"#ffffff",title(t("Fikirden\nürüne.","Idea to\nimpact.","Idee trifft\nForm.","从灵感\n到产品。"))),
      layer(7,"box",83,725,552,100,"#c7ff64",{radius:50}),
      layer(8,"text",105,747,505,55,"#23204e",{...title(t("Çevrimiçi atölye","Online workshop","Online-Workshop","线上工作坊")),align:"center"}),
    ]),
    project(t("Yeni tatlar","Fresh flavors","Frisch serviert","新口味"),1080,1920,"#f8f0df",[
      layer(1,"arch",78,80,924,1536,"#fcce44"),
      layer(2,"flower",125,220,830,830,"#ff633f",{angle:-9}),
      layer(3,"disc",364,460,352,352,"#80263c"),
      layer(4,"spark",422,518,236,236,"#fff9ee"),
      layer(5,"text",110,1045,860,430,"#80263c",{...title(t("Yeni\ntatlar","Fresh\nflavors","Frisch\nserviert","新鲜\n滋味")),font:1,align:"center"}),
      layer(6,"text",85,1715,910,83,"#80263c",{...title(t("YAZ MENÜSÜ","SUMMER MENU","SOMMERKARTE","夏日菜单")),align:"center",font:2}),
    ]),
    project(t("Yeni sergi","Gallery opening","Vernissage","新展开幕"),1080,1350,"#f2e9ff",[
      layer(1,"arch",94,468,546,760,"#462fa3"),
      layer(2,"disc",454,428,510,510,"#ff653c"),
      layer(3,"ring",518,604,490,490,"#ffd85e"),
      layer(4,"spark",202,704,294,294,"#e5d8ff"),
      layer(5,"text",70,68,940,64,"#462fa3",{...title(t("GALERİ   /   04","GALLERY   /   04","GALERIE   /   04","画廊   /   04")),font:2}),
      layer(6,"text",65,143,945,211,ink,{...title(t("Renk ve form","Color & form","Farbe & Form","色彩与形态")),font:1}),
      layer(7,"text",676,1132,340,83,ink,{...title(t("Giriş serbest","Free entry","Eintritt frei","免费入场")),align:"center"})
    ]),
    project(t("Sezon fırsatı","Seasonal sale","Saisonaktion","限时优惠"),1080,1080,"#123d41",[
      layer(1,"ring",-180,-250,710,710,"#3c8883"),
      layer(2,"star",776,34,247,247,"#dbff7c",{angle:14}),
      layer(3,"disc",834,782,401,401,"#3c8883"),
      layer(4,"wave",-90,650,1280,138,"#dbff7c",{angle:-9}),
      layer(5,"text",94,154,657,80,"#dbff7c",title(t("HAFTA SONU","THIS WEEKEND","WOCHENENDE","周末精选"))),
      layer(6,"text",56,296,968,248,"#ffffff",{...title(t("%20 indirim","20% off","20% Rabatt","八折优惠")),align:"center"}),
      layer(7,"text",102,874,650,77,"#ffffff",{...title(t("Seçili ürünlerde","Selected items","Ausgewählte Artikel","部分商品")),bold:false})
    ])
  ];
}

// The centre of each layer remains reachable even when its edges bleed off the page.
export function constrain(item: Layer, doc: Design): Layer {
  const w=clamp(item.w,8,doc.width*3), h=clamp(item.h,8,doc.height*3);
  return {...item,w,h,x:clamp(item.x,-w/2,doc.width-w/2),y:clamp(item.y,-h/2,doc.height-h/2)};
}
export function resizeDesign(doc:Design,width:number,height:number): Design {
  const scale=Math.min(width/doc.width,height/doc.height);
  return {...doc,width,height,layers:doc.layers.map(a=>({...a,
    x:width/2+(a.x-doc.width/2)*scale,y:height/2+(a.y-doc.height/2)*scale,w:a.w*scale,h:a.h*scale,
  }))};
}
export function moveLayer(doc: Design,id:number,shift:number): Design {
  const layers=doc.layers.slice();
  const at=layers.findIndex(a=>a.id===id);
  if(at<0 || at+shift<0 || at+shift>=layers.length) return doc;
  layers.splice(at+shift,0,...layers.splice(at,1));
  return {...doc,layers};
}
export function scaleFromCorner(a:Layer,dx:number,dy:number,free=false) {
  const rad=a.angle*Math.PI/180, c=Math.cos(rad), s=Math.sin(rad);
  const du=c*dx+s*dy, dv=-s*dx+c*dy;
  const ratio=Math.max(8/Math.min(a.w,a.h),1+(du*a.w+dv*a.h)/(a.w*a.w+a.h*a.h));
  const w=free?Math.max(8,a.w+du):a.w*ratio, h=free?Math.max(8,a.h+dv):a.h*ratio;
  return {...a,w,h,x:a.x+((w-a.w)*(c-1)-(h-a.h)*s)/2,y:a.y+((w-a.w)*s+(h-a.h)*(c-1))/2};
}
export type History = { present: Design; past: Design[]; future: Design[] };
export const startHistory = (present: Design):History=>({present,past:[],future:[]});
export function commit(history:History,next:Design):History {
  if(next===history.present) return history;
  const past=[...history.past,history.present].slice(-40);
  // Bound large raster assets retained by undo without counting shared data twice.
  const images=new Set<string>();
  let size=0;
  for(let i=past.length;i>=0;i--){
    for(const item of (past[i]??next).layers) if(item.src && !images.has(item.src)){
      size+=item.src.length; images.add(item.src);
    }
    if(size>MAX_PROJECT*2){past.splice(0,i+1);break;}
  }
  return {present:next,past,future:[]};
}
export function travel(h:History,redo=false):History {
  if(redo){
    const [present,...future]=h.future;
    return present?{present,past:[...h.past,h.present],future}:h;
  }
  const present=h.past.at(-1);
  return present?{present,past:h.past.slice(0,-1),future:[h.present,...h.future]}:h;
}

const colorPattern=/^#[0-9a-f]{6}$/i;
export function serializeProject(doc:Design) {
  return JSON.stringify({version:"bytequant.design.1",design:doc});
}
export function readProject(source:string):Design {
  const invalid=():never=>{throw Error("Invalid design");};
  if(source.length>MAX_PROJECT) invalid();
  const parsed=JSON.parse(source);
  if(parsed?.version!=="bytequant.design.1") invalid();
  const data=parsed.design as Design;
  const validNumber=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
  const edge=(x:number)=>Number.isInteger(x)&&validNumber(x,64,MAX_EDGE);
  const color=(x:string)=>typeof x==="string"&&colorPattern.test(x);
  const str=(x:string,max:number)=>typeof x==="string"&&x.length<=max&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(x);
  if(!data || !edge(data.width)||!edge(data.height)||!color(data.paper)||!str(data.name,80)||
     !Array.isArray(data.layers)||data.layers.length>MAX_LAYERS) invalid();
  const g=data.gradient;
  if(g!==undefined && (!g || !color(g.color) || !validNumber(g.angle,0,360))) invalid();
  const layers=data.layers.map((a,i)=>{
    if(!a||![...shapes,"text","image"].includes(a.kind)||!color(a.color)||!str(a.text,500)||
      !validNumber(a.x,-MAX_EDGE*4,MAX_EDGE*4)||!validNumber(a.y,-MAX_EDGE*4,MAX_EDGE*4)||
      !validNumber(a.w,0.01,MAX_EDGE*3)||!validNumber(a.h,0.01,MAX_EDGE*3)||
      !validNumber(a.tracking,0,30)||!validNumber(a.angle,-360,360)||!validNumber(a.opacity,0,100)||!validNumber(a.radius,0,50)||
      !Number.isInteger(a.font)||!(a.font>=0&&a.font<fonts.length)||!["left","center","right"].includes(a.align)||
      !["contain","cover"].includes(a.fit)||[a.bold,a.italic,a.hidden,a.locked].some(x=>typeof x!=="boolean")) invalid();
    if(a.focus!==undefined && (!Number.isInteger(a.focus)||!validNumber(a.focus,0,8))) invalid();
    if(a.kind==="image" && (typeof a.src!=="string"||!/^data:image\/(?:png;base64,iVBORw0KGgo|jpeg;base64,\/9j\/)[A-Za-z0-9+/]+=*$/.test(a.src))) invalid();
    return layer(i+1,a.kind,a.x,a.y,a.w,a.h,a.color,{angle:a.angle,opacity:a.opacity,radius:a.radius,
      font:a.font,text:a.text,tracking:a.tracking,bold:a.bold,italic:a.italic,align:a.align,hidden:a.hidden,locked:a.locked,
      ...(a.kind==="image" && a.focus!==undefined ? {focus:a.focus}:{}),fit:a.fit,src:a.kind==="image"?a.src:""});
  });
  return {name:data.name,paper:data.paper,...(g?{gradient:{color:g.color,angle:g.angle}}:{}),width:data.width,height:data.height,layers};
}

export type StudioSession={history:History; saved:Design};
export type DesignChanges=DesignRevision;

export const palettes = [
  {name:"lagoon",colors:["#dcf6ee","#103f46","#42b9a5","#ff9c55"]},
  {name:"dusk",colors:["#211c48","#fff1da","#8561e8","#ff91ba"]},
  {name:"citrus",colors:["#fff5cc","#392448","#ffb730","#ee5c34"]},
  {name:"rose",colors:["#ffe5f1","#4b1e43","#f28ba4","#8066d9"]},
] as const;

export function recolorDesign(doc:Design,palette:typeof palettes[number]){
  const [paper,foreground,accent,detail]=palette.colors;
  let hill=0;
  return {...doc,paper,gradient:undefined,layers:doc.layers.map(a=>{
    if(a.hidden||a.locked||a.kind==="image")return a;
    const color=a.kind==="text" ? (a.color===doc.paper?paper:foreground)
      : a.kind==="hills" ? [detail,accent,foreground][hill++%3]
      : a.kind==="disc"||a.kind==="arch"||a.kind==="box"?accent
      : a.kind==="spark"||a.kind==="wave"?paper
      : a.kind==="record"?foreground:detail;
    return {...a,color};
  })};
}

// Estimate contrast against both ends of the background. A photo or shape
// behind text can still change the final appearance, so the preview is essential.
function matchingInk(current:string,paper:string,end=paper){
  const ratio=(color:string)=>Math.min(contrastPair(color,paper)!.ratio,contrastPair(color,end)!.ratio);
  if(ratio(current)>=4.5)return current;
  return [ink,"#ffffff","#000000"].reduce((best,color)=>ratio(color)>ratio(best)?color:best,current);
}
export function headlineLayer(doc:Design){
  return doc.layers.filter(a=>a.kind==="text"&&!a.hidden).sort((a,b)=>b.h-a.h)[0];
}
export function changeDesign(doc:Design,changes:DesignChanges) {
  const {headline,paper,size,align,titleColor,emphasis}=changes;
  const layers=[...doc.layers];
  let title=headlineLayer(doc);
  if(!title&&headline&&layers.length<MAX_LAYERS){
    title=layer(nextId(doc),"text",doc.width*.08,doc.height*.09,doc.width*.84,doc.height*.18,
      matchingInk(ink,paper??doc.paper,changes.gradient?.color??(!paper?doc.gradient?.color:undefined)),{align:"center"});
    layers.push(title);
  }
  if((headline||align||titleColor||emphasis)&&(!title||title.locked))return doc;
  const next={...doc,paper:paper??doc.paper,gradient:paper?changes.gradient:doc.gradient,name:headline||doc.name,layers:layers.map(a=>{
    if(a.locked||a.hidden||a.kind!=="text")return a;
    const color=paper&&a.color!==doc.paper?matchingInk(a.color,paper,changes.gradient?.color):a.color;
    if(a!==title)return color===a.color?a:{...a,color};
    return {...a,text:headline??a.text,color:titleColor??color,
      align:align??a.align,
      bold:emphasis?emphasis==="bold":a.bold,italic:emphasis?emphasis==="italic":a.italic};
  })};
  return size?resizeDesign(next,size[0],size[1]):next;
}

// Omit sample dates and captions when the author supplies a real title.
export function personalizedDesign(start:Design,changes:DesignChanges){
  const title=headlineLayer(start);
  const layers=changes.headline?start.layers.filter(a=>a===title || (a.kind!=="text" && a.kind!=="box")):start.layers;
  return changeDesign({...start,layers},changes);
}


// SVG endpoints in canvas units keep the same angle on tall and wide artboards.
export function gradientLine({width,height}:Design,angle:number) {
  const radians=angle*Math.PI/180, x=Math.sin(radians),y=-Math.cos(radians);
  const half=(Math.abs(x)*width+Math.abs(y)*height)/2;
  return {x1:width/2-half*x,y1:height/2-half*y,x2:width/2+half*x,y2:height/2+half*y};
}

function bounds(a:Layer) {
  const c=Math.abs(Math.cos(a.angle*Math.PI/180)),s=Math.abs(Math.sin(a.angle*Math.PI/180));
  const x=a.x+a.w/2,y=a.y+a.h/2,hx=(a.w*c+a.h*s)/2,hy=(a.w*s+a.h*c)/2;
  return {x:[x,x-hx,x+hx],y:[y,y-hy,y+hy]};
}

// Compare visible bounding boxes in artwork units, using a screen-pixel tolerance.
export function snapLayer(doc:Design,a:Layer,scale:number) {
  const moving=bounds(a);
  const targets=[{x:[doc.width/2,0,doc.width],y:[doc.height/2,0,doc.height]},
    ...doc.layers.filter(layer=>layer.id!==a.id&&!layer.hidden&&layer.opacity>0).map(bounds)];
  const guides:{x?:number;y?:number}={};
  const result={...a};
  for(const axis of ["x","y"] as const){
    const limit=axis==="x"?doc.width:doc.height;
    let nearest=5/scale;
    for(const target of targets)for(const line of target[axis]){
      if(line<0||line>limit)continue;
      for(const point of moving[axis]){
        const delta=line-point;
        const center=moving[axis][0]+delta;
        if(center<0||center>limit||Math.abs(delta)>=nearest)continue;
        nearest=Math.abs(delta);
        guides[axis]=line;
        result[axis]=a[axis]+delta;
      }
    }
  }
  return {item:result,guides};
}

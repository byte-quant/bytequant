import {fold} from "./search-text";
import type {Locale} from "./site";
import type {Findings,Source} from "./agent-research";

// Approximate city centres, never browser coordinates. The only user-dependent
// parameters sent here are fixed public points and currency codes.
const cities: [string,number,number,string?,string?][]=[
  ["İstanbul",41.01,28.97,undefined,"伊斯坦布尔"],["Ankara",39.93,32.86],["İzmir",38.42,27.14],
  ["Adana",37,35.32],["Adıyaman",37.76,38.28],["Afyonkarahisar",38.76,30.54,undefined,"afyon"],
  ["Ağrı",39.72,43.05],["Amasya",40.65,35.83],["Antalya",36.89,30.71],["Artvin",41.18,41.82],
  ["Aydın",37.85,27.84],["Balıkesir",39.65,27.89],["Bilecik",40.14,29.98],["Bingöl",38.89,40.5],
  ["Bitlis",38.4,42.11],["Bolu",40.74,31.61],["Burdur",37.72,30.29],["Bursa",40.19,29.06],
  ["Çanakkale",40.15,26.41],["Çankırı",40.6,33.62],["Çorum",40.55,34.96],["Denizli",37.78,29.09],
  ["Diyarbakır",37.92,40.23],["Edirne",41.68,26.56],["Elazığ",38.68,39.22],["Erzincan",39.75,39.49],
  ["Erzurum",39.9,41.27],["Eskişehir",39.77,30.52],["Gaziantep",37.07,37.38],["Giresun",40.92,38.39],
  ["Gümüşhane",40.46,39.48],["Hakkari",37.58,43.74],["Hatay",36.2,36.16,undefined,"antakya"],
  ["Isparta",37.76,30.56],["Mersin",36.8,34.63],["Kars",40.6,43.1],["Kastamonu",41.38,33.78],
  ["Kayseri",38.72,35.48],["Kırklareli",41.74,27.23],["Kırşehir",39.15,34.16],["Kocaeli",40.77,29.92,undefined,"izmit"],
  ["Konya",37.87,32.49],["Kütahya",39.42,29.98],["Malatya",38.35,38.31],["Manisa",38.62,27.43],
  ["Kahramanmaraş",37.58,36.93],["Mardin",37.31,40.74],["Muğla",37.22,28.36],["Muş",38.73,41.49],
  ["Nevşehir",38.63,34.71],["Niğde",37.97,34.68],["Ordu",40.98,37.88],["Rize",41.02,40.52],
  ["Sakarya",40.78,30.4,undefined,"adapazari"],["Samsun",41.29,36.33],["Siirt",37.93,41.94],
  ["Sinop",42.03,35.15],["Sivas",39.75,37.02],["Tekirdağ",40.98,27.51],["Tokat",40.32,36.55],
  ["Trabzon",41,39.72],["Tunceli",39.11,39.55],["Şanlıurfa",37.16,38.79,undefined,"urfa"],
  ["Uşak",38.68,29.41],["Van",38.5,43.38],["Yozgat",39.82,34.81],["Zonguldak",41.45,31.79],
  ["Aksaray",38.37,34.03],["Bayburt",40.26,40.22],["Karaman",37.18,33.22],["Kırıkkale",39.85,33.51],
  ["Batman",37.88,41.13],["Şırnak",37.52,42.46],["Bartın",41.63,32.34],["Ardahan",41.11,42.7],
  ["Iğdır",39.92,44.05],["Yalova",40.66,29.28],["Karabük",41.2,32.62],["Kilis",36.72,37.12],
  ["Osmaniye",37.07,36.25],["Düzce",40.84,31.16],
  ["Berlin",52.52,13.4,"Europe/Berlin","柏林"],["Hamburg",53.55,9.99,"Europe/Berlin"],
  ["München",48.14,11.58,"Europe/Berlin","munich"],["London",51.51,-.13,"Europe/London","londra|伦敦"],
  ["Paris",48.86,2.35,"Europe/Paris","巴黎"],["New York",40.71,-74.01,"America/New_York","纽约"],
  ["Beijing",39.9,116.41,"Asia/Shanghai","北京|pekin"],["Shanghai",31.23,121.47,"Asia/Shanghai","上海"],
  ["Tokyo",35.68,139.69,"Asia/Tokyo","东京"],["Madrid",40.42,-3.7,"Europe/Madrid"]
];
const codes:Record<string,string>={
  dolar:"USD",dollar:"USD",dollars:"USD",usd:"USD",美元:"USD",euro:"EUR",avro:"EUR",eur:"EUR",欧元:"EUR",
  tl:"TRY",lira:"TRY",lirasi:"TRY",try:"TRY",里拉:"TRY",sterlin:"GBP",gbp:"GBP",英镑:"GBP",
  cny:"CNY",yuan:"CNY",人民币:"CNY",jpy:"JPY",日元:"JPY",chf:"CHF",cad:"CAD",aud:"AUD"
};
type Query={kind:"quakes"}|{kind:"weather";city:typeof cities[number];tomorrow:boolean}|{kind:"rate";base:string;quote:string;amount:number};

export function currentQuery(topic:string,locale:Locale):Query|undefined {
  const t=fold(topic).replace(/[?？!。]+$/u,"").trim();
  // Never answer a local or historical request with an unrelated global event.
  if (/^(?:(?:dunyada(?:ki)? )?(?:son|bugunku|guncel) depremler?|(?:latest|recent) (?:worldwide )?earthquakes?(?: worldwide)?|(?:aktuelle|letzte) erdbeben(?: weltweit)?|(?:全球)?最新地震)$/u.test(t)) return {kind:"quakes"};
  if (/\b(?:hava|yagmur|sicaklik|derece|weather|temperature|rain|wetter|regen|temperatur)\b|天气|下雨|气温/u.test(t)) {
    const name=t.replace(/['’](?:da|de|ta|te)\b/gu,"").replace(/\b(?:hava(?:si)?|nasil|durumu|bugun|su an|simdi|kac|derece|sicaklik|yagmur|var|mi|yagacak|olacak|yarin|icin|goster|ver|tahmini|what|s|is|it|the|how|will|weather|in|today|tomorrow|right|now|rain|temperature|forecast|wie|wird|das|ist|wetter|heute|morgen|regen|temperatur)\b|今天|明天|现在|天气|气温|怎么样|如何|会|下雨|吗|的|['’,]/gu," ").replace(/\s+/gu," ").trim();
    const city=cities.find(([label,,,,alias])=>fold(label)===name || alias?.split("|").includes(name));
    if (city) return {kind:"weather",city,tomorrow:/yarin|tomorrow|morgen|明天/u.test(t)};
    return;
  }
  const pair:string[]=[];
  const residue=t.replace(/\b(?:dolar|dollars?|usd|euro|avro|eur|tl|lira(?:si)?|try|sterlin|gbp|cny|yuan|jpy|chf|cad|aud)\b|美元|欧元|里拉|英镑|人民币|日元/gu,key=>{
    pair.push(codes[key]);return " ";
  }).replace(/\b(?:bugun|bugunku|guncel|simdi|su an|kuru|kur|ne kadar|kac|eder|fiyati|hesapla|cevir|turk|how much|what|is|the|to|in|today|exchange|rate|current|convert|wie viel|sind|ist|heute|wechselkurs|kurs|in)\b|今天|汇率|多少|换算|等于|兑|是|[/]/gu," ").trim();
  if (!pair.length || pair.length>2 || (residue && !/^\d{1,5}(?:[.,]\d{1,2})?$/u.test(residue))) return;
  if (pair.length===1 && locale==="tr" && /kac|kuru|ne kadar|fiyati/u.test(t)) pair.push("TRY");
  if (pair.length!==2 || pair[0]===pair[1]) return;
  return {kind:"rate",base:pair[0],quote:pair[1],amount:residue?Number(residue.replace(",",".")):1};
}

type Reading={answer:string;detail:string;source:Source};
const words=(locale:Locale)=>(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
const day=86400000;
const get=async(url:string,signal:AbortSignal)=>{
  const response=await fetch(url,{signal,cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",redirect:"error"});
  if (!response.ok) throw new Error("unavailable");
  return response.json();
};

async function rate(query:Extract<Query,{kind:"rate"}>,locale:Locale,signal:AbortSignal,now:number):Promise<Reading>{
  const {base,quote,amount}=query;
  const l=words(locale);
  const from=new Date(now-14*day).toISOString().slice(0,10);
  const href="https://api.frankfurter.dev/v2/rates?"+new URLSearchParams({base,quotes:quote,providers:"ECB",from});
  type Row={date:string;rate:number;base:string;quote:string};
  const rows:Row[]=await get(href,signal);
  const [last,previous]=rows.filter(r=>r.base===base && r.quote===quote && Number.isFinite(r.rate) && r.rate>0 &&
    /^\d{4}-\d\d-\d\d$/u.test(r.date) && Date.parse(r.date)<=now && Date.parse(r.date)>=now-15*day)
    .sort((a,b)=>b.date.localeCompare(a.date));
  if(!last || now-Date.parse(last.date)>7*day) throw new Error("outdated");
  const fmt=(v:number)=>v.toLocaleString(locale,{maximumFractionDigits:6});
  const change=previous && previous.date!==last.date
    ? previous.date+" → "+last.date+" · "+(last.rate/previous.rate-1).toLocaleString(locale,{style:"percent",signDisplay:"exceptZero",maximumFractionDigits:2})+". " : "";
  return {
    answer:fmt(amount)+" "+base+" ≈ "+fmt(amount*last.rate)+" "+quote+" · "+last.date,
    detail:(amount!==1?"1 "+base+" ≈ "+fmt(last.rate)+" "+quote+". ":"")+change+l(
      "ECB referans kuru üzerinden hesaplandı. Bankanın işlem kuru farklı olabilir.",
      "Calculated from ECB reference rates. Your bank’s rate may differ.",
      "Aus EZB-Referenzkursen berechnet. Der Bankkurs kann abweichen.",
      "按欧洲央行参考汇率计算，银行成交价可能不同。"),
    source:{title:base+" / "+quote+" · "+last.date,provider:"ECB · Frankfurter",href}
  };
}

type Hour={time:string;data:{instant:{details:{air_temperature:number;wind_speed:number}};next_1_hours?:{details:{precipitation_amount:number}}}};
async function weather(query:Extract<Query,{kind:"weather"}>,locale:Locale,signal:AbortSignal,now:number):Promise<Reading>{
  const {city:[city,lat,lon,timeZone="Europe/Istanbul"],tomorrow}=query;
  const l=words(locale);
  const href="https://api.met.no/weatherapi/locationforecast/2.0/compact?"+new URLSearchParams({lat:String(lat),lon:String(lon)});
  const {properties:{meta,timeseries}}=await get(href,signal);
  const updated=Date.parse(meta.updated_at);
  if(!Number.isFinite(updated) || updated>now+600000 || now-updated>day/2 ||
    meta.units.air_temperature!=="celsius" || meta.units.wind_speed!=="m/s" || meta.units.precipitation_amount!=="mm") throw new Error("outdated");
  const localDay=new Intl.DateTimeFormat("sv-SE",{timeZone,day:"numeric",month:"numeric",year:"numeric"});
  const today=localDay.format(now);
  const date=tomorrow?new Date(Date.parse(today)+day).toISOString().slice(0,10):today;
  const hours=(timeseries as Hour[]).filter(h=>tomorrow?localDay.format(Date.parse(h.time))===date:Date.parse(h.time)>now-3600000);
  const window=tomorrow?hours:hours.slice(0,6);
  if(window.length<(tomorrow?23:6) || window.some((h,i)=>i>0 && Date.parse(h.time)-Date.parse(window[i-1].time)!==3600000) || (!tomorrow && Date.parse(window[0].time)>now)) throw new Error("incomplete");
  const temps=window.map(h=>h.data.instant.details.air_temperature);
  const wind=window.map(h=>h.data.instant.details.wind_speed);
  const rain=window.map(h=>h.data.next_1_hours?.details.precipitation_amount);
  if(![...temps,...wind].every(Number.isFinite)) throw new Error("incomplete");
  const fmt=(n:number)=>n.toLocaleString(locale,{maximumFractionDigits:1});
  const clock=(ms:number)=>new Date(ms).toLocaleTimeString(locale,{timeZone,timeStyle:"short"});
  const range=fmt(Math.min(...temps))+" … "+fmt(Math.max(...temps))+" °C";
  const span=tomorrow?date:date+" "+clock(Date.parse(window[0].time));
  const mm=rain.every((v):v is number=>typeof v==="number" && Number.isFinite(v))?fmt(rain.reduce((a,b)=>a+b,0))+" mm":"";
  return {answer:city+" · "+span+" · "+(tomorrow?range:fmt(temps[0])+" °C")+" · "+l("tahmin","forecast","Prognose","预报"),
    detail:[(!tomorrow && window.length>1)?range:"",l("En yüksek rüzgâr","Peak wind","Max. Wind","最大风速")+" "+fmt(Math.max(...wind)*3.6)+" km/h",
      mm && l("Toplam yağış","Total precipitation","Niederschlag","总降水量")+" "+mm].filter(Boolean).join(" · ")+
      " ("+window.length+" "+l("saat","h","Std.","小时")+").",
    source:{title:"MET Norway · "+city,provider:l("Saatlik veriden hesaplandı","Calculated from hourly data","Aus Stundenwerten berechnet","根据每小时数据计算"),journal:new Date(updated).toLocaleString(locale,{timeZone,day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",timeZoneName:"short"}),href}};
}

async function earthquakes(locale:Locale,signal:AbortSignal,now:number):Promise<Reading>{
  const feed="https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson";
  const {metadata,features}=await get(feed,signal);
  const generated=metadata?.generated;
  if(!Number.isSafeInteger(generated) || generated>now+300000 || now-generated>3600000 ||
    !Array.isArray(features) || metadata.count!==features.length) throw new Error("outdated");
  type EventRow={id:string;properties:{time:number;mag:number;place:string;type:string}};
  const rows=(features as EventRow[]).filter(({id,properties:p})=>
    /^[a-z0-9]{4,32}$/iu.test(id) && p?.type==="earthquake" && Number.isFinite(p.mag) && p.mag>=4.5 &&
    Number.isSafeInteger(p.time) && p.time>=now-day && p.time<=generated &&
    typeof p.place==="string" && p.place.length>0 && p.place.length<=180 && !/[<>\[\]\n\u202a-\u202e]/u.test(p.place)
  ).sort((a,b)=>b.properties.time-a.properties.time);
  if(!rows.length) throw new Error("no-records");
  const l=words(locale);
  const {id,properties:event}=rows[0];
  const time=(stamp:number)=>new Date(stamp).toLocaleString(locale,{dateStyle:"medium",timeStyle:"short",timeZone:"UTC"})+" UTC";
  return {
    answer:"M "+event.mag.toLocaleString(locale)+" · "+event.place+" · "+time(event.time),
    detail:l("Dünya genelinde son 24 saatteki 4,5 ve üzeri depremler arasında en yeni kayıt. Veriler değişebilir. Erken uyarı amacıyla kullanmayın.",
      "Latest worldwide M4.5+ event in the past 24 hours. Data may change. Do not use for early warning.",
      "Neuestes Beben ab M4,5 weltweit in den letzten 24 Stunden. Vorläufige Angaben. Nicht zur Frühwarnung geeignet.",
      "全球近24小时内最新的4.5级及以上地震。数据可能修订，不能用于预警。"),
    source:{title:"USGS · "+event.place,provider:"USGS",journal:time(generated),href:"https://earthquake.usgs.gov/earthquakes/eventpage/"+id}
  };
}

export async function currentAnswer(query:Query,topic:string,locale:Locale,signal:AbortSignal):Promise<Findings>{
  const checkedAt=Date.now();
  const providers=[{weather:"MET Norway",rate:"Frankfurter",quakes:"USGS"}[query.kind]];
  const controller=new AbortController();
  const cancel=()=>controller.abort();
  signal.throwIfAborted();
  signal.addEventListener("abort",cancel,{once:true});
  const timeout=setTimeout(cancel,9000);
  const base={topic,checkedAt,providers,papers:[],failed:[]};
  try {
    const {answer,detail,source}=query.kind==="weather"?await weather(query,locale,controller.signal,checkedAt):
      query.kind==="quakes"?await earthquakes(locale,controller.signal,checkedAt):await rate(query,locale,controller.signal,checkedAt);
    signal.throwIfAborted();
    return {...base,articles:[source],reading:{answer,detail,kind:query.kind}};
  } catch {
    signal.throwIfAborted();
    return {...base,articles:[],failed:providers};
  } finally {clearTimeout(timeout);signal.removeEventListener("abort",cancel);}
}

// Follow-ups can only reuse an already displayed public lookup or a fixed
// city name. Never append earlier prompts, documents or model answers.
export function followUpTopic(text:string,last:Findings|undefined,locale:Locale) {
  if(!last?.articles.length) return;
  const t=fold(text).replace(/[?？!。]+$/u,"").replace(/^(?:peki|ve|and|und)[,\s]+/u,"").trim();
  if(last.subjects) {
    // Only reuse the selected public topic, never the entire prior message.
    const select=t.match(/^(?:(?:what about|tell me (?:more )?about|explain|was ist mit|erklare|那|介绍一下|解释一下)\s*)?(?:the |die |den |dem |das )?(birinci|ilk|ikinci|first|second|erste[nrs]?|zweite[nrs]?|第一|第二)(?:si(?:ni)?|yi|ini| one|项|个)?(?: (?:hakkinda )?(?:ne|nasil|bilgi ver|anlat|acikla|detaylandir)|呢)?$/u);
    if(select) return last.subjects[/^(?:ilk|birinci|first|erste|第一)/u.test(select[1])?0:1];
  }
  if(last.reading?.kind==="weather" && /^(?:yarin(?: nasil)?|tomorrow|what about tomorrow|morgen|明天呢)$/u.test(t)){
    const previous=currentQuery(last.topic,locale);
    if(previous?.kind==="weather") return previous.city[0]+{tr:" yarın hava",en:" weather tomorrow",de:" Wetter morgen",zh:"明天天气"}[locale];
  }
  if(last.reading?.kind==="rate"){
    const previous=currentQuery(last.topic,locale);
    const change=t.match(/^(?:ya |what about |how about |那)?(\d{1,5}(?:[.,]\d{1,2})?)\s*([a-z]+|美元|欧元|里拉|人民币)?(?:呢)?$/u);
    if(previous?.kind==="rate" && change && (!change[2] || codes[change[2]]===previous.base))
      return change[1]+" "+previous.base+" "+previous.quote;
  }
  if(!last.reading && /^(?:nerede dogdu|kac yasinda oldu|(?:hangi yil|ne zaman|kac yilinda) (?:dogdu|oldu|kuruldu)|nufusu (?:kac|ne kadar)|baskenti neresi|hangi ulkede|(?:when|where) was (?:she|he) born|when did (?:she|he) die|how old was (?:she|he) when (?:she|he) died|wann starb (?:er|sie)|(?:wo|wann) wurde (?:er|sie) geboren|在哪里出生|什么时候出生|什么时候去世|去世时几岁)$/u.test(t))
    return last.topic;
}

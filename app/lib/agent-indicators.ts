import {fold} from "./search-text";
import {safeKeywords} from "./agent-search-intent";
import type {Locale} from "./site";
import type {Source} from "./agent-research";

// Send only a public identifier, never a conversation, attachment, or arbitrary
// URL. Each metric comes from World Development Indicators (source 2).
const metrics=[
  [/kisi basi\w* (?:gsy[i]?h|gayrisafi yurt ici hasila\w*)|gdp per capita|bip pro kopf|人均\s*gdp/u,"NY.GDP.PCAP.CD","USD","Kişi başına GSYH","GDP per capita","BIP pro Kopf","人均 GDP"],
  [/gsy[i]?h|gayrisafi yurt|gross domestic product|\bgdp\b|\bbip\b|国内生产总值/u,"NY.GDP.MKTP.CD","USD","GSYH","GDP","BIP","国内生产总值"],
  [/dogumda yasam|yasam beklentisi|life expectancy|lebenserwartung|预期寿命/u,"SP.DYN.LE00.IN","years","Doğuşta beklenen yaşam süresi","Life expectancy at birth","Lebenserwartung bei Geburt","出生时预期寿命"],
  [/yuzolcumu|surface area|gesamtflache|国土面积/u,"AG.SRF.TOTL.K2","km²","Yüzölçümü","Surface area","Fläche","国土面积"],
  [/nufus|population|einwohner|bevolkerung|人口/u,"SP.POP.TOTL","","Nüfus","Population","Bevölkerung","人口"],
] as const;
const codes="AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GH GM GN GQ GR GT GW GY HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TZ UA UG US UY UZ VC VE VN VU WS YE ZA ZM ZW".split(" ");
const regions=new Map<Locale,{id:string;name:string;key:string}[]>();
function country(t:string,locale:Locale){
  if(!regions.has(locale)){
    const labels=new Intl.DisplayNames(locale,{type:"region"});
    regions.set(locale,codes.map(id=>{
      const name=labels.of(id)??id;
      return {id,name,key:fold(name)};
    }));
  }
  const matches=regions.get(locale)!.filter(({key})=>{
    const i=t.indexOf(key);
    return i>=0 && (locale==="zh" || (!/\p{L}/u.test(t[i-1]??"") && !/\p{L}/u.test(t[i+key.length]??"")));
  });
  const unique=matches.filter(a=>!matches.some(b=>a!==b && b.key.includes(a.key)));
  return unique.length===1?unique[0]:undefined;
}
const packages=new Set("react react-dom vue svelte solid-js typescript next vite eslint express lodash prettier axios zod playwright vitest webpack tailwindcss pnpm astro d3 three jquery redux rxjs dayjs prisma".split(" "));
const versions=/surum|version|lisans|licen[cs]e|lizenz|版本|许可证/u;

export function dataQuery(input:string,locale:Locale){
  if(!safeKeywords(input) || input.length>120)return;
  const t=fold(input);
  if(versions.test(t) && !/\b(?:security|vulnerabilit\w*|bug|sorun|hata|acigi|degisiklik|changelog|migration|migrate|update|upgrade|downgrade|how|nasil|uyumlu|compatible|difference)\b/u.test(t)){
    const pkg=[...new Set(t.match(/[a-z][a-z0-9-]*/gu)?.filter(name=>packages.has(name)))];
    if(pkg.length===1 && !/\d|beta|canary|alpha|previous|eski/u.test(t))return {provider:"npm" as const,name:pkg[0]};
  }
  const metric=metrics.find(([rule])=>rule.test(t));
  if(!metric || /growth|increase|density|sehir|artis|yogunluk|kentsel|karsilastir|oran|buyume|tahmin|compare|forecast|wachstum|dichte|密度|增长|预测/u.test(t))return;
  const place=country(t,locale);
  if(!place)return;
  // Reject a second entity or geographic qualifier ("Paris, France").
  // A country total is not evidence for a city, subgroup or region.
  const remainder=t.replace(place.key," ").replace(metric[0]," ")
    .replace(/\b(?:nin|in|nun|un|si|nu|su|u|i|nde|da|de|nda|s|sundaki|yilinda|yili|icin|kac\w*|ne|kadar\w*|nedir|oldu|en|son|guncel|toplam|verisi|degeri|arastir|dunya|bankasi|ara|webde|ve|yurt|ici|hasila\w*|kisi|basina|what|is|the|of|for|how|many|in|total|latest|current|year|find|search|research|world|bank|was|wie|gross|hoch|viele|hat|im|ist|von|das|die|insgesamt|jahr|aktuell)\b|最新|多少|是|有|的|年|总|查询|搜索|目前|现在|[0-9\s?'’.,：？。]/gu,"");
  if(remainder)return;
  const years=t.match(/(?:19|20)\d\d/gu)??[];
  if(years.length<2)return {provider:"World Bank" as const,place,metric,year:years[0]};
}

async function fetchData(url:string,signal:AbortSignal){
  const response=await fetch(url,{signal,redirect:"error",cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"});
  if(!response.ok || Number(response.headers.get("Content-Length"))>500000)throw Error("source-unavailable");
  return response.json();
}

export async function loadObservation(query:NonNullable<ReturnType<typeof dataQuery>>,locale:Locale,signal:AbortSignal):Promise<Source[]>{
  const provider=query.provider;
  if(query.provider==="npm"){
    const name=query.name;
    const pkg=await fetchData("https://registry.npmjs.org/"+name+"/latest",signal);
    if(pkg.name!==name || typeof pkg.version!=="string" || !/^\d{1,6}\.\d{1,6}\.\d{1,6}$/u.test(pkg.version))return [];
    const license=typeof pkg.license==="string" && /^[a-z0-9.+-]{2,32}$/iu.test(pkg.license)?pkg.license:null;
    return [{provider,title:name,href:"https://www.npmjs.com/package/"+name+"/v/"+pkg.version,
      fact:"npm latest · "+pkg.version+(license?" · "+({tr:"Bildirilen lisans",en:"Declared license",de:"Angegebene Lizenz",zh:"声明的许可证"})[locale]+" "+license:"")}];
  }
  const {place,metric:[,key,unit,tr,en,de,zh],year}=query;
  const url="https://api.worldbank.org/v2/country/"+place.id+"/indicator/"+key+"?format=json&per_page=8"+(year?"&date="+year:"");
  const data=await fetchData(url,signal);
  if(String(data?.[0]?.sourceid)!=="2" || !Array.isArray(data[1]))return [];
  type Entry={indicator?:{id?:string};country?:{id?:string};date:string;value:number};
  const valid=(data[1] as Entry[]).filter(r=>r?.indicator?.id===key && r.country?.id===place.id &&
    /^(19|20)\d{2}$/u.test(r.date) && +r.date<=new Date().getUTCFullYear() && (!year||r.date===year) && Number.isFinite(r.value) && r.value>=0)
    .sort((a,b)=>+b.date- +a.date);
  const [latest,prior]=valid;
  if(!latest)return [];
  const suffix=unit==="years"?({tr:"yıl",en:"years",de:"Jahre",zh:"年"})[locale]:unit;
  const format=(r:Entry)=>r.date+" · "+new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format(r.value)+(suffix?" "+suffix:"");
  const change=prior?.value && +prior.date===+latest.date-1?
    "\n"+format(prior)+" → "+new Intl.NumberFormat(locale,{style:"percent",signDisplay:"exceptZero",maximumFractionDigits:2}).format(latest.value/prior.value-1):"";
  return [{title:place.name+" · "+{tr,en,de,zh}[locale],provider,year:+latest.date,
    href:"https://data.worldbank.org/indicator/"+key+"?locations="+place.id,
    fact:format(latest)+change,journal:"World Development Indicators · CC BY 4.0"}];
}

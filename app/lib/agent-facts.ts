import type { Locale } from "./site";
import { fold } from "./search-text";

// Facts only. Localize country and currency names with the browser's CLDR data.
// A capital, currency or element lookup must identify exactly one subject.
const places = [
  "CH CHF Bern 伯尔尼","LU EUR Luxembourg 卢森堡","SI EUR Ljubljana 卢布尔雅那","SK EUR Bratislava 布拉迪斯拉发",
  "TR TRY Ankara 安卡拉","DE EUR Berlin 柏林","FR EUR Paris 巴黎","CN CNY Beijing 北京","JP JPY Tokyo 东京",
  "CA CAD Ottawa 渥太华","US USD Washington_D.C. 华盛顿","GB GBP London 伦敦","IE EUR Dublin 都柏林",
  "AU AUD Canberra 堪培拉","NZ NZD Wellington 惠灵顿","BR BRL Brasília 巴西利亚","AR ARS Buenos_Aires 布宜诺斯艾利斯",
  "CL CLP Santiago 圣地亚哥","PE PEN Lima 利马","MX MXN Mexico_City 墨西哥城","CO COP Bogotá 波哥大",
  "PT EUR Lisbon 里斯本","ES EUR Madrid 马德里","IT EUR Rome 罗马","NL EUR Amsterdam 阿姆斯特丹",
  "AT EUR Vienna 维也纳","HU HUF Budapest 布达佩斯","CZ CZK Prague 布拉格","PL PLN Warsaw 华沙",
  "DK DKK Copenhagen 哥本哈根","SE SEK Stockholm 斯德哥尔摩","NO NOK Oslo 奥斯陆","FI EUR Helsinki 赫尔辛基",
  "BE EUR Brussels 布鲁塞尔","IS ISK Reykjavík 雷克雅未克","GR EUR Athens 雅典","RO RON Bucharest 布加勒斯特",
  "BG EUR Sofia 索非亚","RS RSD Belgrade 贝尔格莱德","HR EUR Zagreb 萨格勒布","AL ALL Tirana 地拉那",
  "UA UAH Kyiv 基辅","RU RUB Moscow 莫斯科","AZ AZN Baku 巴库","GE GEL Tbilisi 第比利斯","UZ UZS Tashkent 塔什干",
  "KZ KZT Astana 阿斯塔纳","IN INR New_Delhi 新德里","KR KRW Seoul 首尔","TH THB Bangkok 曼谷",
  "VN VND Hanoi 河内","SG SGD Singapore 新加坡","PK PKR Islamabad 伊斯兰堡","BD BDT Dhaka 达卡",
  "AE AED Abu_Dhabi 阿布扎比","SA SAR Riyadh 利雅得","QA QAR Doha 多哈","IR IRR Tehran 德黑兰",
  "IQ IQD Baghdad 巴格达","EG EGP Cairo 开罗","MA MAD Rabat 拉巴特","DZ DZD Algiers 阿尔及尔",
  "KE KES Nairobi 内罗毕","NG NGN Abuja 阿布贾","ET ETB Addis_Ababa 亚的斯亚贝巴","GH GHS Accra 阿克拉",
].map(row=>row.split(" "));
const city:Record<string,string[]>={
  tr:"CN Pekin|GB Londra|IE Dublin|PT Lizbon|IT Roma|AT Viyana|HU Budapeşte|CZ Prag|PL Varşova|DK Kopenhag|BE Brüksel|GR Atina|RO Bükreş|BG Sofya|RS Belgrad|AL Tiran|UA Kiev|RU Moskova|AZ Bakü|GE Tiflis|UZ Taşkent|IN Yeni_Delhi|KR Seul|SG Singapur|PK İslamabad|BD Dakka|SA Riyad|IR Tahran|IQ Bağdat|EG Kahire|DZ Cezayir".split("|"),
  de:"CN Peking|JP Tokio|MX Mexiko-Stadt|PT Lissabon|IT Rom|AT Wien|CZ Prag|PL Warschau|DK Kopenhagen|BE Brüssel|GR Athen|RO Bukarest|RS Belgrad|UA Kyjiw|RU Moskau|GE Tiflis|UZ Taschkent|IN Neu-Delhi|SG Singapur|SA Riad|IR Teheran|IQ Bagdad|EG Kairo|DZ Algier|ET Addis_Abeba".split("|"),
};
const names=new Map<string, {code:string; name:string; alias:string; unit:string; capital:string}[]>();
function geography(t:string,locale:Locale){
  const money=/para birim|currency|wahrung|货币/u.test(t);
  const both=money && /baskent|capital|hauptstadt|首都/u.test(t);
  if(!money&&!/baskent|capital (?:city|of)|hauptstadt|首都/u.test(t))return;
  if(/ne zaman|yilinda|tarih|year|history|seit wann|jahr|历史|何时|kuru|doviz|rate|wechselkurs|汇率/u.test(t))return;
  if(typeof Intl.DisplayNames!=="function")return;
  if(!names.has(locale)){
    const region=new Intl.DisplayNames(locale,{type:"region"});
    names.set(locale,places.map(([code,unit,english,zh])=>{
      const name=region.of(code)??code;
      const capital=locale==="zh"?zh:(city[locale]?.find(v=>v.startsWith(code+" "))?.slice(3)??english).replaceAll("_"," ");
      return {code,name,alias:fold(name),unit,capital};
    }));
  }
  const match=names.get(locale)!.filter(({code,alias})=>{
    if(code==="US" && /\b(?:abd|usa|us|amerika)\b/u.test(t))return true;
    if(code==="GB" && /\b(?:uk|ingiltere|britain|england|grossbritannien)\b/u.test(t))return true;
    const index=t.indexOf(alias);
    const suffix=t.slice(index+alias.length).match(/^[a-z]*/u)?.[0]??"";
    return index>=0 && (locale==="zh" || (!/[a-z]/u.test(t[index-1]??"") && /^(?:n?[iu]n|[dt][ae]|s)?$/u.test(suffix)));
  });
  if(match.length!==1)return;
  const {name,unit,capital}=match[0];
  if(money)return name+" · "+(both?capital+" · ":"")+(new Intl.DisplayNames(locale,{type:"currency"}).of(unit)??unit)+" ("+unit+")";
  return ({tr:name+" · Başkent "+capital,en:"The capital of "+name+" is "+capital+".",de:name+" · Hauptstadt "+capital,zh:name+"的首都是"+capital+"。"})[locale];
}

const symbols="H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og".split(" ");
const elements=[
  "H hidrojen hydrogen Wasserstoff 氢","He helyum helium Helium 氦","Li lityum lithium Lithium 锂","Be berilyum beryllium Beryllium 铍",
  "B bor boron Bor 硼","C karbon carbon Kohlenstoff 碳","N azot nitrogen Stickstoff 氮","O oksijen oxygen Sauerstoff 氧",
  "F flor fluorine Fluor 氟","Ne neon neon Neon 氖","Na sodyum sodium Natrium 钠","Mg magnezyum magnesium Magnesium 镁",
  "Al aluminyum aluminium Aluminium 铝","Si silisyum silicon Silicium 硅","P fosfor phosphorus Phosphor 磷","S kukurt sulfur Schwefel 硫",
  "Cl klor chlorine Chlor 氯","Ar argon argon Argon 氩","K potasyum potassium Kalium 钾","Ca kalsiyum calcium Calcium 钙",
  "Fe demir iron Eisen 铁","Cu bakir copper Kupfer 铜","Zn cinko zinc Zink 锌","Br brom bromine Brom 溴","Ag gumus silver Silber 银",
  "I iyot iodine Iod 碘","Pt platin platinum Platin 铂","Au altin gold Gold 金","Hg civa mercury Quecksilber 汞","Pb kursun lead Blei 铅",
  "U uranyum uranium Uran 铀","Ti titanyum titanium Titan 钛","Ni nikel nickel Nickel 镍","Mn mangan manganese Mangan 锰",
].map(row=>row.split(" "));
function chemistry(t:string,locale:Locale,raw:string){
  if(!/atom numara|proton say|simgesi|sembol|hangi element|atomic number|symbol|which element|ordnungszahl|welches element|原子序数|元素符号/u.test(t))return;
  const i={tr:1,en:2,de:3,zh:4}[locale];
  const asks=t.match(/\d+/gu)??[];
  if(asks.length>1||/karsilastir|compare|toplam|fark|difference|比较/u.test(t))return;
  const matches=elements.filter(row=>locale==="zh"?t.includes(row[i]):t.split(/[^a-z]+/u).some(w=>w.startsWith(fold(row[i]))&&/^(?:in|un|nin|nun|s|es)?$/u.test(w.slice(row[i].length))));
  if(matches.length>1)return;
  const symbol=matches[0]?.[0]??(asks.length?symbols[Number(asks[0])-1]:raw.match(/^[A-Z][a-z]?(?=\s|['’])/u)?.[0]);
  if(!symbol||!symbols.includes(symbol))return;
  const n=symbols.indexOf(symbol)+1;
  if(asks.length && n!==Number(asks[0]))return;
  const label=elements.find(r=>r[0]===symbol)?.[i];
  return (label?({gumus:"gümüş",altin:"altın",cinko:"çinko",kukurt:"kükürt",bakir:"bakır",kursun:"kurşun",aluminyum:"alüminyum",civa:"cıva"} as Record<string,string>)[label]??label:"")+" ("+symbol+") · "+["Atom numarası","Atomic number","Ordnungszahl","原子序数"][i-1]+" "+n;
}

export function facts(t:string,locale:Locale,raw:string){
  if(t.length>85||/cevir|translate|hikaye|story|sarki|listele|translate|ubersetze|翻译|故事/u.test(t))return;
  const answer=geography(t,locale)??chemistry(t,locale,raw);
  if(answer)return {answer:answer.trim()};
}

// Rebind the requested attribute or the subject independently across turns.
export function placeReply(goals:string[],locale:Locale){
  let place:string|undefined;
  let field="";
  let answer:string|undefined;
  let usedContext=false;
  for(const raw of goals){
    const t=fold(raw).trim().replace(/[?？.。]+$/u,"");
    const capital=/baskent|capital|hauptstadt|首都/u.test(t);
    const currency=/para birim|currency|wahrung|货币/u.test(t);
    const next=capital||currency;
    const change=/^(?:peki |ya |aslinda |what about |how about |und |那)|呢$/u.test(t);
    if(t.length>92 || (!next&&!change) || /kur[us]|cevir|ne zaman|onceki|eski|yilinda|nufus|tarih|year|former|previous|population|when|geschichte|fruher|历史|人口|货币兑换/u.test(t)){
      place=undefined;field="";answer=undefined;continue;
    }
    if(!names.has(locale))geography("capital of france",locale);
    const rows=names.get(locale)??[];
    const reverse=capital && /hangi ulke|nerenin|which country|welche[mrs]? land|哪个国家/u.test(t);
    const locations=rows.filter(r=>{
      const key=reverse?fold(r.capital):r.alias;
      if(locale==="zh")return t.includes(key);
      const i=t.indexOf(key);
      return i>=0 && !/[a-z]/u.test(t[i-1]??"") && /^(?:n?[iu]n|[dt][ae]|[iy]i?|yi|s)?(?![a-z])/u.test(t.slice(i+key.length));
    });
    if(reverse && locations.length===1){
      const found=locations[0];
      place=found.alias;field="baskent";answer=found.capital+" · "+found.name;usedContext=false;continue;
    }
    const standalone=next && locations.length===1;
    if(locations.length>1 || (!locations.length && !(place && /^(?:peki |ya |its |welche )?(?:baskenti|para birimi|currency|wahrung|capital|hauptstadt|货币|首都)(?: ne| nedir| neresi|呢)?$/u.test(t)))){
      place=undefined;field="";answer=undefined;continue;
    }
    place=locations[0]?.alias??place;
    if(next)field=(capital?"baskent ":"")+(currency?"currency":"");
    answer=place&&field?geography(place+" "+field,locale):undefined;
    usedContext=!standalone;
  }
  return answer?{answer,usedContext}:undefined;
}

import { containsCredentials } from "./agent-search-intent";

const key="bytequant:tool-transfer:v2";
const lifetime=10*60_000;
export const transferLimit=200_000;
const validSlug=(s:unknown):s is string=>typeof s==="string"&&s.length<=100&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(s);

export function protectedResult(slug:string,value:string) {
  const text = value.normalize("NFKC").replace(/\p{Cf}/gu,"");
  return ["guclu-parola-uretici","hatirlanabilir-parola-uretici","jwt-decoder","jwt-claim-politikasi-denetleyici","api-anahtari-format-on-kontrolu"].includes(slug)
    || containsCredentials(text)
    || /(?:^|[\s?&,{;"'])(?:access[_-]?token|refresh[_-]?token|id[_-]?token|auth[_-]?token|api[_-]?key|session(?:[_-]?id)?|client[_-]?secret|secret|token|authorization|set-cookie|cookie|passwd|parola|şifre)["']?\s*[:=]\s*["']?[^"'\s,;}]/iu.test(text)
    || /\beyJ[A-Za-z0-9_-]{5,}\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/u.test(text)
    || /-----BEGIN [A-Z ]*PRIVATE KEY-----/iu.test(text);
}

export const protectedMessage = {
  tr:"Bu sonuç özel bilgi içerebilir. Başka bir adıma kaydedilmedi.",
  en:"This result may contain private data. It was not saved to another step.",
  de:"Das Ergebnis könnte private Daten enthalten. Es wurde nicht an einen anderen Schritt übergeben.",
  zh:"结果可能含隐私数据，未保存到其他步骤。"
};

export function shareable(slug:string,value:string){
  return validSlug(slug)&&
    value.length<=transferLimit&&!!value.trim()&&!value.includes("\0")&&!protectedResult(slug,value);
}

export function transferText(from:string,to:string,value:string,path:string){
  const route=path.replace(/\/$/u,"");
  const matches=to==="agent" || to==="studio"
    ? /^\/(?:ajan|(?:en|de|zh)\/agent)$/u.test(route)
    : /^\/(?:araclar|(?:en|de|zh)\/tools)\/[a-z0-9-]+$/u.test(route) && route.endsWith("/"+to);
  if(!validSlug(to)||!matches||!shareable(from,value))return false;
  try {
    const id=crypto.randomUUID();
    sessionStorage.setItem(key,JSON.stringify({from,to,value,id,created:Date.now()}));
    window.location.assign(route+"/#carry-"+id);
    return true;
  } catch {
    try { sessionStorage.removeItem(key); } catch { /* Storage unavailable. */ }
    return false;
  }
}

export function readTransfer(raw:string|null,id:string,to:string,now:number){
  if(!raw||raw.length>transferLimit*6+512||!id)return;
  try {
    const data:unknown=JSON.parse(raw);
    if(!data||typeof data!=="object")return;
    const r=data as Record<string,unknown>;
    if(r.id!==id||r.to!==to||!validSlug(r.from)||!validSlug(r.to)||
      typeof r.created!=="number"||r.created>now||now-r.created>lifetime||
      typeof r.value!=="string"||!shareable(r.from,r.value))return;
    return {from:r.from,value:r.value};
  }catch{return;}
}

// The fragment identifies a single navigation only. No content goes into a URL.
export function takeTransfer(...destinations:string[]){
  try {
    const raw=sessionStorage.getItem(key);
    const id=location.hash.match(/^#carry-([a-f0-9-]{36})$/u)?.[1];
    if(!raw)return;
    sessionStorage.removeItem(key);
    if(!id)return;
    history.replaceState(history.state,"",location.pathname+location.search);
    for(const to of destinations){
      const payload=readTransfer(raw,id,to,Date.now());
      if(payload)return {...payload,to};
    }
  }catch{/* Storage may be disabled. */}
}

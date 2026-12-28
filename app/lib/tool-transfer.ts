import { containsCredentials } from "./agent-search-intent";

const key="bytequant:tool-transfer:v2";
const lifetime=10*60_000;
export const transferLimit=200_000;
const validSlug=(s:unknown):s is string=>typeof s==="string"&&s.length<=100&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(s);

export function shareable(slug:string,value:string){
  return validSlug(slug)&&!['guclu-parola-uretici','jwt-decoder'].includes(slug)&&
    value.length<=transferLimit&&!!value.trim()&&!value.includes("\0")&&!containsCredentials(value);
}

export function transferText(from:string,to:string,value:string,path:string){
  if(!validSlug(to)||!shareable(from,value)||!/^\/(?!\/)[a-z0-9/-]*$/u.test(path))return false;
  try {
    const id=crypto.randomUUID();
    sessionStorage.setItem(key,JSON.stringify({from,to,value,id,created:Date.now()}));
    window.location.assign(path.replace(/\/?$/,"/")+"#carry-"+id);
    return true;
  }catch{return false;}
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

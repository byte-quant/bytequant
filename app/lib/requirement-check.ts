import type { Locale } from "./site";
import { fold } from "./search-text";

const units = [
  /^(?:words?\b|wort(?:er)?\b|kelime|sozcuk|个?词)/u,
  /^(?:characters?\b|zeichen|karakter|个?字)/u,
  /^(?:paragraphs?\b|absatz|absatze|paragraf|段)/u,
  /^(?:examples?\b|beispiele?|ornek|个?例)/u,
  /^(?:sentences?\b|satze?|cumle|句)/u,
];

export function checkRequirements(input:string, locale:Locale) {
  const l = (tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const rows = input.split(/\r?\n/).map((text,i)=>({text:fold(text.trim()),line:i+1})).filter(r=>r.text);
  const bounds = new Map<number,{low?:number;high?:number}>();
  const formats = new Map<string,{require?:number;ban?:number}>();
  for(const {text,line} of rows) {
    for (const m of text.matchAll(/(en fazla|at most|max(?:imum)?|hochstens|最多|至多|≤|en az|at least|min(?:imum)?|mindestens|至少|≥)\s*[:=]?\s*(\d+)(?![\d.,]\d)\s*([^,;.，。]*?)(?=$|[,.，。;]|en fazla|en az|at most|at least|mindestens|hochstens|至少|最多|至多|≥|≤)/gu)) {
      const unit = units.findIndex(rx=>rx.test(m[3]));
      if(unit<0 && m[3].trim()) continue;
      const value = Number(m[2]);
      if(!Number.isSafeInteger(value)) continue;
      const range = bounds.get(unit) ?? {};
      if (/^(en az|at least|min|mindestens|至少|≥)/u.test(m[1])) range.low = Math.max(range.low??0,value);
      else range.high = Math.min(range.high??Infinity,value);
      bounds.set(unit,range);
    }
    for(const clause of text.split(/[.;。；\n]/u)) {
      const hits = [...clause.matchAll(/(?:^|[^a-z0-9])(json|xml|csv|markdown|html|yaml)(?![a-z0-9])/gu)];
      if (hits.length!==1) continue;
      const format=hits[0][1];
      const state=formats.get(format)??{};
      if (/asla|kullanma|yasak|never|must not|do not|don't|kein|nicht|禁止|不要|不得/u.test(clause)) state.ban=line;
      else if (/zorunlu|olmali|yalnizca|sadece|must|required|only|\buse\b|muss|nur |verwende|必须|只能|仅/u.test(clause)) state.require=line;
      formats.set(format,state);
    }
  }
  const issues:string[]=[];
  for (const {low,high} of bounds.values()) if(low!==undefined && high!==undefined && low>high)
    issues.push(l("Alt sınır üst sınırı aşıyor","Minimum exceeds maximum","Untergrenze übersteigt die Obergrenze","下限超过上限")+" · "+low+" > "+high);
  for (const [key,{require,ban}] of formats) if(require && ban)
    issues.push(key.toUpperCase()+" · "+l("istenen satır","required on line","gefordert in Zeile","要求行")+" "+require+" · "+l("yasaklanan satır","prohibited on line","verboten in Zeile","禁止行")+" "+ban);
  return {
    output: issues.join("\n") || l("Açık bir sınır veya biçim çelişkisi bulunmadı.","No clear limit or format conflict found.","Kein eindeutiger Grenz- oder Formatkonflikt gefunden.","未发现明确的数量或格式冲突。"),
    metrics:[[l("Kural","Rules","Regeln","规则"),rows.length],[l("Çakışma","Conflicts","Konflikte","冲突"),issues.length]] as [string,number][],
    warning:l("Sayısal sınırlar ve açık biçim talepleri karşılaştırılır. İstisnaları ve farklı kapsamdaki kuralları ayrıca okuyun.","Checks numeric bounds and explicit formats. Review exceptions and differences in scope separately.","Prüft Zahlengrenzen und explizite Formate. Ausnahmen und Geltungsbereiche separat prüfen.","检查数量限制和明确的格式要求。请另行检查例外和适用范围。"),
  };
}

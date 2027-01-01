import type {Locale} from "./site";

// Compare total cost, not just unit price. An explicit new quantity may
// reuse the same two plans, but only across an uninterrupted comparison.
const count=/^(?:(?:peki|ya|what about|and|und|bei|那|如果是)\s*)?(\d{1,6})\s*(?:adet|birim|units?|stuck|einheiten|件|个)(?:te|ta| olursa| icin|呢|时)?$/u;
function parsePlans(t:string){
  if(!/^(?:plan |paket |tarife |option |方案)?a(?:\s|:|方案)/u.test(t) ||
    !/(?:sabit|fixed|base|grundpreis|fix|固定)/u.test(t) || !/birim|adet|unit|stuck|einheit|每件|单价/u.test(t) ||
    /eksi|indirim|iskonto|discount|rabatt|折扣|[%−-]|[.,]\d/u.test(t))return;
  const [a,b,extra]=t.split(/(?:\b(?:plan|paket|tarife|option) |方案)?\bb(?=[:\s]|方案)/u);
  if(!b||extra)return;
  const amounts=(s:string)=>s.match(/\d+/gu)?.map(Number)??[];
  const x=amounts(a),y=amounts(b);
  if(x.length!==2 || y.length<2 || y.length>3 || [...x,...y].some(v=>v>999999))return;
  if(new Set(t.match(/\b(?:tl|try|eur|usd|gbp|euro|dollar)\b|[$€₺元]/gu)).size>1)return;
  const base=/sabit|fixed|base|grundpreis|fix|固定/u, rate=/birim|adet|unit|stuck|einheit|每件|单价/u;
  for(const part of [a,b])if(!base.test(part)||part.search(rate)<part.search(base))return;
  const n=t.match(/(\d+)\s*(?:adet|birim|units?|stuck|einheiten|件|个)(?:\b|$|呢|时)/gu)?.at(-1);
  if(y.length===3 && (!n || Number.parseInt(n,10)!==y[2]))return;
  return {a:x[0],b:y[0],ra:x[1],rb:y[1],n:y[2]};
}
const equal=/^(?:ne zaman esit|kac (?:adette|birimde) esit|basa bas noktasi|when (?:are they equal|do they break even)|break even|wann gleich|何时相等|多少件相同)$/u;
export function comparePlans(text:string,prior:string[],locale:Locale){
  const follow=count.exec(text);
  const linked=!!follow||equal.test(text);
  const source=linked?prior.findLast(t=>!count.test(t)&&!equal.test(t)):text;
  const plan=source&&parsePlans(source);
  if(!plan)return;
  const {a,b,ra,rb}=plan;
  const say=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const n=follow?Number(follow[1]):plan.n;
  const tie=say("İki planın maliyeti aynı.","Both cost the same.","Beide kosten gleich viel.","两个方案费用相同。");
  const formula="A = "+a+" + "+ra+" × n\nB = "+b+" + "+rb+" × n";
  if(n===undefined||equal.test(text)){
    const value=(b-a)/(ra-rb);
    const line=a===b&&ra===rb?tie:!Number.isFinite(value)||value<0||!Number.isInteger(value)?
      say("Negatif olmayan tam adetlerde eşitlik yok.","No tie at a nonnegative whole quantity.","Kein Gleichstand bei nichtnegativen Stückzahlen.","非负整数数量下没有相等点。"):
      "n = ("+b+" − "+a+") ÷ ("+ra+" − "+rb+") = "+value;
    return {answer:formula+"\n\n"+line,usedContext:linked};
  }
  const x=a+ra*n,y=b+rb*n;
  const decision=x===y?tie:(x<y?"A":"B")+say(" daha ucuz. Fark "," costs less. Difference "," ist günstiger. Differenz "," 更便宜，差额 ")+Math.abs(x-y);
  return {answer:formula.replaceAll("× n","× "+n).replace("\n"," = "+x+"\n")+" = "+y+"\n\n"+decision,usedContext:linked};
}

export function loanCost(principal:number,rate:number,months:number,fees:number) {
  if(![principal,rate,months,fees].every(Number.isFinite) || principal<=0 || rate<0 ||
    !Number.isInteger(months) || months<1 || months>600 || fees<0) return null;
  const monthlyRate=rate/100;
  // Accurate for very small monthly rates, without raising an unbounded power.
  const payment=monthlyRate===0 ? principal/months :
    principal*monthlyRate/-Math.expm1(-months*Math.log1p(monthlyRate));
  const interest=Math.max(0,monthlyRate===0 ? 0 : payment*months-principal);
  const total=principal+interest+fees;
  if(!Number.isFinite(total) || total*100>Number.MAX_SAFE_INTEGER)return null;
  return {payment,interest,total,monthlyRate};
}

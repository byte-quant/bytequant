export const measures = {
  g: ["kg", .001], kg: ["kg", 1], ml: ["L", .001], L: ["L", 1], item: ["item", 1],
} as const;

function pack(price: number, quantity: number, unit: string) {
  if (!Object.hasOwn(measures, unit) || !Number.isFinite(price) || price < 0 || !Number.isFinite(quantity) || quantity <= 0) return;
  const [base, multiplier] = measures[unit as keyof typeof measures];
  const size = quantity * multiplier;
  const cost = price / size;
  if (!Number.isFinite(cost) || (price > 0 && cost === 0)) return;
  return { base, cost, size, price };
}

export function comparePacks(priceA:number, sizeA:number, unitA:string, priceB:number, sizeB:number, unitB:string) {
  const a = pack(priceA, sizeA, unitA);
  const b = pack(priceB, sizeB, unitB);
  if (!a || !b || a.base !== b.base || !Number.isFinite(a.cost * b.size)) return;
  const equal = Math.abs(a.cost - b.cost) <= Number.EPSILON * 4 * Math.max(a.cost, b.cost);
  return { a, b, winner: equal ? "tie" : a.cost < b.cost ? "A" : "B", matchPrice: a.cost * b.size };
}

// A short target month ends at its last day. Always anchor on the original
// day, so a February anniversary cannot move a March anniversary forward.
export function calendarAge(birth: Date, at: Date) {
  let elapsed = (at.getFullYear() - birth.getFullYear()) * 12 + at.getMonth() - birth.getMonth();
  function anniversary(n: number) {
    const date = new Date(birth);
    date.setDate(1);
    date.setMonth(date.getMonth()+n+1, 0);
    date.setDate(Math.min(date.getDate(), birth.getDate()));
    return date;
  }
  if (anniversary(elapsed) > at) elapsed--;
  const days = Math.round((at.getTime() - anniversary(elapsed).getTime()) / 86400000);
  return { years: Math.floor(elapsed / 12), months: elapsed % 12, days };
}

export function scaleIngredient(line:string, ratio:number, locale:string) {
  const match = line.trim().match(/^(?:(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)|(\d+(?:[.,]\d+)?))(\s*[^\d\s.,/–—+−-].*|)$/u);
  if (!match) return;
  const [, whole, numerator, denominator, decimal, rest] = match;
  const amount = decimal ? Number(decimal.replace(",", ".")) : Number(whole ?? 0) + Number(numerator) / Number(denominator);
  if (!Number.isFinite(amount * ratio)) return;
  return new Intl.NumberFormat(locale, { maximumSignificantDigits: 6, useGrouping:false }).format(amount * ratio) + rest;
}

export function normalizeHex(value: string) {
  const raw = value.trim().replace(/^#/u, "");
  if (!/^(?:[\da-f]{3}|[\da-f]{6})$/iu.test(raw)) return null;
  return "#" + (raw.length === 3 ? raw.split("").map(c=>c+c).join("") : raw).toLowerCase();
}

function luminance(hex: string) {
  const [r,g,b] = [1,3,5].map(index=>{
    const component = parseInt(hex.slice(index,index+2),16)/255;
    return component <= .04045 ? component / 12.92 : ((component + .055) / 1.055) ** 2.4;
  });
  return .2126*r + .7152*g + .0722*b;
}

export function contrastPair(input:string, secondary:string) {
  const foreground=normalizeHex(input), background=normalizeHex(secondary);
  if (!foreground||!background) return null;
  const a=luminance(foreground),b=luminance(background);
  const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
  return {foreground,background,ratio};
}

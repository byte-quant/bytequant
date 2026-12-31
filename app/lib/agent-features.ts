import { fold } from "./search-text";

type Vector = Map<string, number>;
export function features(input: string) {
  const words = fold(input).match(/[\p{L}\p{N}]+/gu) ?? [];
  const values: Vector = new Map();
  for (const word of words) {
    if (["neden","niye","nasil","daha","ne","the","why","does","how","warum","wie"].includes(word)) continue;
    const ideographs = /\p{Script=Han}/u.test(word);
    const padded = "^" + word + "$";
    for (const n of ideographs ? [1, 2, 3] : [3, 4]) {
      for (let i = 0; i <= padded.length - n; i++) {
        values.set(padded.slice(i, i+n), n === 1 ? 1.4 : 1);
      }
    }
  }
  const norm = Math.sqrt([...values.values()].reduce((sum, x) => sum + x*x, 0)) || 1;
  values.forEach((value,key) => values.set(key,value/norm));
  return values;
}

import type { Locale } from "./site";

export const pairs = [["old", "new"], ["part", "whole"], ["base", "rate"]] as const;
export type Amount = typeof pairs[number][number];
type Values = Partial<Record<Amount, string>>;

// Keep existing text workflows and the agent's { old, next } handoff usable.
export function readAmounts(input: string): Values | null {
  const values: Values = {};
  const keys: readonly string[] = pairs.flat();
  let entries: [string, unknown][];
  if (input.trimStart().startsWith("{")) {
    try { entries = Object.entries(JSON.parse(input)); } catch { return null; }
  } else {
    entries = [];
    for (const line of input.split(/\r?\n/)) {
      if (!line.trim()) continue;
      const pos = line.indexOf("=");
      if (pos <= 0) return null;
      entries.push([line.slice(0, pos).trim(), line.slice(pos + 1)]);
    }
  }
  for (const [raw, value] of entries) {
    const key = raw === "next" ? "new" : raw;
    if (!keys.includes(key) || key in values || !["string", "number"].includes(typeof value)) return null;
    values[key as Amount] = String(value).trim();
  }
  return values;
}

export function percentageReport(input: string, rates: boolean, locale: Locale) {
  const l = (tr: string, en: string, de: string, zh: string) => ({ tr, en, de, zh })[locale];
  const values = readAmounts(input);
  if (!values) return { error: l("Alan adlarını ve tekrar eden satırları kontrol edin.", "Check field names and duplicate lines.", "Feldnamen und doppelte Zeilen prüfen.", "请检查字段名称和重复行。") };
  const lines: string[] = [];
  const fmt = new Intl.NumberFormat(locale, { maximumSignificantDigits: 12, useGrouping: false });
  const invalid = l("Her hesap için iki sayıyı da girin. Binlik ayırıcı kullanmayın.", "Enter both numbers for each calculation without thousands separators.", "Je Rechnung beide Zahlen ohne Tausendertrennzeichen eingeben.", "请为每项计算输入两个数字，不使用千位分隔符。");
  const zero = l("tanımsız (sıfıra bölme)", "undefined (division by zero)", "undefiniert (Division durch null)", "无定义（除以零）");
  for (const [first, second] of pairs) {
    if (!values[first] && !values[second]) continue;
    const raw = [values[first] ?? "", values[second] ?? ""];
    if (!raw.every(s => /^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(s))) return { error: invalid };
    const [a, b] = raw.map(s => Number(s.replace(",", ".")));
    if (raw.some((s, i) => /[1-9]/.test(s) && [a, b][i] === 0) || ![a, b].every(n => Number.isFinite(n) && Math.abs(n) <= Number.MAX_SAFE_INTEGER && (n === 0 || Math.abs(n) >= 1e-12)))
      return { error: l("Daha küçük birimlerle veya ölçekli değerlerle deneyin.", "Rescale the values before calculating.", "Bitte Werte vor der Berechnung skalieren.", "请先调整数值的量级。") };
    if (first === "old") {
      lines.push(l("Fark", "Change", "Differenz", "差值") + " = " + fmt.format(b - a));
      const label = a < 0
        ? l("Değişim (ilk değerin mutlak değerine göre)", "Change relative to absolute baseline", "Änderung relativ zum Betrag des Startwerts", "相对于原值绝对值的变化")
        : l("Göreli değişim", "Percent change", "Relative Änderung", "相对变化");
      lines.push(label + " = " + (a === 0 ? zero : fmt.format((b - a) / Math.abs(a) * 100) + "%"));
      if (rates) lines.push(l("Yüzde puan farkı", "Percentage-point difference", "Differenz in Prozentpunkten", "百分点差值") + " = " + fmt.format(b - a));
    } else if (first === "part") {
      lines.push(l("Pay", "Share", "Anteil", "占比") + " = " + (b === 0 ? zero : fmt.format(a / b * 100) + "%"));
    } else {
      lines.push(l("Oran eklendiğinde", "After adding rate", "Mit Zuschlag", "增加后") + " = " + fmt.format(a * (1 + b / 100)));
      lines.push(l("Oran çıkarıldığında", "After subtracting rate", "Mit Abschlag", "减少后") + " = " + fmt.format(a * (1 - b / 100)));
    }
  }
  return lines.length ? { lines } : { error: invalid };
}

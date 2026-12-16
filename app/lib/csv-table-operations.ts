import { parseCsv } from "./csv-conversion";
import type { Locale } from "./site";

const failure = (locale: Locale, messages: Record<Locale, string>) => new Error(messages[locale]);

export function formatCsvRows(rows: readonly (readonly string[])[], delimiter = ",") {
  return rows.map((row) => row.map((cell) => (
    cell.includes(delimiter) || /["\r\n]/u.test(cell) ? `"${cell.replace(/"/gu, '""')}"` : cell
  )).join(delimiter)).join("\n");
}

function parseTable(source: string, locale: Locale, separators: readonly string[]) {
  // Only the first logical record contains column separators, not the contents
  // of quoted header fields. Preserve blank rows that actually contain cells.
  source = source.replace(/^\uFEFF/u, "").replace(/^(?:\r\n|\n|\r)+/u, "");
  const counts = separators.map(() => 0);
  let quoted = false;
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (char === '"') {
      if (quoted && source[i + 1] === '"') i++;
      else quoted = !quoted;
    } else if (!quoted) {
      if (char === "\r" || char === "\n") break;
      const index = separators.indexOf(char);
      if (index >= 0) counts[index]++;
    }
  }
  const delimiter = separators[counts.indexOf(Math.max(...counts))];
  const [header, ...body] = parseCsv(source, locale, delimiter).filter((row) => row.length > 1 || row[0] !== "");
  if (!header || header.some((cell) => !cell.trim()) || new Set(header).size !== header.length) {
    throw failure(locale, {
      tr: "İlk satırda boş veya yinelenen sütun başlığı olmamalıdır.",
      en: "The header row must contain non-empty, unique column names.",
      de: "Die Kopfzeile muss eindeutige, nicht leere Spaltennamen enthalten.",
      zh: "表头列名不能为空，也不能重复。",
    });
  }
  const wrong = body.findIndex((row) => row.length !== header.length);
  if (wrong >= 0) {
    const fields = body[wrong].length;
    throw failure(locale, {
      tr: `${wrong + 1}. veri kaydında ${fields} alan var; başlıkta ${header.length} alan var.`,
      en: `Data record ${wrong + 1} has ${fields} fields; the header has ${header.length}.`,
      de: `Datensatz ${wrong + 1} hat ${fields} Felder; die Kopfzeile hat ${header.length}.`,
      zh: `第 ${wrong + 1} 条数据有 ${fields} 个字段，表头有 ${header.length} 个。`,
    });
  }
  return { header, body, delimiter };
}

export function renameCsvColumns(source: string, mapping: Map<string, string>, locale: Locale) {
  const { header, body, delimiter } = parseTable(source, locale, [",", ";", "\t", "|"]);
  const renamed = header.map((name) => mapping.get(name) ?? name);
  if (renamed.some((name) => !name.trim()) || new Set(renamed).size !== renamed.length) {
    throw failure(locale, {
      tr: "Sütun eşlemesi boş veya yinelenen başlık oluşturuyor.",
      en: "Column mapping creates duplicate headers or an empty header.",
      de: "Die Spaltenzuordnung erzeugt doppelte oder leere Überschriften.",
      zh: "列映射会生成重复或空白的表头。",
    });
  }
  return { output: formatCsvRows([renamed, ...body], delimiter), columns: header.length,
    renamed: header.filter((name, i) => name !== renamed[i]).length, rows: body.length };
}

export function deduplicateCsvRows(source: string, keys: string[], option: string, locale: Locale) {
  const { header, body, delimiter } = parseTable(source, locale, [",", ";", "\t"]);
  if (!body.length) throw failure(locale, {
    tr: "CSV en az bir veri kaydı içermelidir.", en: "CSV needs at least one data record.",
    de: "Die CSV-Datei muss mindestens einen Datensatz enthalten.", zh: "CSV 必须至少包含一条数据。",
  });
  const indexes = (keys.length ? keys : header).map((key) => {
    const i = header.indexOf(key);
    if (i < 0) throw failure(locale, {
      tr: `Anahtar sütun bulunamadı: ${key}`, en: `Unknown key column: ${key}`,
      de: `Unbekannte Schlüsselspalte: ${key}`, zh: `找不到键列：${key}`,
    });
    return i;
  });
  const fold = option.endsWith("fold");
  const selected = new Map<string, string[]>();
  const duplicates = new Set<string>();
  for (const row of body) {
    const key = JSON.stringify(indexes.map((i) => fold ? row[i].trim().toLocaleLowerCase(locale) : row[i]));
    if (selected.has(key)) duplicates.add(key);
    if (!selected.has(key) || option.startsWith("last")) selected.set(key, row);
  }
  return { output: formatCsvRows([header, ...selected.values()], delimiter),
    rows: body.length, unique: selected.size, duplicates: duplicates.size };
}

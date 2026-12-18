"use client";

import { useMemo, useState, type ReactNode } from "react";
import type { Locale } from "../lib/site";
import { ToolNotice, type ToolNoticeData } from "./ToolNotice";

export const newWorkbenchSlugs = new Set([
  "arac-zinciri-pipeline",
  "json-diff-karsilastirma",
  "curl-kod-donusturucu",
  "meta-etiket-favicon-uretici",
]);

function Frame({ locale, children, onDemo, onClear }: { locale: Locale; children: ReactNode; onDemo: () => void; onClear: () => void }) {
  const copy = {
    tr: { aria: "Araç çalışma alanı", local: "Girdi yalnızca etkin tarayıcı sekmesinde işlenir.", demo: "Örnek veri yükle", clear: "Temizle" },
    en: { aria: "Tool workbench", local: "Input is processed only in the active browser tab.", demo: "Load example", clear: "Clear" },
    de: { aria: "Werkzeug-Arbeitsbereich", local: "Die Eingabe wird nur im aktiven Browser-Tab verarbeitet.", demo: "Beispiel laden", clear: "Leeren" },
    zh: { aria: "工具工作区", local: "输入仅在当前浏览器标签页中处理。", demo: "加载示例", clear: "清除" },
  }[locale];
  return <section className="workbench specialized-workbench" aria-label={copy.aria}>
    <div className="workbench-bar"><span className="local-status"><i />{copy.local}</span><div className="workbench-bar-actions"><button type="button" className="demo-button" onClick={onDemo}>{copy.demo}</button><button type="button" className="ghost-button" onClick={onClear}>{copy.clear}</button></div></div>
    {children}
  </section>;
}

function saveText(value: string, filename: string, type = "text/plain;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([value], { type }));
  const link = document.createElement("a"); link.href = url; link.download = filename; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

async function copyText(value: string, locale: Locale, setNotice: (notice: ToolNoticeData) => void) {
  try { await navigator.clipboard.writeText(value); setNotice({ kind: "success", text: ({ tr: "Çıktı panoya kopyalandı.", en: "Output copied to the clipboard.", de: "Ausgabe in die Zwischenablage kopiert.", zh: "输出已复制到剪贴板。" })[locale] }); }
  catch { setNotice({ kind: "error", text: ({ tr: "Tarayıcı pano izni vermedi.", en: "The browser denied clipboard access.", de: "Der Browser hat den Zugriff auf die Zwischenablage verweigert.", zh: "浏览器拒绝访问剪贴板。" })[locale] }); }
}

function parseCsv(source: string) {
  if (source.length > 5_000_000) throw new Error("size");
  const sample = source.split(/\r?\n/, 4).join("\n");
  const candidates = [",", ";", "\t"];
  const delimiter = candidates.map((value) => ({ value, count: sample.split(value).length - 1 })).sort((a, b) => b.count - a.count)[0].value;
  const rows: string[][] = []; let row: string[] = []; let field = ""; let quoted = false;
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (quoted) {
      if (char === '"' && source[index + 1] === '"') { field += '"'; index += 1; }
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === delimiter) { row.push(field); field = ""; }
    else if (char === "\n") { row.push(field.replace(/\r$/, "")); rows.push(row); row = []; field = ""; if (rows.length > 10_001) throw new Error("rows"); }
    else field += char;
  }
  if (quoted) throw new Error("quote");
  row.push(field.replace(/\r$/, "")); if (row.some(Boolean) || rows.length === 0) rows.push(row);
  const headers = rows[0].map((item, index) => item.trim() || `column_${index + 1}`);
  if (headers.length > 100) throw new Error("columns");
  if (new Set(headers).size !== headers.length) throw new Error("headers");
  const records = rows.slice(1).filter((values) => values.some(Boolean)).map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""])));
  return { delimiter, headers, records };
}

type MaskKind = "email" | "phone" | "iban" | "tckn" | "card";
type MaskOptions = Record<MaskKind, boolean>;
const maskLabels: Record<MaskKind, string> = { email: "EMAIL", phone: "PHONE", iban: "IBAN", tckn: "TCKN_CANDIDATE", card: "CARD_CANDIDATE" };

function validLuhn(value: string) {
  const digits = value.replace(/\D/g, ""); if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0; let alternate = false;
  for (let index = digits.length - 1; index >= 0; index -= 1) { let digit = Number(digits[index]); if (alternate) { digit *= 2; if (digit > 9) digit -= 9; } sum += digit; alternate = !alternate; }
  return sum % 10 === 0;
}

function validTckn(value: string) {
  if (!/^[1-9]\d{10}$/.test(value)) return false;
  const d = [...value].map(Number); const tenth = ((d[0] + d[2] + d[4] + d[6] + d[8]) * 7 - (d[1] + d[3] + d[5] + d[7])) % 10;
  return (tenth + 10) % 10 === d[9] && d.slice(0, 10).reduce((sum, digit) => sum + digit, 0) % 10 === d[10];
}

function maskValue(value: string, options: MaskOptions, counts: Record<MaskKind, number>) {
  let result = value;
  const replace = (kind: MaskKind, pattern: RegExp, validate?: (candidate: string) => boolean) => { if (!options[kind]) return; result = result.replace(pattern, (candidate) => { if (validate && !validate(candidate)) return candidate; counts[kind] += 1; return `[${maskLabels[kind]}]`; }); };
  replace("email", /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi);
  replace("iban", /\bTR\d{2}(?:\s?\d{4}){5}\s?\d{2}\b/gi);
  replace("tckn", /\b[1-9]\d{10}\b/g, validTckn);
  replace("card", /\b(?:\d[ -]*?){13,19}\b/g, validLuhn);
  replace("phone", /(?<!\d)(?:\+?90[\s.-]?)?(?:\(?0?5\d{2}\)?[\s.-]?)\d{3}[\s.-]?\d{2}[\s.-]?\d{2}(?!\d)/g);
  return result;
}

function csvEscape(value: string) { return /["\r\n,;\t]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value; }

function PipelineWorkbench({ locale }: { locale: Locale }) {
  const demo = ({ tr: "ad,eposta,telefon,tckn,kart,not\nAyşe,ayse@example.com,+90 532 555 12 34,10000000146,4111 1111 1111 1111,Demo müşteri\nCan,can@example.org,0533 222 11 00,11111111110,5555 5555 5555 4444,Test kaydı", en: "name,email,phone,turkish_id,card,note\nAda,ada@example.com,+90 532 555 12 34,10000000146,4111 1111 1111 1111,Demo customer\nCan,can@example.org,0533 222 11 00,11111111110,5555 5555 5555 4444,Test record", de: "Name,E-Mail,Telefon,ID,Karte,Notiz\nAda,ada@example.com,+90 532 555 12 34,10000000146,4111 1111 1111 1111,Beispielkunde\nCan,can@example.org,0533 222 11 00,11111111110,5555 5555 5555 4444,Testeintrag", zh: "姓名,邮箱,电话,身份证号,卡号,备注\nAda,ada@example.com,+90 532 555 12 34,10000000146,4111 1111 1111 1111,示例客户\nCan,can@example.org,0533 222 11 00,11111111110,5555 5555 5555 4444,测试记录" })[locale];
  const [source, setSource] = useState(""); const [options, setOptions] = useState<MaskOptions>({ email: true, phone: true, iban: true, tckn: true, card: true }); const [format, setFormat] = useState<"json" | "csv">("json"); const [notice, setNotice] = useState<ToolNoticeData | null>(null);
  const processed = useMemo(() => { if (!source.trim()) return null; try { const parsed = parseCsv(source); const counts: Record<MaskKind, number> = { email: 0, phone: 0, iban: 0, tckn: 0, card: 0 }; let changed = 0; const records = parsed.records.map((record) => Object.fromEntries(Object.entries(record).map(([key, value]) => { const masked = maskValue(value, options, counts); if (masked !== value) changed += 1; return [key, masked]; }))); const csv = [parsed.headers.join(parsed.delimiter), ...records.map((record) => parsed.headers.map((header) => csvEscape(record[header])).join(parsed.delimiter))].join("\n"); return { ...parsed, records, counts, changed, output: format === "json" ? JSON.stringify(records, null, 2) : csv }; } catch (error) { return { error: error instanceof Error ? error.message : "parse" }; } }, [source, options, format]);
  const error = processed && "error" in processed ? ({ size: ({ tr: "CSV en fazla 5 MB olabilir.", en: "CSV can be at most 5 MB.", de: "CSV darf höchstens 5 MB groß sein.", zh: "CSV 文件最大为 5 MB。" })[locale], rows: ({ tr: "En fazla 10.000 veri satırı işlenebilir.", en: "At most 10,000 data rows can be processed.", de: "Höchstens 10.000 Datenzeilen möglich.", zh: "最多可处理 10,000 行数据。" })[locale], columns: ({ tr: "En fazla 100 sütun işlenebilir.", en: "At most 100 columns can be processed.", de: "Höchstens 100 Spalten möglich.", zh: "最多可处理 100 列。" })[locale], quote: ({ tr: "Kapanmamış bir CSV tırnağı bulundu.", en: "An unclosed CSV quote was found.", de: "In der CSV fehlt ein schließendes Anführungszeichen.", zh: "CSV 中有未闭合的引号。" })[locale], headers: ({ tr: "Sütun başlıkları benzersiz olmalıdır.", en: "Column headers must be unique.", de: "Spaltennamen müssen eindeutig sein.", zh: "列名不能重复。" })[locale] }[String(processed.error)] ?? (({ tr: "CSV ayrıştırılamadı.", en: "CSV could not be parsed.", de: "CSV konnte nicht gelesen werden.", zh: "无法解析 CSV。" })[locale])) : "";
  const kinds = Object.keys(options) as MaskKind[];
  const auditReport = processed && !("error" in processed) ? JSON.stringify({
    tool: "ByteQuant browser-only masking pipeline",
    sourceRows: processed.records.length,
    columns: processed.headers,
    enabledRules: kinds.filter((kind) => options[kind]),
    detectedCandidates: processed.counts,
    changedCells: processed.changed,
    outputFormat: format,
    limitation: ({ tr: "Algoritmik aday tespiti gerçek kimlik doğrulama veya hukuki uygunluk kanıtı değildir.", en: "Algorithmic candidate detection is not identity verification or proof of legal compliance.", de: "Die automatische Erkennung bestätigt weder eine Identität noch die Einhaltung gesetzlicher Vorgaben.", zh: "自动检测候选项无法确认身份或证明符合法律要求。" })[locale],
  }, null, 2) : "";
  return <Frame locale={locale} onDemo={() => { setSource(demo); setNotice({ kind: "info", text: ({ tr: "Yalnızca yapay demo verisi yüklendi.", en: "Synthetic demo data loaded.", de: "Künstliche Beispieldaten geladen.", zh: "已载入模拟数据。" })[locale] }); }} onClear={() => { setSource(""); setNotice(null); }}>
    <div className="pipeline-layout"><section className="pipeline-input"><label className="field-label"><span>{({ tr: "1 · CSV dosyası veya metni", en: "1 · CSV file or text", de: "1 · CSV-Datei oder Text", zh: "1 · CSV 文件或文本" })[locale]}</span><input type="file" accept=".csv,text/csv" onChange={async (event) => { const file = event.target.files?.[0]; if (!file) return; if (file.size > 5_000_000) { setNotice({ kind: "error", text: ({ tr: "Dosya 5 MB sınırını aşıyor.", en: "The file exceeds the 5 MB limit.", de: "Die Datei ist größer als 5 MB.", zh: "文件超过 5 MB。" })[locale] }); return; } setSource(await file.text()); setNotice({ kind: "success", text: ({ tr: "Dosya bu sekmede okundu; yükleme yapılmadı.", en: "File read in this tab; nothing was uploaded.", de: "Die Datei wurde in diesem Tab gelesen und nicht hochgeladen.", zh: "已在此标签页读取文件，未上传。" })[locale] }); }} /></label><label className="field-label"><span>{({ tr: "CSV içeriği", en: "CSV content", de: "CSV-Inhalt", zh: "CSV 内容" })[locale]}</span><textarea value={source} onChange={(event) => { setSource(event.target.value); setNotice(null); }} spellCheck="false" placeholder="name,email&#10;Ada,ada@example.com" /></label><ToolNotice notice={error ? { kind: "error", text: error } : notice} locale={locale} /></section>
      <section className="pipeline-controls"><div><span className="pipeline-step-label">{({ tr: "2 · Maskeleme kuralları", en: "2 · Masking rules", de: "2 · Maskierungsregeln", zh: "2 · 脱敏规则" })[locale]}</span><div className="mask-options">{kinds.map((kind) => <label key={kind}><input type="checkbox" checked={options[kind]} onChange={() => setOptions((current) => ({ ...current, [kind]: !current[kind] }))} /><span>{maskLabels[kind]}</span></label>)}</div><p className="privacy-hint">{({ tr: "TCKN ve kart adayları yalnızca checksum geçen sayılarda maskelenir. Bu kontrol, numaranın gerçek bir kişiye veya hesaba ait olduğunu kanıtlamaz.", en: "Turkish ID and card candidates are masked only when their checksum passes. This does not prove that a number belongs to a real person or account.", de: "Mögliche türkische Ausweis- und Kartennummern werden nur bei gültiger Prüfsumme maskiert. Die Prüfsumme bestätigt keine Person und kein Konto.", zh: "只有校验和通过的疑似土耳其身份证号和卡号才会被遮盖。校验和无法证明号码属于真实的人或账户。" })[locale]}</p></div><label className="field-label"><span>{({ tr: "3 · Çıktı biçimi", en: "3 · Output format", de: "3 · Ausgabeformat", zh: "3 · 输出格式" })[locale]}</span><select value={format} onChange={(event) => setFormat(event.target.value as "json" | "csv")}><option value="json">JSON</option><option value="csv">CSV</option></select></label></section>
      <section className="pipeline-output"><div className="result-header"><span>{({ tr: "Temizlenmiş çıktı", en: "Cleaned output", de: "Bereinigte Ausgabe", zh: "清理结果" })[locale]}</span><div className="output-actions"><button type="button" disabled={!processed || "error" in processed} onClick={() => processed && !("error" in processed) && copyText(processed.output, locale, setNotice)}>{({ tr: "Kopyala", en: "Copy", de: "Kopieren", zh: "复制" })[locale]}</button><button type="button" disabled={!processed || "error" in processed} onClick={() => processed && !("error" in processed) && saveText(processed.output, `bytequant-cleaned.${format}`, format === "json" ? "application/json" : "text/csv")}>{({ tr: "İndir", en: "Download", de: "Herunterladen", zh: "下载" })[locale]}</button><button type="button" disabled={!auditReport} onClick={() => saveText(auditReport, "bytequant-mask-audit.json", "application/json")}>{({ tr: "Denetim özeti", en: "Audit summary", de: "Prüfübersicht", zh: "审查摘要" })[locale]}</button></div></div>{processed && !("error" in processed) ? <><div className="pipeline-metrics"><span><strong>{processed.records.length}</strong>{({ tr: " satır", en: " rows", de: " Zeilen", zh: " 行" })[locale]}</span><span><strong>{processed.headers.length}</strong>{({ tr: " sütun", en: " columns", de: " Spalten", zh: " 列" })[locale]}</span><span><strong>{processed.changed}</strong>{({ tr: " değişen hücre", en: " changed cells", de: " geänderte Zellen", zh: " 个已更改单元格" })[locale]}</span></div><div className="pipeline-detections" aria-label={({ tr: "Aday tespit özeti", en: "Candidate detection summary", de: "Erkannte Kandidaten", zh: "候选项检测摘要" })[locale]}>{kinds.map((kind) => <span key={kind}><strong>{processed.counts[kind]}</strong>{maskLabels[kind]}</span>)}</div><div className="table-scroll"><table><thead><tr>{processed.headers.map((header) => <th key={header}>{header}</th>)}</tr></thead><tbody>{processed.records.slice(0, 8).map((record, index) => <tr key={index}>{processed.headers.map((header) => <td key={header}>{record[header]}</td>)}</tr>)}</tbody></table></div><details className="raw-output"><summary>{({ tr: "Ham çıktıyı göster", en: "Show raw output", de: "Rohdaten ansehen", zh: "查看原始输出" })[locale]}</summary><pre data-agent-output data-ready="true">{processed.output}</pre></details></> : <div className="empty-result">{({ tr: "Akışı başlatmak için CSV ekleyin.", en: "Add CSV to start the pipeline.", de: "CSV hinzufügen, um den Ablauf zu starten.", zh: "添加 CSV 即可开始处理。" })[locale]}</div>}</section></div>
  </Frame>;
}

type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };
type JsonChange = { path: string; kind: "added" | "removed" | "changed" | "type"; before?: JsonValue; after?: JsonValue };
function valueType(value: JsonValue) { return value === null ? "null" : Array.isArray(value) ? "array" : typeof value; }
function compareJson(before: JsonValue, after: JsonValue) {
  const changes: JsonChange[] = []; let nodes = 0;
  const walk = (left: JsonValue, right: JsonValue, path: string, depth: number) => {
    nodes += 1; if (nodes > 5_000 || depth > 32) throw new Error("limit");
    const leftType = valueType(left); const rightType = valueType(right);
    if (leftType !== rightType) { changes.push({ path: path || "/", kind: "type", before: left, after: right }); return; }
    if (Array.isArray(left) && Array.isArray(right)) { const length = Math.max(left.length, right.length); for (let index = 0; index < length; index += 1) { const next = `${path}/${index}`; if (index >= left.length) changes.push({ path: next, kind: "added", after: right[index] }); else if (index >= right.length) changes.push({ path: next, kind: "removed", before: left[index] }); else walk(left[index], right[index], next, depth + 1); } return; }
    if (left && right && typeof left === "object" && typeof right === "object") { const a = left as Record<string, JsonValue>; const b = right as Record<string, JsonValue>; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const next = `${path}/${key.replace(/~/g, "~0").replace(/\//g, "~1")}`; if (!(key in a)) changes.push({ path: next, kind: "added", after: b[key] }); else if (!(key in b)) changes.push({ path: next, kind: "removed", before: a[key] }); else walk(a[key], b[key], next, depth + 1); } return; }
    if (!Object.is(left, right)) changes.push({ path: path || "/", kind: "changed", before: left, after: right });
  };
  walk(before, after, "", 0); return changes;
}
function compactValue(value: JsonValue | undefined) { if (value === undefined) return "—"; const result = JSON.stringify(value); return result.length > 110 ? `${result.slice(0, 107)}…` : result; }

function JsonDiffWorkbench({ locale }: { locale: Locale }) {
  const samples = locale === "tr" ? ['{"id":7,"ad":"Ada","roller":["editor"],"aktif":true}', '{"id":7,"ad":"Ada Lovelace","roller":["editor","admin"],"aktif":"true","takim":"Ar-Ge"}'] : ['{"id":7,"name":"Ada","roles":["editor"],"active":true}', '{"id":7,"name":"Ada Lovelace","roles":["editor","admin"],"active":"true","team":"R&D"}'];
  const [before, setBefore] = useState(""); const [after, setAfter] = useState(""); const [filter, setFilter] = useState<"all" | JsonChange["kind"]>("all"); const [notice, setNotice] = useState<ToolNoticeData | null>(null);
  const result = useMemo<{ changes: JsonChange[] } | { error: string } | null>(() => { if (!before.trim() && !after.trim()) return null; try { const changes = compareJson(JSON.parse(before) as JsonValue, JSON.parse(after) as JsonValue); return { changes }; } catch (error) { return { error: error instanceof SyntaxError ? (({ tr: "JSON alanlarından biri geçersiz. Tırnak, virgül ve parantezleri kontrol edin.", en: "One JSON value is invalid. Check quotes, commas, and brackets.", de: "Ungültiges JSON. Prüfen Sie Anführungszeichen, Kommas und Klammern.", zh: "JSON 值无效。请检查引号、逗号和括号。" })[locale]) : (({ tr: "Karşılaştırma 5.000 düğüm veya 32 derinlik güvenlik sınırını aşıyor.", en: "Comparison exceeds the 5,000-node or 32-level safety limit.", de: "Der Vergleich überschreitet 5.000 Knoten oder 32 Ebenen.", zh: "比较内容超过 5,000 个节点或 32 层的安全限制。" })[locale]) }; } }, [before, after, locale]);
  const changes = result && "changes" in result ? result.changes.filter((item) => filter === "all" || item.kind === filter) : [];
  const report = JSON.stringify(result && "changes" in result ? result.changes : [], null, 2);
  const labels = {
    tr: { added: "Eklendi", removed: "Silindi", changed: "Değişti", type: "Tür değişti" }, en: { added: "Added", removed: "Removed", changed: "Changed", type: "Type changed" },
    de: {added:"Hinzugefügt",removed:"Entfernt",changed:"Geändert",type:"Typ geändert"},
    zh: {added:"新增",removed:"删除",changed:"已更改",type:"类型更改"}
  }[locale];
  return <Frame locale={locale} onDemo={() => { setBefore(JSON.stringify(JSON.parse(samples[0]), null, 2)); setAfter(JSON.stringify(JSON.parse(samples[1]), null, 2)); setNotice({ kind: "info", text: ({ tr: "Yapısal değişiklikler içeren demo yüklendi.", en: "A demo with structural changes was loaded.", de: "Beispiel mit Strukturänderungen geladen.", zh: "已载入包含结构变更的示例。" })[locale] }); }} onClear={() => { setBefore(""); setAfter(""); setNotice(null); }}><div className="json-diff-layout"><div className="dual-input-grid"><label className="field-label"><span>{({ tr: "Önceki JSON", en: "Before JSON", de: "JSON vorher", zh: "更改前的 JSON" })[locale]}</span><textarea value={before} onChange={(event) => { setBefore(event.target.value); setNotice(null); }} spellCheck="false" /></label><label className="field-label"><span>{({ tr: "Yeni JSON", en: "After JSON", de: "JSON nachher", zh: "更改后的 JSON" })[locale]}</span><textarea value={after} onChange={(event) => { setAfter(event.target.value); setNotice(null); }} spellCheck="false" /></label></div><div className="json-diff-results"><div className="result-header"><label><span>{({ tr: "Filtre", en: "Filter", de: "Filter", zh: "筛选" })[locale]}</span><select value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)}><option value="all">{({ tr: "Tüm değişiklikler", en: "All changes", de: "Alle Änderungen", zh: "所有变更" })[locale]}</option>{Object.entries(labels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label><div className="output-actions"><button type="button" disabled={!changes.length} onClick={() => copyText(report, locale, setNotice)}>{({ tr: "Kopyala", en: "Copy", de: "Kopieren", zh: "复制" })[locale]}</button><button type="button" disabled={!changes.length} onClick={() => saveText(report, "bytequant-json-diff.json", "application/json")}>{({ tr: "İndir", en: "Download", de: "Herunterladen", zh: "下载" })[locale]}</button></div></div><ToolNotice notice={result && "error" in result ? { kind: "error", text: result.error } : notice} locale={locale} />{result && "changes" in result && <div className="change-summary">{Object.entries(labels).map(([kind, label]) => <span key={kind}><strong>{result.changes.filter((item) => item.kind === kind).length}</strong>{label}</span>)}</div>}<div className="change-list">{changes.map((change, index) => <article className={`change-${change.kind}`} key={`${change.path}-${index}`}><div><span>{labels[change.kind]}</span><code>{change.path}</code></div><p><del>{compactValue(change.before)}</del><b>→</b><ins>{compactValue(change.after)}</ins></p></article>)}{result && "changes" in result && result.changes.length === 0 && <div className="empty-result">{({ tr: "Yapısal fark bulunmadı.", en: "No structural difference found.", de: "Kein struktureller Unterschied gefunden.", zh: "未发现结构差异。" })[locale]}</div>}</div></div></div></Frame>;
}

type CurlRequest = { url: string; method: string; headers: Record<string, string>; body: string; warnings: string[] };
function shellTokens(input: string) {
  const tokens: string[] = []; let current = ""; let quote = ""; let escaped = false;
  for (const char of input.trim()) { if (escaped) { current += char; escaped = false; } else if (char === "\\" && quote !== "'") escaped = true; else if (quote) { if (char === quote) quote = ""; else current += char; } else if (char === '"' || char === "'") quote = char; else if (/\s/.test(char)) { if (current) { tokens.push(current); current = ""; } } else current += char; }
  if (quote || escaped) throw new Error("quote"); if (current) tokens.push(current); return tokens;
}
function parseCurl(input: string): CurlRequest {
  const tokens = shellTokens(input.replace(/\\\r?\n/g, " ")); if (tokens[0]?.toLowerCase() !== "curl") throw new Error("prefix");
  let url = ""; let method = ""; let body = ""; const headers: Record<string, string> = {}; const warnings: string[] = [];
  const take = (index: number) => { if (!tokens[index + 1]) throw new Error("value"); return tokens[index + 1]; };
  for (let index = 1; index < tokens.length; index += 1) { const token = tokens[index];
    if (["-X", "--request"].includes(token)) { method = take(index).toUpperCase(); index += 1; }
    else if (["-H", "--header"].includes(token)) { const header = take(index); index += 1; const separator = header.indexOf(":"); if (separator < 1) throw new Error("header"); headers[header.slice(0, separator).trim()] = header.slice(separator + 1).trim(); }
    else if (["-d", "--data", "--data-raw", "--data-binary"].includes(token)) { body += `${body ? "&" : ""}${take(index)}`; index += 1; }
    else if (token === "--url") { url = take(index); index += 1; }
    else if (["-u", "--user"].includes(token)) { warnings.push("credentials"); headers.Authorization = `Basic ${btoa(take(index))}`; index += 1; }
    else if (token.startsWith("http://") || token.startsWith("https://")) url = token;
    else if (token.startsWith("-") && !["-L", "--location", "-s", "--silent", "--compressed", "-k", "--insecure"].includes(token)) warnings.push(token);
  }
  if (!url) throw new Error("url"); try { new URL(url); } catch { throw new Error("url"); }
  if (!method) method = body ? "POST" : "GET";
  if (Object.keys(headers).some((key) => /authorization|cookie|api[-_]?key|token/i.test(key))) warnings.push("secrets");
  return { url, method, headers, body, warnings: [...new Set(warnings)] };
}
function generateCode(request: CurlRequest, language: "javascript" | "node" | "python" | "php") {
  const options = [`method: ${JSON.stringify(request.method)}`]; if (Object.keys(request.headers).length) options.push(`headers: ${JSON.stringify(request.headers, null, 2)}`); if (request.body) options.push(`body: ${JSON.stringify(request.body)}`);
  if (language === "javascript") return `const response = await fetch(${JSON.stringify(request.url)}, {\n  ${options.join(",\n  ").replace(/\n/g, "\n  ")}\n});\n\nif (!response.ok) throw new Error(\`HTTP \${response.status}\`);\nconst data = await response.json();`;
  if (language === "node") return `// Node.js 18+\nconst controller = new AbortController();\nconst timeout = setTimeout(() => controller.abort(), 10_000);\ntry {\n  const response = await fetch(${JSON.stringify(request.url)}, {\n    ${options.join(",\n    ").replace(/\n/g, "\n    ")},\n    signal: controller.signal\n  });\n  if (!response.ok) throw new Error(\`HTTP \${response.status}\`);\n  console.log(await response.json());\n} finally { clearTimeout(timeout); }`;
  if (language === "python") return `import requests\n\nresponse = requests.request(\n    ${JSON.stringify(request.method)},\n    ${JSON.stringify(request.url)},${Object.keys(request.headers).length ? `\n    headers=${JSON.stringify(request.headers, null, 4).replace(/\n/g, "\n    ")},` : ""}${request.body ? `\n    data=${JSON.stringify(request.body)},` : ""}\n    timeout=10,\n)\nresponse.raise_for_status()\ndata = response.json()`;
  return `<?php\n$ch = curl_init(${JSON.stringify(request.url)});\ncurl_setopt_array($ch, [\n    CURLOPT_RETURNTRANSFER => true,\n    CURLOPT_CUSTOMREQUEST => ${JSON.stringify(request.method)},${Object.keys(request.headers).length ? `\n    CURLOPT_HTTPHEADER => json_decode(${JSON.stringify(JSON.stringify(Object.entries(request.headers).map(([key, value]) => `${key}: ${value}`)))}, true),` : ""}${request.body ? `\n    CURLOPT_POSTFIELDS => ${JSON.stringify(request.body)},` : ""}\n    CURLOPT_TIMEOUT => 10,\n]);\n$response = curl_exec($ch);\nif ($response === false) { throw new RuntimeException(curl_error($ch)); }\n$status = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);\ncurl_close($ch);\nif ($status >= 400) { throw new RuntimeException("HTTP $status"); }`;
}

function CurlWorkbench({ locale }: { locale: Locale }) {
  const demo = "curl -X POST 'https://api.example.com/v1/items' -H 'Content-Type: application/json' -H 'Authorization: Bearer DEMO_TOKEN' --data-raw '{\"name\":\"ByteQuant\",\"private\":true}'";
  const [source, setSource] = useState(""); const [language, setLanguage] = useState<"javascript" | "node" | "python" | "php">("javascript"); const [notice, setNotice] = useState<ToolNoticeData | null>(null);
  const parsed = useMemo<{ request: CurlRequest } | { error: string } | null>(() => { if (!source.trim()) return null; try { return { request: parseCurl(source) }; } catch (error) { const key = error instanceof Error ? error.message : "value"; const messages: Record<string, string> = {
    tr: { quote: "Komutta kapanmamış tırnak veya kaçış karakteri var.", prefix: "Komut `curl` ile başlamalıdır.", value: "Bir cURL seçeneğinin değeri eksik.", header: "Header `Ad: değer` biçiminde olmalıdır.", url: "Geçerli bir http/https URL bulunamadı." }, en: { quote: "The command has an unclosed quote or escape.", prefix: "The command must start with `curl`.", value: "A cURL option is missing its value.", header: "A header must use `Name: value` format.", url: "No valid http/https URL was found." },
    de: {quote:"Im Befehl ist ein Anführungszeichen oder eine Escape-Sequenz unvollständig.",prefix:"Der Befehl muss mit curl beginnen.",value:"Einer cURL-Option fehlt der Wert.",header:"Header im Format „Name: Wert“ angeben.",url:"Keine gültige HTTP- oder HTTPS-Adresse gefunden."},
    zh: {quote:"命令中有未闭合的引号或不完整的转义符。",prefix:"命令必须以 curl 开头。",value:"某个 cURL 选项缺少值。",header:"请求头应使用“名称: 值”格式。",url:"未找到有效的 HTTP 或 HTTPS 网址。"}
  }[locale]; return { error: messages[key] ?? messages.value }; } }, [source, locale]);
  const code = parsed && "request" in parsed ? generateCode(parsed.request, language) : "";
  return <Frame locale={locale} onDemo={() => { setSource(demo); setNotice({ kind: "info", text: ({ tr: "Sahte token içeren güvenli demo yüklendi; komut çalıştırılmadı.", en: "A safe demo with a fake token was loaded; the command was not executed.", de: "Beispiel mit erfundenem Token geladen. Der Befehl wurde nicht ausgeführt.", zh: "已载入使用虚构令牌的示例，未执行命令。" })[locale] }); }} onClear={() => { setSource(""); setNotice(null); }}><div className="workbench-grid curl-layout"><section className="workbench-inputs"><label className="field-label"><span>cURL</span><textarea value={source} onChange={(event) => { setSource(event.target.value); setNotice(null); }} spellCheck="false" placeholder="curl 'https://api.example.com/items'" /></label><div className="safety-callout"><strong>{({ tr: "Yalnızca ayrıştırır", en: "Parse only", de: "Nur analysieren", zh: "仅解析" })[locale]}</strong><p>{({ tr: "ByteQuant komutu çalıştırmaz ve hedef URL'ye istek göndermez. Authorization, Cookie ve API anahtarı gibi değerleri paylaşmadan önce silin.", en: "ByteQuant never executes the command or calls its URL. Remove Authorization, Cookie, and API-key values before sharing.", de: "ByteQuant führt den Befehl nicht aus und ruft die URL nicht auf. Entfernen Sie vor dem Teilen Authorization, Cookies und API-Schlüssel.", zh: "ByteQuant 不会执行命令或访问其中的网址。分享前请移除 Authorization、Cookie 和 API 密钥值。" })[locale]}</p></div><ToolNotice notice={parsed && "error" in parsed ? { kind: "error", text: parsed.error } : notice} locale={locale} />{parsed && "request" in parsed && <dl className="request-summary"><div><dt>Method</dt><dd>{parsed.request.method}</dd></div><div><dt>URL</dt><dd>{parsed.request.url}</dd></div><div><dt>Headers</dt><dd>{Object.keys(parsed.request.headers).length}</dd></div><div><dt>Body</dt><dd>{parsed.request.body ? `${parsed.request.body.length} chars` : "—"}</dd></div></dl>}</section><section className="result-panel"><div className="result-header"><label><span>{({ tr: "Hedef dil", en: "Target language", de: "Zielsprache", zh: "目标语言" })[locale]}</span><select value={language} onChange={(event) => setLanguage(event.target.value as typeof language)}><option value="javascript">JavaScript · fetch</option><option value="node">Node.js 18+ · fetch</option><option value="python">Python · requests</option><option value="php">PHP · cURL</option></select></label><div className="output-actions"><button type="button" disabled={!code} onClick={() => copyText(code, locale, setNotice)}>{({ tr: "Kopyala", en: "Copy", de: "Kopieren", zh: "复制" })[locale]}</button><button type="button" disabled={!code} onClick={() => saveText(code, `bytequant-request.${language === "python" ? "py" : language === "php" ? "php" : "js"}`)}>{({ tr: "İndir", en: "Download", de: "Herunterladen", zh: "下载" })[locale]}</button></div></div>{parsed && "request" in parsed && parsed.request.warnings.length > 0 && <div className="secret-warning">⚠ {({ tr: "Komut hassas header/kimlik bilgisi veya kısmen desteklenen seçenek içeriyor. Üretimden önce kodu gözden geçirin.", en: "The command contains a sensitive header/credential or a partially supported option. Review the code before production.", de: "Der Befehl enthält sensible Zugangsdaten, Header oder eine nur teilweise unterstützte Option. Prüfen Sie den Code vor dem Einsatz.", zh: "命令中包含敏感请求头、凭据或仅部分支持的选项。正式使用前请检查代码。" })[locale]}</div>}<pre data-agent-output data-ready={code ? "true" : "false"}>{code || (({ tr: "Geçerli bir cURL komutu girin.", en: "Enter a valid cURL command.", de: "Geben Sie einen gültigen cURL-Befehl ein.", zh: "请输入有效的 cURL 命令。" })[locale])}</pre></section></div></Frame>;
}

function escapeHtml(value: string) { return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!); }
function SeoKitWorkbench({ locale }: { locale: Locale }) {
  const initial = { title: "", description: "", url: "", image: "", favicon: "/favicon.png", site: "" }; const [form, setForm] = useState(initial); const [mode, setMode] = useState<"html" | "next">("html"); const [notice, setNotice] = useState<ToolNoticeData | null>(null);
  const generated = useMemo(() => { const title = form.title.trim(); const description = form.description.trim(); let validUrl = false; try { const url = new URL(form.url); validUrl = /^https?:$/.test(url.protocol); } catch { /* shown below */ } if (!title && !description && !form.url) return { output: "", warnings: [] as string[] }; const warnings: string[] = []; if (title.length < 30 || title.length > 60) warnings.push(({ tr: "Başlık için yaklaşık 30–60 karakter hedefleyin.", en: "Aim for roughly 30–60 title characters.", de: "Als Orientierung dienen 30–60 Zeichen für den Titel.", zh: "标题长度建议约为 30 至 60 个字符。" })[locale]); if (description.length < 120 || description.length > 160) warnings.push(({ tr: "Açıklama için yaklaşık 120–160 karakter hedefleyin.", en: "Aim for roughly 120–160 description characters.", de: "Als Orientierung dienen 120–160 Zeichen für die Beschreibung.", zh: "描述长度建议约为 120 至 160 个字符。" })[locale]); if (!validUrl) warnings.push(({ tr: "Canonical için mutlak bir http/https URL girin.", en: "Enter an absolute http/https canonical URL.", de: "Eine absolute kanonische URL mit http oder https eingeben.", zh: "请输入以 http 或 https 开头的规范绝对网址。" })[locale]); const e = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, escapeHtml(value.trim())])) as typeof form; const html = `<title>${e.title}</title>\n<meta name="description" content="${e.description}">\n<link rel="canonical" href="${e.url}">\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="${e.site || e.title}">\n<meta property="og:title" content="${e.title}">\n<meta property="og:description" content="${e.description}">\n<meta property="og:url" content="${e.url}">\n<meta property="og:image" content="${e.image}">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="${e.title}">\n<meta name="twitter:description" content="${e.description}">\n<meta name="twitter:image" content="${e.image}">\n<link rel="icon" type="image/png" sizes="512x512" href="${e.favicon}">\n<link rel="apple-touch-icon" href="${e.favicon}">\n<link rel="manifest" href="/manifest.webmanifest">`;
    const next = `import type { Metadata } from "next";\n\nexport const metadata: Metadata = ${JSON.stringify({ title, description, alternates: { canonical: form.url }, openGraph: { type: "website", siteName: form.site || title, title, description, url: form.url, images: form.image ? [form.image] : [] }, twitter: { card: "summary_large_image", title, description, images: form.image ? [form.image] : [] }, icons: { icon: form.favicon, apple: form.favicon }, manifest: "/manifest.webmanifest" }, null, 2)};`;
    return { output: mode === "html" ? html : next, warnings }; }, [form, mode, locale]);
  const update = (key: keyof typeof form, value: string) => { setForm((current) => ({ ...current, [key]: value })); setNotice(null); };
  return <Frame locale={locale} onDemo={() => { setForm({ title: "ByteQuant · Privacy-First Browser Tools", description: "Use explainable tools for JSON, text, prompts, privacy, and developer workflows directly in your browser without uploading your input.", url: "https://bytequant.org/en", image: "https://bytequant.org/og.png", favicon: "/favicon.png", site: "ByteQuant" }); setNotice({ kind: "info", text: ({ tr: "ByteQuant demo metadata seti yüklendi.", en: "ByteQuant demo metadata loaded.", de: "ByteQuant-Beispieldaten geladen.", zh: "已载入 ByteQuant 元数据示例。" })[locale] }); }} onClear={() => { setForm(initial); setNotice(null); }}><div className="seo-kit-layout"><section className="seo-fields"><div className="form-pair"><label className="field-label"><span>{({ tr: "Site / marka", en: "Site / brand", de: "Website oder Marke", zh: "网站或品牌" })[locale]}</span><input value={form.site} onChange={(event) => update("site", event.target.value)} /></label><label className="field-label"><span>{({ tr: "Sayfa başlığı", en: "Page title", de: "Seitentitel", zh: "页面标题" })[locale]} · {form.title.length}</span><input value={form.title} onChange={(event) => update("title", event.target.value)} /></label></div><label className="field-label"><span>{({ tr: "Meta açıklaması", en: "Meta description", de: "Meta-Beschreibung", zh: "元描述" })[locale]} · {form.description.length}</span><textarea value={form.description} onChange={(event) => update("description", event.target.value)} /></label><div className="form-pair"><label className="field-label"><span>Canonical URL</span><input type="url" value={form.url} onChange={(event) => update("url", event.target.value)} placeholder="https://example.com/page" /></label><label className="field-label"><span>{({ tr: "Sosyal görsel URL", en: "Social image URL", de: "Bild-URL für soziale Netzwerke", zh: "社交分享图片网址" })[locale]}</span><input value={form.image} onChange={(event) => update("image", event.target.value)} placeholder="https://example.com/og.png" /></label></div><label className="field-label"><span>{({ tr: "Favicon yolu", en: "Favicon path", de: "Favicon-Pfad", zh: "网站图标路径" })[locale]}</span><input value={form.favicon} onChange={(event) => update("favicon", event.target.value)} /></label><div className="serp-preview"><span>{({ tr: "Arama görünümü taslağı", en: "Search appearance draft", de: "Vorschau der Suchdarstellung", zh: "搜索结果预览" })[locale]}</span><strong>{form.title || (({ tr: "Sayfa başlığı", en: "Page title", de: "Seitentitel", zh: "页面标题" })[locale])}</strong><small>{form.url || "https://example.com/page"}</small><p>{form.description || (({ tr: "Sayfa açıklaması burada görünür.", en: "The page description appears here.", de: "Hier erscheint die Seitenbeschreibung.", zh: "页面描述将显示在这里。" })[locale])}</p></div></section><section className="seo-output"><div className="result-header"><label><span>{({ tr: "Çıktı", en: "Output", de: "Ausgabe", zh: "输出" })[locale]}</span><select value={mode} onChange={(event) => setMode(event.target.value as typeof mode)}><option value="html">HTML</option><option value="next">Next.js Metadata</option></select></label><div className="output-actions"><button type="button" disabled={!generated.output} onClick={() => copyText(generated.output, locale, setNotice)}>{({ tr: "Kopyala", en: "Copy", de: "Kopieren", zh: "复制" })[locale]}</button><button type="button" disabled={!generated.output} onClick={() => saveText(generated.output, mode === "html" ? "bytequant-meta-tags.html" : "bytequant-metadata.ts")}>{({ tr: "İndir", en: "Download", de: "Herunterladen", zh: "下载" })[locale]}</button></div></div><ToolNotice notice={notice} locale={locale} />{generated.warnings.length > 0 && <ul className="seo-warnings">{generated.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul>}<pre data-agent-output data-ready={generated.output ? "true" : "false"}>{generated.output || (({ tr: "Alanları doldurduğunuzda güvenli çıktı burada oluşur.", en: "Safe output appears here as you complete the fields.", de: "Beim Ausfüllen der Felder erscheint hier die Ausgabe.", zh: "填写字段后，输出将显示在这里。" })[locale])}</pre><p className="privacy-hint">{({ tr: "Önizleme ve karakter önerileri editoryal kontroldür; indeksleme veya platform görünümü garantisi değildir.", en: "Preview and length suggestions are editorial checks, not guarantees of indexing or platform rendering.", de: "Vorschau und Längen sind redaktionelle Hinweise. Die Indexierung und die Darstellung auf einzelnen Plattformen können abweichen.", zh: "预览和长度建议仅供编辑参考，无法保证收录或在各平台的显示效果。" })[locale]}</p></section></div></Frame>;
}

export function NewToolWorkbench({ slug, locale }: { slug: string; locale: Locale }) {
  if (slug === "arac-zinciri-pipeline") return <PipelineWorkbench locale={locale} />;
  if (slug === "json-diff-karsilastirma") return <JsonDiffWorkbench locale={locale} />;
  if (slug === "curl-kod-donusturucu") return <CurlWorkbench locale={locale} />;
  return <SeoKitWorkbench locale={locale} />;
}

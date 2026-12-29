"use client";

/* Dynamic QR data URLs and local blob previews cannot use Next image optimization. */
/* eslint-disable @next/next/no-img-element */

import { escapeHtml, inlineMarkdown } from "../lib/markdown-inline";
import QRCode from "qrcode";
import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import type { Locale } from "../lib/site";
import { localDateField, parseLocalDate, sameLocalInstant } from "../lib/output-inspection";
import { parseUnixTimestamp, type TimestampMode } from "../lib/unix-timestamp";
import { ToolOperationStatus } from "./ToolExperience";
import { ToolNotice, type ToolNoticeData } from "./ToolNotice";

type DiffPart = { type: "same" | "added" | "deleted"; value: string };
type Rgb = { r: number; g: number; b: number };
type MetadataItem = { label: string; value: string };

export const specializedSlugs = new Set([
  "metin-farki-diff",
  "markdown-onizleyici",
  "unix-zaman-damgasi-donusturucu",
  "renk-donusturucu",
  "qr-kod-olusturucu",
  "exif-meta-veri-temizleyici",
  "sifre-gucu-testi",
]);

function WorkbenchFrame({ locale, children, onClear, onDemo }: { locale: Locale; children: ReactNode; onClear?: () => void; onDemo: () => void | Promise<void> }) {
  const copy = {
    tr: { aria: "Araç çalışma alanı", local: "Girdi bu sayfadan ayrılmaz.", demo: "Örnek veri yükle", clear: "Temizle" },
    en: { aria: "Tool workbench", local: "Input never leaves this page.", demo: "Load example", clear: "Clear" },
    de: { aria: "Werkzeug-Arbeitsbereich", local: "Die Eingabe verlässt diese Seite nicht.", demo: "Beispiel laden", clear: "Leeren" },
    zh: { aria: "工具工作区", local: "输入不会离开此页面。", demo: "加载示例", clear: "清除" },
  }[locale];
  return (
    <section className="workbench specialized-workbench" aria-label={copy.aria}>
      <div className="workbench-bar">
        <span className="local-status"><i />{copy.local}</span>
        <div className="workbench-bar-actions">
          <button type="button" className="demo-button" onClick={onDemo}>{copy.demo}</button>
          {onClear && <button type="button" className="ghost-button" onClick={onClear}>{copy.clear}</button>}
        </div>
      </div>
      {children}
    </section>
  );
}

function tokenizeDiff(text: string, mode: "words" | "lines") {
  return mode === "lines" ? (text.match(/[^\n]*\n|[^\n]+$/g) ?? []) : (text.match(/\s+|[^\s]+/g) ?? []);
}

function calculateDiff(oldText: string, newText: string, mode: "words" | "lines"): { parts: DiffPart[]; error?: string } {
  const a = tokenizeDiff(oldText, mode);
  const b = tokenizeDiff(newText, mode);
  if (a.length + b.length > 1400) return { parts: [], error: "limit" };
  const width = b.length + 1;
  const table = new Uint16Array((a.length + 1) * width);
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      table[i * width + j] = a[i - 1] === b[j - 1]
        ? table[(i - 1) * width + j - 1] + 1
        : Math.max(table[(i - 1) * width + j], table[i * width + j - 1]);
    }
  }
  const reversed: DiffPart[] = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
      reversed.push({ type: "same", value: a[i - 1] }); i -= 1; j -= 1;
    } else if (j > 0 && (i === 0 || table[i * width + j - 1] >= table[(i - 1) * width + j])) {
      reversed.push({ type: "added", value: b[j - 1] }); j -= 1;
    } else {
      reversed.push({ type: "deleted", value: a[i - 1] }); i -= 1;
    }
  }
  const merged: DiffPart[] = [];
  reversed.reverse().forEach((part) => {
    const previous = merged.at(-1);
    if (previous?.type === part.type) previous.value += part.value;
    else merged.push({ ...part });
  });
  return { parts: merged };
}

function DiffWorkbench({ locale }: { locale: Locale }) {
  const [oldText, setOldText] = useState(({ tr: "ByteQuant veriyi yerel olarak işler.\nAraçlar ücretsizdir.", en: "ByteQuant processes data locally.\nThe tools are free.", de: "ByteQuant verarbeitet Daten lokal.\nDie Werkzeuge sind kostenlos.", zh: "ByteQuant 在本地处理数据。\n这些工具可以免费使用。" })[locale]);
  const [newText, setNewText] = useState(({ tr: "ByteQuant hassas veriyi tarayıcıda işler.\nAraçlar ücretsiz ve üyeliksizdir.", en: "ByteQuant processes sensitive data in the browser.\nThe tools are free and require no account.", de: "ByteQuant verarbeitet sensible Daten im Browser.\nDie Werkzeuge sind kostenlos und ohne Konto nutzbar.", zh: "ByteQuant 在浏览器中处理敏感数据。\n这些工具免费，无需账号。" })[locale]);
  const [mode, setMode] = useState<"words" | "lines">("words");
  const [notice, setNotice] = useState<ToolNoticeData | null>(null);
  const diff = useMemo(() => calculateDiff(oldText, newText, mode), [oldText, newText, mode]);
  const added = diff.parts.filter((part) => part.type === "added").reduce((sum, part) => sum + tokenizeDiff(part.value, mode).length, 0);
  const deleted = diff.parts.filter((part) => part.type === "deleted").reduce((sum, part) => sum + tokenizeDiff(part.value, mode).length, 0);
  const plainDiff = diff.parts.map((part) => `${part.type === "added" ? "+" : part.type === "deleted" ? "-" : " "}${part.value}`).join("");
  async function copyDiff() {
    try { await navigator.clipboard.writeText(plainDiff); setNotice({ kind: "success", text: ({ tr: "Fark çıktısı panoya kopyalandı.", en: "Diff output copied to the clipboard.", de: "Vergleich in die Zwischenablage kopiert.", zh: "差异已复制到剪贴板。" })[locale] }); }
    catch { setNotice({ kind: "error", text: ({ tr: "Tarayıcı pano izni vermedi.", en: "The browser denied clipboard access.", de: "Der Browser hat den Zugriff auf die Zwischenablage verweigert.", zh: "浏览器拒绝访问剪贴板。" })[locale] }); }
  }
  return (
    <WorkbenchFrame locale={locale} onDemo={() => { setOldText(({ tr: "ByteQuant veriyi yerel olarak işler.\nAraçlar ücretsizdir.", en: "ByteQuant processes data locally.\nThe tools are free.", de: "ByteQuant verarbeitet Daten lokal.\nDie Werkzeuge sind kostenlos.", zh: "ByteQuant 在本地处理数据。\n这些工具可以免费使用。" })[locale]); setNewText(({ tr: "ByteQuant hassas veriyi tarayıcıda işler.\nAraçlar ücretsiz ve üyeliksizdir.", en: "ByteQuant processes sensitive data in the browser.\nThe tools are free and require no account.", de: "ByteQuant verarbeitet sensible Daten im Browser.\nDie Werkzeuge sind kostenlos und ohne Konto nutzbar.", zh: "ByteQuant 在浏览器中处理敏感数据。\n这些工具免费，无需账号。" })[locale]); setMode("words"); }} onClear={() => { setOldText(""); setNewText(""); }}>
      <div className="special-toolbar"><label><span>{({ tr: "Karşılaştırma düzeyi", en: "Comparison level", de: "Vergleichsebene", zh: "比较方式" })[locale]}</span><select value={mode} onChange={(event) => setMode(event.target.value as "words" | "lines")}><option value="words">{({ tr: "Kelime", en: "Words", de: "Wörter", zh: "按词" })[locale]}</option><option value="lines">{({ tr: "Satır", en: "Lines", de: "Zeilen", zh: "按行" })[locale]}</option></select></label><div className="diff-toolbar-actions"><button type="button" onClick={() => { setOldText(newText); setNewText(oldText); setNotice(null); }}>↔ {({ tr: "Metinleri değiştir", en: "Swap texts", de: "Texte tauschen", zh: "交换文本" })[locale]}</button><div className="diff-legend"><span className="legend-added">+ {({ tr: "Eklenen", en: "Added", de: "Hinzugefügt", zh: "新增" })[locale]}: {added}</span><span className="legend-deleted">− {({ tr: "Silinen", en: "Removed", de: "Entfernt", zh: "移除" })[locale]}: {deleted}</span></div></div></div>
      <div className="dual-input-grid"><label className="field-label"><span>{({ tr: "Eski metin", en: "Old text", de: "Alter Text", zh: "原始文本" })[locale]}</span><textarea rows={10} maxLength={50000} value={oldText} onChange={(event) => { setOldText(event.target.value); setNotice(null); }} /><small className="field-counter">{oldText.length.toLocaleString(({ tr: "tr-TR", en: "en-US", de: "de-DE", zh: "zh-CN" })[locale])} / 50.000</small></label><label className="field-label"><span>{({ tr: "Yeni metin", en: "New text", de: "Neuer Text", zh: "修改后文本" })[locale]}</span><textarea rows={10} maxLength={50000} value={newText} onChange={(event) => { setNewText(event.target.value); setNotice(null); }} /><small className="field-counter">{newText.length.toLocaleString(({ tr: "tr-TR", en: "en-US", de: "de-DE", zh: "zh-CN" })[locale])} / 50.000</small></label></div>
      <div className="rich-result-panel"><div className="result-header"><span>{({ tr: "Renkli fark", en: "Colored diff", de: "Farbig markierte Unterschiede", zh: "高亮显示差异" })[locale]}</span><div className="output-actions"><button type="button" onClick={copyDiff} disabled={!diff.parts.length || Boolean(diff.error)}>{({ tr: "Kopyala", en: "Copy", de: "Kopieren", zh: "复制" })[locale]}</button><button type="button" onClick={() => downloadText(plainDiff, "bytequant-diff.txt")} disabled={!diff.parts.length || Boolean(diff.error)}>{({ tr: "İndir", en: "Download", de: "Herunterladen", zh: "下载" })[locale]}</button></div></div>{diff.error ? <ToolNotice locale={locale} notice={{ kind: "error", text: ({ tr: "Karşılaştırma sınırı aşıldı. Daha küçük bir bölüm seçin (en fazla 1.400 parça).", en: "The comparison limit was exceeded. Use a smaller section (up to 1,400 segments).", de: "Der Vergleich ist zu groß. Wählen Sie einen kürzeren Abschnitt mit höchstens 1.400 Segmenten.", zh: "比较内容过长。请选择较短的片段，最多 1,400 个单元。" })[locale] }} /> : <pre data-agent-output data-ready={diff.parts.length ? "true" : "false"} className={`diff-output diff-${mode}`}>{diff.parts.length ? diff.parts.map((part, index) => <span className={`diff-${part.type}`} key={`${part.type}-${index}`}>{part.value}</span>) : (({ tr: "Fark burada görünecek.", en: "The diff will appear here.", de: "Hier erscheinen die Unterschiede.", zh: "差异将显示在这里。" })[locale])}</pre>}<ToolNotice notice={notice} locale={locale} /></div>
    </WorkbenchFrame>
  );
}

function markdownToHtml(markdown: string) {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const html: string[] = [];
  let inCode = false;
  let codeLanguage = "";
  let code: string[] = [];
  let listType: "ul" | "ol" | null = null;
  const closeList = () => { if (listType) { html.push(`</${listType}>`); listType = null; } };
  lines.forEach((line) => {
    const fence = line.match(/^```\s*([\w-]*)/);
    if (fence) {
      closeList();
      if (inCode) { html.push(`<pre><code${codeLanguage ? ` class="language-${escapeHtml(codeLanguage)}"` : ""}>${escapeHtml(code.join("\n"))}</code></pre>`); code = []; codeLanguage = ""; inCode = false; }
      else { inCode = true; codeLanguage = fence[1] ?? ""; }
      return;
    }
    if (inCode) { code.push(line); return; }
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) { closeList(); const level = heading[1].length; html.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`); return; }
    const unordered = line.match(/^\s*[-*+]\s+(.+)$/);
    const ordered = line.match(/^\s*\d+[.)]\s+(.+)$/);
    if (unordered || ordered) {
      const wanted = unordered ? "ul" : "ol";
      if (listType !== wanted) { closeList(); listType = wanted; html.push(`<${wanted}>`); }
      html.push(`<li>${inlineMarkdown((unordered ?? ordered)![1])}</li>`); return;
    }
    closeList();
    if (!line.trim()) return;
    if (/^>\s?/.test(line)) html.push(`<blockquote>${inlineMarkdown(line.replace(/^>\s?/, ""))}</blockquote>`);
    else if (/^---+$/.test(line.trim())) html.push("<hr>");
    else html.push(`<p>${inlineMarkdown(line)}</p>`);
  });
  closeList();
  if (inCode) html.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`);
  return html.join("\n");
}

function downloadText(value: string, filename: string, type = "text/plain;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([value], { type }));
  const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.click(); window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function MarkdownWorkbench({ locale }: { locale: Locale }) {
  const [markdown, setMarkdown] = useState(({ tr: "## Gizlilik odaklı araçlar\n\n**ByteQuant**, veriyi tarayıcıda işler.\n\n- Sunucuya aktarım yok\n- Üyelik yok\n- Açıklanabilir sonuç\n\n[ByteQuant'ı aç](https://bytequant.org)", en: "## Privacy-first tools\n\n**ByteQuant** processes data in the browser.\n\n- No server transfer\n- No account\n- Explainable output\n\n[Open ByteQuant](https://bytequant.org)", de: "## Werkzeuge mit Datenschutz\n\n**ByteQuant** verarbeitet Daten im Browser.\n\n- Keine Übermittlung der Eingabe\n- Kein Konto erforderlich\n- Nachvollziehbare Ergebnisse\n\n[ByteQuant öffnen](https://bytequant.org/de/)", zh: "## 注重隐私的工具\n\n**ByteQuant** 在浏览器中处理数据。\n\n- 无需上传输入内容\n- 无需账号\n- 结果可解释\n\n[打开 ByteQuant](https://bytequant.org/zh/)" })[locale]);
  const html = useMemo(() => markdownToHtml(markdown.slice(0, 50000)), [markdown]);
  const [notice, setNotice] = useState<ToolNoticeData | null>(null);
  async function copyHtml() {
    try { await navigator.clipboard.writeText(html); setNotice({ kind: "success", text: ({ tr: "HTML panoya kopyalandı.", en: "HTML copied to the clipboard.", de: "HTML in die Zwischenablage kopiert.", zh: "HTML 已复制到剪贴板。" })[locale] }); }
    catch { setNotice({ kind: "error", text: ({ tr: "Tarayıcı pano izni vermedi.", en: "The browser denied clipboard access.", de: "Der Browser hat den Zugriff auf die Zwischenablage verweigert.", zh: "浏览器拒绝访问剪贴板。" })[locale] }); }
  }
  return (
    <WorkbenchFrame locale={locale} onDemo={() => { setMarkdown(({ tr: "## Gizlilik odaklı araçlar\n\n**ByteQuant**, veriyi tarayıcıda işler.\n\n- Sunucuya aktarım yok\n- Üyelik yok\n- Açıklanabilir sonuç\n\n[ByteQuant'ı aç](https://bytequant.org)", en: "## Privacy-first tools\n\n**ByteQuant** processes data in the browser.\n\n- No server transfer\n- No account\n- Explainable output\n\n[Open ByteQuant](https://bytequant.org)", de: "## Werkzeuge mit Datenschutz\n\n**ByteQuant** verarbeitet Daten im Browser.\n\n- Keine Übermittlung der Eingabe\n- Kein Konto erforderlich\n- Nachvollziehbare Ergebnisse\n\n[ByteQuant öffnen](https://bytequant.org/de/)", zh: "## 注重隐私的工具\n\n**ByteQuant** 在浏览器中处理数据。\n\n- 无需上传输入内容\n- 无需账号\n- 结果可解释\n\n[打开 ByteQuant](https://bytequant.org/zh/)" })[locale]); setNotice({ kind: "info", text: ({ tr: "Markdown örneği yüklendi.", en: "Markdown example loaded.", de: "Markdown-Beispiel geladen.", zh: "已载入 Markdown 示例。" })[locale] }); }} onClear={() => { setMarkdown(""); setNotice(null); }}>
      <div className="markdown-grid"><label className="field-label"><span>Markdown</span><textarea rows={22} maxLength={50000} value={markdown} onChange={(event) => { setMarkdown(event.target.value); setNotice(null); }} spellCheck="false" /><small className="field-counter">{markdown.length.toLocaleString(({ tr: "tr-TR", en: "en-US", de: "de-DE", zh: "zh-CN" })[locale])} / 50.000</small></label><div className="markdown-results"><div className="markdown-preview"><div className="result-header"><span>{({ tr: "Canlı önizleme", en: "Live preview", de: "Live-Vorschau", zh: "实时预览" })[locale]}</span></div><article dangerouslySetInnerHTML={{ __html: html }} /></div><div className="html-code-panel"><div className="result-header"><span>HTML</span><div className="output-actions"><button type="button" onClick={copyHtml} disabled={!html}>{({ tr: "Kopyala", en: "Copy", de: "Kopieren", zh: "复制" })[locale]}</button><button type="button" onClick={() => downloadText(html, "bytequant-markdown.html", "text/html;charset=utf-8")} disabled={!html}>{({ tr: "İndir", en: "Download", de: "Herunterladen", zh: "下载" })[locale]}</button></div></div><pre data-agent-output data-ready={html ? "true" : "false"}>{html || (({ tr: "HTML burada görünecek.", en: "HTML will appear here.", de: "Hier erscheint das HTML.", zh: "HTML 将显示在这里。" })[locale])}</pre><ToolNotice notice={notice} locale={locale} /></div></div></div>
    </WorkbenchFrame>
  );
}

const subscribeToClock = () => () => {};
const timestampCopy = {
  tr: { tag: "tr-TR", date: "Tarih", local: "Yerel tarih", calendar: "Yerel tarih ve saat", epoch: "Unix zaman damgası", choose: "Girdi birimi", auto: "Otomatik (tahmin)", estimated: "Tahmin edilen birim", seconds: "Saniye", milliseconds: "Milisaniye", outputs: "Dönüşüm çıktıları", copy: "Kopyala", download: "İndir", zone: "Tarayıcı saat dilimi", wrong: "Geçerli bir ondalık Unix değeri girin. Birimi biliyorsanız elle seçin.", copied: "Dönüşüm sonucu kopyalandı.", denied: "Tarayıcı pano izni vermedi.", loaded: "Tarih örneği yüklendi.", hint: "Otomatik mod birimi sayının büyüklüğünden tahmin eder. Örneğin 1000 ms için Milisaniye'yi seçin." },
  en: { tag: "en-US", date: "Date", local: "Local date", calendar: "Local date and time", epoch: "Unix timestamp", choose: "Input unit", auto: "Auto (estimate)", estimated: "Estimated unit", seconds: "Seconds", milliseconds: "Milliseconds", outputs: "Conversion outputs", copy: "Copy", download: "Download", zone: "Browser time zone", wrong: "Enter a valid decimal Unix timestamp. Select the unit if you know it.", copied: "Conversion result copied.", denied: "The browser denied clipboard access.", loaded: "Date example loaded.", hint: "Auto estimates the unit from the magnitude. For 1000 ms, select Milliseconds." },
  de: { tag: "de-DE", date: "Datum", local: "Ortsdatum", calendar: "Lokales Datum und Uhrzeit", epoch: "Unix-Zeitstempel", choose: "Eingabeeinheit", auto: "Automatisch (Schätzung)", estimated: "Geschätzte Einheit", seconds: "Sekunden", milliseconds: "Millisekunden", outputs: "Konvertierungsergebnisse", copy: "Kopieren", download: "Herunterladen", zone: "Zeitzone des Browsers", wrong: "Geben Sie einen gültigen dezimalen Unix-Zeitstempel ein. Wählen Sie die Einheit, wenn Sie sie kennen.", copied: "Ergebnis kopiert.", denied: "Der Browser hat den Zugriff auf die Zwischenablage verweigert.", loaded: "Datumsbeispiel geladen.", hint: "Die Automatik schätzt die Einheit anhand des Betrags. Wählen Sie für 1000 ms die Einheit Millisekunden." },
  zh: { tag: "zh-CN", date: "日期", local: "本地日期", calendar: "本地日期和时间", epoch: "Unix 时间戳", choose: "输入单位", auto: "自动（估算）", estimated: "估算单位", seconds: "秒", milliseconds: "毫秒", outputs: "转换结果", copy: "复制", download: "下载", zone: "浏览器时区", wrong: "请输入有效的十进制 Unix 时间戳。如果知道单位，请手动选择。", copied: "已复制转换结果。", denied: "浏览器拒绝了剪贴板访问。", loaded: "已加载日期示例。", hint: "自动模式根据数值大小估算单位。例如，转换 1000 毫秒时请选择「毫秒」。" },
} satisfies Record<Locale, Record<string, string>>;

function TimestampWorkbench({ locale }: { locale: Locale }) {
  const t = timestampCopy[locale];
  const ready = useSyncExternalStore(subscribeToClock, () => true, () => false);
  const [epoch, setEpoch] = useState("1767225600");
  const [unit, setUnit] = useState<TimestampMode>("auto");
  const [calendar, setCalendar] = useState("2026-01-01T00:00");
  const [notice, setNotice] = useState<ToolNoticeData | null>(null);
  const epochResult = useMemo(() => parseUnixTimestamp(epoch, unit), [epoch, unit]);
  const invalidEpoch = Boolean(epoch.trim() && !epochResult);
  const calendarResult = useMemo(() => ready ? parseLocalDate(calendar) : null, [calendar,ready]);
  const invalidCalendar = ready && !!calendar && !calendarResult;
  const action = (tr:string,en:string,de:string,zh:string) => ({tr,en,de,zh})[locale];
  function setInstant(date: Date) {
    setEpoch(String(date.getTime()));
    setUnit("milliseconds");
    setNotice(null);
  }
  const report = [
    epochResult ? `Unix (${t[epochResult.unit]}) → ISO: ${epochResult.date.toISOString()}\nUnix → ${t.local}: ${epochResult.date.toLocaleString(t.tag)}` : "",
    calendarResult ? `${t.date} → Unix: ${Math.floor(calendarResult.getTime() / 1000)} s / ${calendarResult.getTime()} ms\n${t.date} → ISO: ${calendarResult.toISOString()}` : "",
  ].filter(Boolean).join("\n\n");
  async function copyReport() {
    try { await navigator.clipboard.writeText(report); setNotice({ kind: "success", text: t.copied }); }
    catch { setNotice({ kind: "error", text: t.denied }); }
  }
  return (
    <WorkbenchFrame locale={locale} onDemo={() => { setEpoch("1767225600"); setUnit("auto"); setCalendar("2026-01-01T00:00"); setNotice({ kind: "info", text: t.loaded }); }} onClear={() => { setEpoch(""); setUnit("auto"); setCalendar(""); setNotice(null); }}>
      <div className="result-header converter-actions-header"><span>{t.outputs}</span><div className="output-actions"><button type="button" onClick={copyReport} disabled={!report || invalidEpoch || invalidCalendar}>{t.copy}</button><button type="button" onClick={() => downloadText(report, "bytequant-timestamp.txt")} disabled={!report || invalidEpoch || invalidCalendar}>{t.download}</button></div></div>
      <div className="converter-grid">
        <section>
          <span className="kicker">Unix → {t.date}</span>
          <label className="field-label"><span>{t.epoch}</span><input inputMode="decimal" value={epoch} aria-invalid={invalidEpoch} aria-describedby={invalidEpoch ? "timestamp-unit-hint timestamp-input-error" : "timestamp-unit-hint"} onChange={(event) => { setEpoch(event.target.value); setNotice(null); }} /></label>
          <label className="field-label"><span>{t.choose}</span><select value={unit} aria-describedby="timestamp-unit-hint" onChange={(event) => { setUnit(event.target.value as TimestampMode); setNotice(null); }}>
            <option value="auto">{t.auto}</option><option value="seconds">{t.seconds}</option><option value="milliseconds">{t.milliseconds}</option>
          </select></label>
          <div className="inline-tool-actions">
            <button type="button" onClick={() => setInstant(new Date())}>{action("Şu an","Now","Jetzt","现在")}</button>
            <button type="button" disabled={!ready || !epochResult || !sameLocalInstant(epochResult.date)}
              onClick={() => { if (epochResult) setCalendar(localDateField(epochResult.date)); setNotice(null); }}>
              {action("Takvime aktar","Use in calendar","In Kalender übernehmen","填入日历")}
            </button>
          </div>
          <p className="privacy-hint" id="timestamp-unit-hint">{t.hint}</p>
          {epochResult && <div className="conversion-card">
            <div><small>{unit === "auto" ? t.estimated : t.choose}</small><strong>{t[epochResult.unit]}</strong></div>
            <div><small>UTC / ISO 8601</small><code>{epochResult.date.toISOString()}</code></div>
            <div><small>{t.local}</small><code>{ready && epochResult.date.toLocaleString(t.tag, { dateStyle: "full", timeStyle: "long" })}</code></div>
          </div>}
          {invalidEpoch && <div id="timestamp-input-error"><ToolNotice locale={locale} notice={{ kind: "error", text: t.wrong }} /></div>}
        </section>
        <section>
          <span className="kicker">{t.date} → Unix</span>
          <label className="field-label"><span>{t.calendar}</span><input type="datetime-local" step="0.001" aria-invalid={invalidCalendar} value={calendar} onChange={(event) => { setCalendar(event.target.value); setNotice(null); }} /></label>
          <div className="inline-tool-actions">
            <button type="button" disabled={!calendarResult} onClick={() => { if (calendarResult) setInstant(calendarResult); }}>
              {action("Unix alanına aktar","Use as Unix input","Als Unix-Eingabe verwenden","填入 Unix 时间戳")}
            </button>
          </div>
          {invalidCalendar && <p role="alert">{action("Yerel saati ve yaz saati geçişini kontrol edin.","Check local time and daylight saving changes.","Ortszeit und Zeitumstellung prüfen.","请检查当地时间和夏令时切换。")}</p>}
          {calendarResult && <div className="conversion-card">
            <div><small>Unix ({t.seconds})</small><code>{Math.floor(calendarResult.getTime() / 1000)}</code></div>
            <div><small>Unix ({t.milliseconds})</small><code>{calendarResult.getTime()}</code></div>
            <div><small>UTC / ISO 8601</small><code>{calendarResult.toISOString()}</code></div>
          </div>}
          <p className="privacy-hint">{t.zone}: {ready && Intl.DateTimeFormat().resolvedOptions().timeZone}</p>
        </section>
      </div>
      <ToolOperationStatus locale={locale} state={invalidEpoch || invalidCalendar ? "error" : report ? "complete" : "ready"} />
      <ToolNotice notice={notice} locale={locale} />
    </WorkbenchFrame>
  );
}

function clamp(value: number, min = 0, max = 255) { return Math.min(max, Math.max(min, value)); }
function rgbToHex(rgb: Rgb) { return `#${[rgb.r, rgb.g, rgb.b].map((value) => Math.round(clamp(value)).toString(16).padStart(2, "0")).join("")}`.toUpperCase(); }
function rgbToHsl({ r, g, b }: Rgb) {
  const nr = r / 255; const ng = g / 255; const nb = b / 255; const max = Math.max(nr, ng, nb); const min = Math.min(nr, ng, nb); const delta = max - min;
  let h = 0; const l = (max + min) / 2; const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
  if (delta) { if (max === nr) h = 60 * (((ng - nb) / delta) % 6); else if (max === ng) h = 60 * ((nb - nr) / delta + 2); else h = 60 * ((nr - ng) / delta + 4); }
  if (h < 0) h += 360;
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}
function hslToRgb(h: number, s: number, l: number): Rgb {
  const hue = ((h % 360) + 360) % 360; const sat = clamp(s, 0, 100) / 100; const light = clamp(l, 0, 100) / 100; const c = (1 - Math.abs(2 * light - 1)) * sat; const x = c * (1 - Math.abs((hue / 60) % 2 - 1)); const m = light - c / 2;
  const values = hue < 60 ? [c, x, 0] : hue < 120 ? [x, c, 0] : hue < 180 ? [0, c, x] : hue < 240 ? [0, x, c] : hue < 300 ? [x, 0, c] : [c, 0, x];
  return { r: Math.round((values[0] + m) * 255), g: Math.round((values[1] + m) * 255), b: Math.round((values[2] + m) * 255) };
}
function parseColor(value: string): Rgb | null {
  const input = value.trim();
  const hex = input.match(/^#?([\da-f]{3}|[\da-f]{6})$/i);
  if (hex) { const full = hex[1].length === 3 ? hex[1].split("").map((char) => char + char).join("") : hex[1]; return { r: parseInt(full.slice(0, 2), 16), g: parseInt(full.slice(2, 4), 16), b: parseInt(full.slice(4, 6), 16) }; }
  const rgb = input.match(/^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)(?:\s*,[^)]+)?\)$/i);
  if (rgb) {
    const values = rgb.slice(1, 4).map(Number);
    return values.every((channel) => channel >= 0 && channel <= 255) ? { r: values[0], g: values[1], b: values[2] } : null;
  }
  const hsl = input.match(/^hsla?\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)%\s*,\s*(\d+(?:\.\d+)?)%(?:\s*,[^)]+)?\)$/i);
  return hsl && Number(hsl[2]) <= 100 && Number(hsl[3]) <= 100 ? hslToRgb(Number(hsl[1]), Number(hsl[2]), Number(hsl[3])) : null;
}

function ColorWorkbench({ locale }: { locale: Locale }) {
  const [value, setValue] = useState("#4F46E5");
  const [rgb, setRgb] = useState<Rgb>({ r: 79, g: 70, b: 229 });
  const [notice, setNotice] = useState<ToolNoticeData | null>(null);
  const hex = rgbToHex(rgb); const hsl = rgbToHsl(rgb); const rgbText = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`; const hslText = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
  const report = `HEX: ${hex}\nRGB: ${rgbText}\nHSL: ${hslText}`;
  function update(input: string) { setValue(input); const parsed = parseColor(input); if (parsed) { setRgb(parsed); setNotice(null); } else setNotice({ kind: "error", text: ({ tr: "HEX, rgb(r,g,b) veya hsl(h,s%,l%) biçimi kullanın.", en: "Use HEX, rgb(r,g,b), or hsl(h,s%,l%) format.", de: "HEX, rgb(r,g,b) oder hsl(h,s%,l%) eingeben.", zh: "请输入 HEX、rgb(r,g,b) 或 hsl(h,s%,l%) 格式的颜色。" })[locale] }); }
  async function copy(text: string) {
    try { await navigator.clipboard.writeText(text); setNotice({ kind: "success", text: ({ tr: `${text} kopyalandı.`, en: `${text} copied.`, de: `${text} kopiert.`, zh: `已复制 ${text}。` })[locale] }); }
    catch { setNotice({ kind: "error", text: ({ tr: "Tarayıcı pano izni vermedi.", en: "The browser denied clipboard access.", de: "Der Browser hat den Zugriff auf die Zwischenablage verweigert.", zh: "浏览器拒绝访问剪贴板。" })[locale] }); }
  }
  return (
    <WorkbenchFrame locale={locale} onDemo={() => update("#4F46E5")} onClear={() => update("#000000")}>
      <div className="result-header converter-actions-header"><span>{({ tr: "Renk çıktıları", en: "Color outputs", de: "Farbwerte", zh: "颜色值" })[locale]}</span><div className="output-actions"><button type="button" onClick={() => copy(report)}>{({ tr: "Tümünü kopyala", en: "Copy all", de: "Alle kopieren", zh: "全部复制" })[locale]}</button><button type="button" onClick={() => downloadText(report, "bytequant-color.txt")}>{({ tr: "İndir", en: "Download", de: "Herunterladen", zh: "下载" })[locale]}</button></div></div>
      <div className="color-workbench"><div className="color-controls"><label className="field-label color-picker-field"><span>{({ tr: "Renk seçici", en: "Color picker", de: "Farbwähler", zh: "拾色器" })[locale]}</span><input type="color" value={hex} onChange={(event) => update(event.target.value)} /></label><label className="field-label"><span>{({ tr: "Renk değeri", en: "Color value", de: "Farbwert", zh: "颜色值" })[locale]}</span><input value={value} onChange={(event) => update(event.target.value)} placeholder="#4F46E5 · rgb(79,70,229) · hsl(243,75%,59%)" /></label><ToolNotice notice={notice} locale={locale} /></div><div className="color-swatch" style={{ backgroundColor: hex }}><span style={{ color: hsl.l > 60 ? "#111827" : "#ffffff" }}>{hex}</span></div><div className="color-values">{[["HEX", hex], ["RGB", rgbText], ["HSL", hslText]].map(([label, text]) => <button type="button" key={label} onClick={() => copy(text)}><small>{label}</small><code>{text}</code><span>{({ tr: "Kopyala", en: "Copy", de: "Kopieren", zh: "复制" })[locale]}</span></button>)}</div></div>
    </WorkbenchFrame>
  );
}

function QrWorkbench({ locale }: { locale: Locale }) {
  const [input, setInput] = useState("https://bytequant.org");
  const [png, setPng] = useState("");
  const [svg, setSvg] = useState("");
  const [notice, setNotice] = useState<ToolNoticeData | null>(null);
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      if (!input.trim()) { setPng(""); setSvg(""); return; }
      try {
        const [nextPng, nextSvg] = await Promise.all([
          QRCode.toDataURL(input.slice(0, 2000), { width: 640, margin: 2, errorCorrectionLevel: "M", color: { dark: "#102019", light: "#ffffff" } }),
          QRCode.toString(input.slice(0, 2000), { type: "svg", width: 640, margin: 2, errorCorrectionLevel: "M", color: { dark: "#102019", light: "#ffffff" } }),
        ]);
        if (active) { setPng(nextPng); setSvg(nextSvg); setNotice(null); }
      } catch (reason) { if (active) { setNotice({ kind: "error", text: (({ tr: "QR kod oluşturulamadı: ", en: "Could not generate the QR code: ", de: "QR-Code konnte nicht erzeugt werden. ", zh: "无法生成二维码。" })[locale]) + (reason instanceof Error ? reason.message : String(reason)) }); setPng(""); setSvg(""); } }
    }, 180);
    return () => { active = false; window.clearTimeout(timer); };
  }, [input, locale]);
  function download(url: string, filename: string) {
    try { const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.click(); setNotice({ kind: "success", text: ({ tr: `${filename} indirildi.`, en: `${filename} downloaded.`, de: `${filename} heruntergeladen.`, zh: `已下载 ${filename}。` })[locale] }); }
    catch { setNotice({ kind: "error", text: ({ tr: "Dosya indirilemedi. Tarayıcı izinlerini kontrol edin.", en: "The file could not be downloaded. Check browser permissions.", de: "Download fehlgeschlagen. Prüfen Sie die Browserberechtigungen.", zh: "下载失败，请检查浏览器权限。" })[locale] }); }
  }
  return (
    <WorkbenchFrame locale={locale} onDemo={() => { setInput("https://bytequant.org"); setNotice({ kind: "info", text: ({ tr: "Örnek URL yüklendi.", en: "Example URL loaded.", de: "Beispieladresse geladen.", zh: "已载入示例网址。" })[locale] }); }} onClear={() => { setInput(""); setNotice(null); }}>
      <div className="qr-grid"><div><label className="field-label"><span>{({ tr: "Metin veya URL", en: "Text or URL", de: "Text oder URL", zh: "文字或网址" })[locale]}</span><textarea rows={10} maxLength={2000} value={input} onChange={(event) => { setInput(event.target.value); setNotice(null); }} /></label><p className="privacy-hint">{({ tr: `${input.length}/2.000 karakter · İçerik QR servisine gönderilmez.`, en: `${input.length}/2,000 characters · Content is not sent to a QR service.`, de: `${input.length}/2.000 Zeichen · Kein Versand an einen QR-Dienst.`, zh: `${input.length}/2,000 个字符 · 内容不会发送到二维码服务。` })[locale]}</p><ToolNotice notice={notice} locale={locale} /></div><div className="qr-result"><div className="result-header"><span>{({ tr: "QR çıktısı", en: "QR output", de: "QR-Code", zh: "二维码" })[locale]}</span><div className="output-actions"><button type="button" disabled={!png} onClick={() => download(png, "bytequant-qr.png")}>PNG {({ tr: "indir", en: "download", de: "herunterladen", zh: "下载" })[locale]}</button><button type="button" disabled={!svg} onClick={() => download(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, "bytequant-qr.svg")}>SVG {({ tr: "indir", en: "download", de: "herunterladen", zh: "下载" })[locale]}</button></div></div><div className="qr-canvas">{png ? <img src={png} alt={({ tr: "Üretilen QR kod", en: "Generated QR code", de: "Erzeugter QR-Code", zh: "生成的二维码" })[locale]} /> : <span>{({ tr: "QR kod burada görünecek.", en: "The QR code will appear here.", de: "Hier erscheint der QR-Code.", zh: "二维码将显示在这里。" })[locale]}</span>}</div><p>{({ tr: "Paylaşmadan veya basmadan önce kodu farklı bir cihazla test edin.", en: "Test the code with a different device before sharing or printing.", de: "Vor dem Teilen oder Drucken mit einem anderen Gerät testen.", zh: "分享或打印前，请用另一台设备扫码测试。" })[locale]}</p></div></div>
    </WorkbenchFrame>
  );
}

function readAscii(view: DataView, offset: number, length: number) {
  let value = ""; for (let index = 0; index < length && offset + index < view.byteLength; index += 1) { const code = view.getUint8(offset + index); if (!code) break; value += String.fromCharCode(code); } return value.trim();
}
function parseTiff(view: DataView, start: number): MetadataItem[] {
  if (start + 8 > view.byteLength) return [];
  const little = view.getUint16(start) === 0x4949; if (!little && view.getUint16(start) !== 0x4d4d) return [];
  const u16 = (offset: number) => view.getUint16(offset, little); const u32 = (offset: number) => view.getUint32(offset, little);
  if (u16(start + 2) !== 42) return [];
  const output: MetadataItem[] = []; const visited = new Set<number>();
  const typeSize: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
  const labels: Record<number, string> = { 0x010f: "Camera make", 0x0110: "Camera model", 0x0112: "Orientation", 0x0131: "Software", 0x0132: "Modified date", 0x829a: "Exposure", 0x829d: "F-number", 0x9003: "Captured date", 0x9004: "Digitized date", 0xa002: "Pixel width", 0xa003: "Pixel height", 0xa434: "Lens model" };
  function valueAt(entry: number, type: number, count: number) {
    const size = (typeSize[type] ?? 1) * count; const data = size <= 4 ? entry + 8 : start + u32(entry + 8); if (data < 0 || data + size > view.byteLength) return "";
    if (type === 2) return readAscii(view, data, count);
    if (type === 3) return Array.from({ length: count }, (_, index) => u16(data + index * 2)).join(", ");
    if (type === 4) return Array.from({ length: count }, (_, index) => u32(data + index * 4)).join(", ");
    if (type === 5) return Array.from({ length: count }, (_, index) => { const denominator = u32(data + index * 8 + 4); return denominator ? (u32(data + index * 8) / denominator).toFixed(4).replace(/0+$/, "").replace(/\.$/, "") : "0"; }).join(", ");
    return "";
  }
  function parseIfd(relativeOffset: number, gps = false) {
    const offset = start + relativeOffset; if (visited.has(offset) || offset + 2 > view.byteLength) return; visited.add(offset); const count = u16(offset); if (count > 512 || offset + 2 + count * 12 > view.byteLength) return;
    const gpsValues: Record<number, string> = {};
    for (let index = 0; index < count; index += 1) {
      const entry = offset + 2 + index * 12; const tag = u16(entry); const type = u16(entry + 2); const itemCount = u32(entry + 4);
      if ((tag === 0x8769 || tag === 0x8825) && type === 4) { parseIfd(u32(entry + 8), tag === 0x8825); continue; }
      const value = valueAt(entry, type, itemCount); if (!value) continue;
      if (gps) gpsValues[tag] = value; else if (labels[tag]) output.push({ label: labels[tag], value });
    }
    if (gps) {
      const toDecimal = (numbers: string, ref: string) => { const parts = numbers.split(",").map(Number); const decimal = (parts[0] ?? 0) + (parts[1] ?? 0) / 60 + (parts[2] ?? 0) / 3600; return ["S", "W"].includes(ref) ? -decimal : decimal; };
      if (gpsValues[2] && gpsValues[4]) output.push({ label: "GPS coordinates", value: `${toDecimal(gpsValues[2], gpsValues[1]).toFixed(6)}, ${toDecimal(gpsValues[4], gpsValues[3]).toFixed(6)}` });
      else output.push({ label: "GPS metadata", value: "Present" });
    }
  }
  parseIfd(u32(start + 4)); return output;
}
function inspectImageMetadata(buffer: ArrayBuffer): MetadataItem[] {
  const view = new DataView(buffer); const output: MetadataItem[] = [];
  if (view.byteLength > 4 && view.getUint16(0) === 0xffd8) {
    let offset = 2;
    while (offset + 4 <= view.byteLength) {
      if (view.getUint8(offset) !== 0xff) { offset += 1; continue; }
      const marker = view.getUint8(offset + 1); if (marker === 0xda || marker === 0xd9) break; const length = view.getUint16(offset + 2); if (length < 2 || offset + 2 + length > view.byteLength) break;
      const dataStart = offset + 4;
      if (marker === 0xe1 && readAscii(view, dataStart, 6).startsWith("Exif")) output.push(...parseTiff(view, dataStart + 6));
      if (marker === 0xed) output.push({ label: "IPTC metadata", value: "Present" });
      if (marker === 0xfe) output.push({ label: "JPEG comment", value: readAscii(view, dataStart, length - 2) || "Present" });
      offset += length + 2;
    }
  } else if (view.byteLength > 8 && view.getUint32(0) === 0x89504e47) {
    let offset = 8;
    while (offset + 12 <= view.byteLength) {
      const length = view.getUint32(offset); const type = readAscii(view, offset + 4, 4); const data = offset + 8; if (data + length + 4 > view.byteLength) break;
      if (type === "tEXt") { const text = readAscii(view, data, length); const split = text.indexOf("\0"); output.push({ label: split >= 0 ? text.slice(0, split) : "PNG text", value: split >= 0 ? text.slice(split + 1) : text }); }
      if (type === "iTXt" || type === "zTXt") output.push({ label: `PNG ${type} metadata`, value: readAscii(view, data, Math.min(length, 100)) || "Present" });
      if (type === "eXIf") output.push(...parseTiff(view, data));
      offset = data + length + 4; if (type === "IEND") break;
    }
  }
  return output;
}

async function imageBitmapFromFile(file: File) {
  if ("createImageBitmap" in window) return createImageBitmap(file, { imageOrientation: "from-image" });
  const url = URL.createObjectURL(file);
  try { return await new Promise<HTMLImageElement>((resolve, reject) => { const image = new Image(); image.onload = () => resolve(image); image.onerror = () => reject(new Error("Image could not be decoded")); image.src = url; }); }
  finally { URL.revokeObjectURL(url); }
}

function ExifWorkbench({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<File | null>(null); const [preview, setPreview] = useState(""); const [cleaned, setCleaned] = useState(""); const [metadata, setMetadata] = useState<MetadataItem[]>([]); const [dimensions, setDimensions] = useState(""); const [notice, setNotice] = useState<ToolNoticeData | null>(null); const [busy, setBusy] = useState(false);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); if (cleaned) URL.revokeObjectURL(cleaned); }, [preview, cleaned]);
  async function choose(next: File | null) {
    if (preview) URL.revokeObjectURL(preview); if (cleaned) URL.revokeObjectURL(cleaned); setPreview(""); setCleaned(""); setMetadata([]); setDimensions(""); setNotice(null); setFile(null);
    if (!next) return;
    if (!["image/jpeg", "image/png"].includes(next.type)) { setNotice({ kind: "error", text: ({ tr: "Yalnızca JPEG veya PNG seçin.", en: "Select a JPEG or PNG file.", de: "Bitte eine JPEG- oder PNG-Datei wählen.", zh: "请选择 JPEG 或 PNG 文件。" })[locale] }); return; }
    if (next.size > 25 * 1024 * 1024) { setNotice({ kind: "error", text: ({ tr: "Dosya 25 MB sınırını aşıyor.", en: "The file exceeds the 25 MB limit.", de: "Die Datei ist größer als 25 MB.", zh: "文件超过 25 MB。" })[locale] }); return; }
    try { const [buffer, bitmap] = await Promise.all([next.arrayBuffer(), imageBitmapFromFile(next)]); setMetadata(inspectImageMetadata(buffer)); setDimensions(`${bitmap.width} × ${bitmap.height}`); if ("close" in bitmap && typeof bitmap.close === "function") bitmap.close(); setPreview(URL.createObjectURL(next)); setFile(next); }
    catch (reason) { setNotice({ kind: "error", text: (({ tr: "Görsel okunamadı: ", en: "Could not read the image: ", de: "Bild konnte nicht gelesen werden. ", zh: "无法读取图片。" })[locale]) + (reason instanceof Error ? reason.message : String(reason)) }); }
  }
  async function clean() {
    if (!file) return; setBusy(true); setNotice(null);
    try {
      const bitmap = await imageBitmapFromFile(file); if (bitmap.width * bitmap.height > 40000000) throw new Error(({ tr: "Görsel 40 megapiksel sınırını aşıyor.", en: "The image exceeds the 40-megapixel limit.", de: "Das Bild hat mehr als 40 Megapixel.", zh: "图片超过 4,000 万像素。" })[locale]);
      const canvas = document.createElement("canvas"); canvas.width = bitmap.width; canvas.height = bitmap.height; const context = canvas.getContext("2d"); if (!context) throw new Error("Canvas is unavailable"); context.drawImage(bitmap, 0, 0); if ("close" in bitmap && typeof bitmap.close === "function") bitmap.close();
      const type = file.type === "image/png" ? "image/png" : "image/jpeg"; const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error("Encoding failed")), type, type === "image/jpeg" ? 0.92 : undefined)); if (cleaned) URL.revokeObjectURL(cleaned); setCleaned(URL.createObjectURL(blob)); setNotice({ kind: "success", text: ({ tr: `Temiz kopya hazır: ${(blob.size / 1024).toFixed(1)} KB. Yeniden kodlama metadata alanlarını kaldırdı.`, en: `Clean copy ready: ${(blob.size / 1024).toFixed(1)} KB. Re-encoding removed metadata fields.`, de: `Bereinigte Kopie mit ${(blob.size / 1024).toFixed(1)} KB erstellt. Die Metadaten wurden beim Neukodieren entfernt.`, zh: `已生成清理后的副本，大小为 ${(blob.size / 1024).toFixed(1)} KB。重新编码已移除元数据字段。` })[locale] });
    } catch (reason) { setNotice({ kind: "error", text: (({ tr: "Temizleme tamamlanamadı: ", en: "Cleaning failed: ", de: "Bereinigung fehlgeschlagen. ", zh: "清理失败。" })[locale]) + (reason instanceof Error ? reason.message : String(reason)) }); }
    finally { setBusy(false); }
  }
  async function loadDemo() {
    try {
      const canvas = document.createElement("canvas"); canvas.width = 720; canvas.height = 420;
      const context = canvas.getContext("2d"); if (!context) throw new Error("Canvas is unavailable");
      const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height); gradient.addColorStop(0, "#102019"); gradient.addColorStop(1, "#48a18b"); context.fillStyle = gradient; context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = "#ffffff"; context.font = "700 44px sans-serif"; context.fillText("ByteQuant", 52, 190); context.font = "24px sans-serif"; context.fillText(({ tr: "Yerel görsel gizliliği demosu", en: "Local image privacy demo", de: "Lokales Beispiel zum Bilddatenschutz", zh: "本地图片隐私示例" })[locale], 52, 235);
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error("Encoding failed")), "image/png"));
      await choose(new File([blob], "bytequant-exif-demo.png", { type: "image/png", lastModified: Date.now() }));
      setNotice({ kind: "info", text: ({ tr: "Yerel demo PNG yüklendi. Metadata taramasını ve temiz kopya akışını deneyebilirsiniz.", en: "A local demo PNG is loaded. You can test metadata inspection and clean-copy output.", de: "Lokales PNG geladen. Prüfen Sie die Metadaten und erstellen Sie eine bereinigte Kopie.", zh: "已载入本地 PNG 示例，可检查元数据并生成清理后的副本。" })[locale] });
    } catch (reason) { setNotice({ kind: "error", text: (({ tr: "Demo oluşturulamadı: ", en: "Could not create the demo: ", de: "Beispiel konnte nicht erstellt werden. ", zh: "无法创建示例。" })[locale]) + (reason instanceof Error ? reason.message : String(reason)) }); }
  }
  async function copyMetadata() {
    try { await navigator.clipboard.writeText(metadata.map((item) => `${item.label}: ${item.value}`).join("\n")); setNotice({ kind: "success", text: ({ tr: "Metadata raporu kopyalandı.", en: "Metadata report copied.", de: "Metadatenbericht kopiert.", zh: "元数据报告已复制。" })[locale] }); }
    catch { setNotice({ kind: "error", text: ({ tr: "Tarayıcı pano izni vermedi.", en: "The browser denied clipboard access.", de: "Der Browser hat den Zugriff auf die Zwischenablage verweigert.", zh: "浏览器拒绝访问剪贴板。" })[locale] }); }
  }
  function download() { if (!cleaned || !file) return; const anchor = document.createElement("a"); anchor.href = cleaned; anchor.download = `${file.name.replace(/\.[^.]+$/, "")}-clean.${file.type === "image/png" ? "png" : "jpg"}`; anchor.click(); setNotice({ kind: "success", text: ({ tr: "Temiz görsel indirildi.", en: "Clean image downloaded.", de: "Bereinigtes Bild heruntergeladen.", zh: "已下载清理后的图片。" })[locale] }); }
  return (
    <WorkbenchFrame locale={locale} onDemo={loadDemo} onClear={() => choose(null)}>
      <div className="exif-grid"><div className="file-drop"><label><input type="file" accept="image/jpeg,image/png" onChange={(event) => choose(event.target.files?.[0] ?? null)} /><span>＋</span><strong>{({ tr: "JPEG veya PNG seçin", en: "Choose a JPEG or PNG", de: "JPEG oder PNG auswählen", zh: "选择 JPEG 或 PNG" })[locale]}</strong><small>{({ tr: "En fazla 25 MB · Dosya ağ üzerinden gönderilmez", en: "Up to 25 MB · The file is not sent over the network", de: "Bis 25 MB · Die Datei bleibt auf diesem Gerät.", zh: "最大 25 MB · 文件不会通过网络发送。" })[locale]}</small></label>{preview && <img src={preview} alt={({ tr: "Seçilen görsel önizlemesi", en: "Selected image preview", de: "Vorschau des gewählten Bildes", zh: "所选图片预览" })[locale]} />}</div><div className="metadata-panel"><div className="result-header"><span>{({ tr: "Bulunan metadata", en: "Detected metadata", de: "Erkannte Metadaten", zh: "检测到的元数据" })[locale]}{file && <small>{dimensions} · {(file.size / 1024).toFixed(1)} KB</small>}</span><div className="output-actions"><button type="button" disabled={!metadata.length} onClick={copyMetadata}>{({ tr: "Raporu kopyala", en: "Copy report", de: "Bericht kopieren", zh: "复制报告" })[locale]}</button><button type="button" disabled={!cleaned} onClick={download}>{({ tr: "Temiz görseli indir", en: "Download clean image", de: "Bereinigtes Bild herunterladen", zh: "下载清理后的图片" })[locale]}</button></div></div>{file ? metadata.length ? <dl>{metadata.map((item, index) => <div key={`${item.label}-${index}`}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl> : <p>{({ tr: "Okunabilir EXIF, GPS, IPTC veya PNG metin alanı bulunamadı. Temiz kopya yine de piksel verisinden yeniden oluşturulabilir.", en: "No readable EXIF, GPS, IPTC, or PNG text field was found. A clean copy can still be rebuilt from pixel data.", de: "Keine lesbaren EXIF-, GPS-, IPTC- oder PNG-Textfelder gefunden. Sie können trotzdem eine bereinigte Kopie erstellen.", zh: "未找到可读的 EXIF、GPS、IPTC 或 PNG 文本字段。仍可生成清理后的副本。" })[locale]}</p> : <p>{({ tr: "Dosya seçtiğinizde metadata burada listelenir.", en: "Metadata will be listed here after you choose a file.", de: "Nach der Dateiauswahl erscheinen hier die Metadaten.", zh: "选择文件后，元数据将列在这里。" })[locale]}</p>}<div className="exif-actions"><button type="button" className="primary-button" disabled={!file || busy} onClick={clean}>{busy ? (({ tr: "Temizleniyor…", en: "Cleaning…", de: "Bereinigung läuft …", zh: "清理中…" })[locale]) : (({ tr: "Temiz kopya oluştur", en: "Create clean copy", de: "Bereinigte Kopie erstellen", zh: "生成清理副本" })[locale])}</button></div><ToolNotice notice={notice} locale={locale} /><p className="privacy-hint">{({ tr: "Not: JPEG yeniden kodlama küçük kalite/boyut farkı oluşturabilir. Animasyonlu veya özel renk profilli dosyalar için profesyonel doğrulama yapın.", en: "Note: JPEG re-encoding can slightly change quality or size. Professionally verify animated or color-managed assets.", de: "Beim Neukodieren eines JPEG können sich Qualität und Größe leicht ändern. Animationen und Farbprofile gesondert prüfen.", zh: "重新编码 JPEG 可能略微改变画质或文件大小。请单独核对动画及色彩配置。" })[locale]}</p></div></div>
    </WorkbenchFrame>
  );
}

function formatDuration(seconds: number, locale: Locale) {
  if (!Number.isFinite(seconds) || seconds > 1e24) return { tr: "trilyonlarca yıl", en: "trillions of years", de: "Billionen Jahre", zh: "数万亿年" }[locale];
  const units = [{ value: 31557600, tr: "yıl", en: "years", de: "Jahre", zh: "年" }, { value: 86400, tr: "gün", en: "days", de: "Tage", zh: "天" }, { value: 3600, tr: "saat", en: "hours", de: "Stunden", zh: "小时" }, { value: 60, tr: "dakika", en: "minutes", de: "Minuten", zh: "分钟" }, { value: 1, tr: "saniye", en: "seconds", de: "Sekunden", zh: "秒" }]; const unit = units.find((item) => seconds >= item.value) ?? units.at(-1)!; const amount = Math.max(0.001, seconds / unit.value); return `${amount >= 100 ? amount.toExponential(1) : amount.toFixed(amount < 10 ? 1 : 0)} ${unit[locale]}`;
}
function analyzePassword(password: string, locale: Locale) {
  let pool = 0; if (/[a-z]/.test(password)) pool += 26; if (/[A-Z]/.test(password)) pool += 26; if (/\d/.test(password)) pool += 10; if (/[^\w\s]/.test(password)) pool += 33; if (/\s/.test(password)) pool += 1;
  let entropy = password.length && pool ? password.length * Math.log2(pool) : 0; const warnings: string[] = [];
  if (password.length < 12) { entropy -= 12; warnings.push(({ tr: "12 karakterden kısa.", en: "Shorter than 12 characters.", de: "Kürzer als 12 Zeichen.", zh: "少于 12 个字符。" })[locale]); }
  if (/(.)\1{2,}/.test(password)) { entropy -= 10; warnings.push(({ tr: "Tekrarlanan karakterler var.", en: "Contains repeated characters.", de: "Enthält wiederholte Zeichen.", zh: "存在重复字符。" })[locale]); }
  if (/1234|abcd|qwerty|password|parola|admin|letmein/i.test(password)) { entropy -= 24; warnings.push(({ tr: "Yaygın veya sıralı bir desen içeriyor.", en: "Contains a common or sequential pattern.", de: "Enthält ein häufiges Muster oder eine Zeichenfolge.", zh: "存在常见或连续字符模式。" })[locale]); }
  if (new Set(password).size < Math.max(4, password.length / 3)) { entropy -= 8; warnings.push(({ tr: "Karakter çeşitliliği düşük.", en: "Character variety is low.", de: "Wenig unterschiedliche Zeichen.", zh: "字符种类较少。" })[locale]); }
  entropy = Math.max(0, entropy); const score = !password ? 0 : entropy >= 100 ? 4 : entropy >= 75 ? 3 : entropy >= 50 ? 2 : entropy >= 28 ? 1 : 0; const labels = {
    tr: ["Çok zayıf", "Zayıf", "Orta", "Güçlü", "Çok güçlü"], en: ["Very weak", "Weak", "Moderate", "Strong", "Very strong"],
    de: ["Sehr schwach","Schwach","Mittel","Stark","Sehr stark"],
    zh: ["很弱","弱","一般","强","很强"]
  }[locale];
  return { pool, entropy, score, label: labels[score], warnings, seconds: entropy ? 2 ** Math.max(0, entropy - 1) / 1e10 : 0 };
}
function PasswordWorkbench({ locale }: { locale: Locale }) {
  const [password, setPassword] = useState(""); const [visible, setVisible] = useState(false); const [notice, setNotice] = useState<ToolNoticeData | null>(null); const analysis = useMemo(() => analyzePassword(password, locale), [password, locale]);
  const report = `${({ tr: "Güç", en: "Strength", de: "Stärke", zh: "强度" })[locale]}: ${analysis.label}\n${({ tr: "Uzunluk", en: "Length", de: "Länge", zh: "长度" })[locale]}: ${password.length}\n${({ tr: "Tahmini entropi", en: "Estimated entropy", de: "Geschätzte Entropie", zh: "估计熵值" })[locale]}: ${analysis.entropy.toFixed(1)} bit\n${({ tr: "Tahmini kırılma süresi", en: "Estimated crack time", de: "Geschätzte Zeit zum Erraten", zh: "估计猜中时间" })[locale]}: ${formatDuration(analysis.seconds, locale)}${analysis.warnings.length ? `\n${({ tr: "Uyarılar", en: "Warnings", de: "Warnungen", zh: "警告" })[locale]}:\n- ${analysis.warnings.join("\n- ")}` : ""}\n\n${({ tr: "Not: Rapor güvenlik tahminidir ve parolanın kendisini içermez.", en: "Note: This is a security estimate and does not include the password itself.", de: "Diese Schätzung enthält das Passwort selbst nicht.", zh: "此安全估算不包含密码本身。" })[locale]}`;
  async function copyReport() {
    try { await navigator.clipboard.writeText(report); setNotice({ kind: "success", text: ({ tr: "Parola değeri olmadan güvenlik raporu kopyalandı.", en: "Security report copied without the password value.", de: "Sicherheitsbericht ohne Passwort kopiert.", zh: "已复制安全报告，其中不含密码。" })[locale] }); }
    catch { setNotice({ kind: "error", text: ({ tr: "Tarayıcı pano izni vermedi.", en: "The browser denied clipboard access.", de: "Der Browser hat den Zugriff auf die Zwischenablage verweigert.", zh: "浏览器拒绝访问剪贴板。" })[locale] }); }
  }
  return (
    <WorkbenchFrame locale={locale} onDemo={() => { setPassword("Bq!Mavi-Kutup_2026_Uzun"); setNotice({ kind: "info", text: ({ tr: "Gerçek parola olmayan demo örneği yüklendi.", en: "A non-production demo password is loaded.", de: "Ein Beispielpasswort zum Testen wurde geladen.", zh: "已载入仅供演示的密码。" })[locale] }); }} onClear={() => { setPassword(""); setNotice(null); }}>
      <div className="password-workbench"><div><label className="field-label"><span>{({ tr: "Test edilecek parola", en: "Password to test", de: "Passwort zum Testen", zh: "待测密码" })[locale]}</span><div className="password-input-row"><input type={visible ? "text" : "password"} value={password} onChange={(event) => { setPassword(event.target.value); setNotice(null); }} autoComplete="new-password" spellCheck="false" /><button type="button" onClick={() => setVisible((value) => !value)}>{visible ? (({ tr: "Gizle", en: "Hide", de: "Ausblenden", zh: "隐藏" })[locale]) : (({ tr: "Göster", en: "Show", de: "Anzeigen", zh: "显示" })[locale])}</button></div></label><p className="privacy-hint">{({ tr: "Parola ağ isteğine, sızıntı servisine veya localStorage alanına gönderilmez.", en: "The password is not sent to the network, a breach service, or localStorage.", de: "Das Passwort wird weder über das Netz versendet noch an einen Prüfdienst übergeben oder im localStorage gespeichert.", zh: "密码不会通过网络发送，不会交给泄露查询服务，也不会写入 localStorage。" })[locale]}</p><ToolNotice notice={notice} locale={locale} /></div><div className="password-report"><div className="result-header"><span>{({ tr: "Güvenlik raporu", en: "Security report", de: "Sicherheitsbericht", zh: "安全报告" })[locale]}</span><div className="output-actions"><button type="button" onClick={copyReport} disabled={!password}>{({ tr: "Kopyala", en: "Copy", de: "Kopieren", zh: "复制" })[locale]}</button><button type="button" onClick={() => downloadText(report, "bytequant-password-report.txt")} disabled={!password}>{({ tr: "İndir", en: "Download", de: "Herunterladen", zh: "下载" })[locale]}</button></div></div><div className="strength-heading"><span>{({ tr: "Güç seviyesi", en: "Strength", de: "Stärke", zh: "强度" })[locale]}</span><strong>{analysis.label}</strong></div><div className="strength-meter" aria-label={analysis.label}><i style={{ width: `${password ? (analysis.score + 1) * 20 : 0}%` }} data-score={analysis.score} /></div><div className="metric-strip"><div><strong>{password.length}</strong><span>{({ tr: "Karakter", en: "Characters", de: "Zeichen", zh: "字符数" })[locale]}</span></div><div><strong>{analysis.entropy.toFixed(1)}</strong><span>{({ tr: "Tahmini bit entropi", en: "Estimated entropy bits", de: "Entropie in Bit (geschätzt)", zh: "估计熵值（比特）" })[locale]}</span></div><div><strong>{formatDuration(analysis.seconds, locale)}</strong><span>{({ tr: "10B tahmin/sn", en: "At 10B guesses/sec", de: "Bei 10 Mrd. Versuchen/s", zh: "按每秒 100 亿次估算" })[locale]}</span></div></div><ul className="password-checks"><li className={password.length >= 16 ? "pass" : ""}>✓ {({ tr: "16+ karakter", en: "16+ characters", de: "Mindestens 16 Zeichen", zh: "至少 16 个字符" })[locale]}</li><li className={analysis.pool >= 62 ? "pass" : ""}>✓ {({ tr: "Geniş karakter havuzu", en: "Broad character pool", de: "Viele verschiedene Zeichen", zh: "字符类型丰富" })[locale]}</li><li className={!analysis.warnings.length && password.length ? "pass" : ""}>✓ {({ tr: "Belirgin yaygın desen yok", en: "No obvious common pattern", de: "Kein offensichtliches Standardmuster", zh: "无明显常见模式" })[locale]}</li></ul>{analysis.warnings.length > 0 && <div className="password-warnings"><strong>{({ tr: "İyileştirme önerileri", en: "Improvement suggestions", de: "Verbesserungsvorschläge", zh: "改进建议" })[locale]}</strong><ul>{analysis.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul></div>}<p>{({ tr: "Kırılma süresi yalnızca matematiksel tahmindir; gerçek sonuç hash/KDF, saldırı yöntemi ve sızıntı durumuna bağlıdır.", en: "Crack time is a mathematical estimate; real outcomes depend on the hash/KDF, attack method, and breach exposure.", de: "Die Zeit ist ein mathematischer Schätzwert. Hashverfahren, Schlüsselableitung, Angriffsmethode und bekannte Datenlecks beeinflussen das Ergebnis.", zh: "猜中时间是数学估算，实际结果取决于哈希算法、密钥派生方法、攻击方式和泄露情况。" })[locale]}</p></div></div>
    </WorkbenchFrame>
  );
}

export function SpecializedWorkbench({ slug, locale }: { slug: string; locale: Locale }) {
  if (slug === "metin-farki-diff") return <DiffWorkbench locale={locale} />;
  if (slug === "markdown-onizleyici") return <MarkdownWorkbench locale={locale} />;
  if (slug === "unix-zaman-damgasi-donusturucu") return <TimestampWorkbench locale={locale} />;
  if (slug === "renk-donusturucu") return <ColorWorkbench locale={locale} />;
  if (slug === "qr-kod-olusturucu") return <QrWorkbench locale={locale} />;
  if (slug === "exif-meta-veri-temizleyici") return <ExifWorkbench locale={locale} />;
  return <PasswordWorkbench locale={locale} />;
}

"use client";

import { useId, useRef, useState } from "react";
import { inspectAtxHeadings, type HeadingIssue, type HeadingReport, type HeadingRow } from "../lib/heading-outline";
import type { Locale } from "../lib/site";
import "./HeadingOutlineWorkbench.css";

const copies = {
  "tr": {
    "title": "Markdown başlıklarını incele",
    "field": "Markdown metni",
    "help": "Başlık satırına # ile başlayıp boşluk bırakın.",
    "scope": "Satır başındaki # başlıklarını inceler; çitli kod bloklarını atlar. Altı çizili başlıkları okumaz ve erişilebilirlik denetiminin yerini tutmaz.",
    "run": "Başlıkları incele",
    "sample": "Örnek veri yükle",
    "clear": "Temizle",
    "outline": "Başlık sırası",
    "findings": "Bulgular",
    "idle": "Başlık sırasını görmek için incelemeyi başlatın.",
    "blank": "Önce Markdown metni girin.",
    "none": "Tanınan # başlığı yok. Örneğin “## Teslim” biçiminde bir başlık ekleyin.",
    "limit": "200.000 karakter veya 400 başlık sınırı aşıldı. Daha kısa bir bölüm girin.",
    "zero": "Bu kapsamda seviye atlaması, tekrar veya boş başlık bulunmadı.",
    "line": "Satır",
    "headings": "başlık",
    "issues": "bulgu",
    "empty": "Boş başlık",
    "jump": "Seviye atlaması",
    "repeat": "Yinelenen başlık",
    "first": "İlk geçtiği satır",
    "report": "Metin raporu",
    "copy": "Raporu kopyala",
    "copied": "Rapor kopyalandı.",
    "failed": "Kopyalama yapılamadı. Rapor metnini elle seçebilirsiniz.",
    "download": "Raporu indir",
    "demo": "# Kılavuz\n\n### Teslim\n## Kontrol\n## Kontrol"
  },
  "en": {
    "title": "Inspect Markdown headings",
    "field": "Markdown text",
    "help": "Start a heading line with # and a space.",
    "scope": "Checks headings marked with # at the start of a line and skips fenced code. It does not inspect underlined headings or replace an accessibility audit.",
    "run": "Inspect headings",
    "sample": "Load example",
    "clear": "Clear",
    "outline": "Heading order",
    "findings": "Findings",
    "idle": "Run the inspection to see the heading order.",
    "blank": "Enter Markdown text first.",
    "none": "No # headings were recognised. Add a heading such as “## Delivery”.",
    "limit": "The input exceeds 200,000 characters or 400 recognised headings. Enter a shorter section.",
    "zero": "No level jumps, duplicate headings or empty headings were detected within this scope.",
    "line": "Line",
    "headings": "headings",
    "issues": "findings",
    "empty": "Empty heading",
    "jump": "Level jump",
    "repeat": "Duplicate heading",
    "first": "First occurrence, line",
    "report": "Plain-text report",
    "copy": "Copy report",
    "copied": "Report copied.",
    "failed": "Copy failed. You can select the report text instead.",
    "download": "Download report",
    "demo": "# Guide\n\n### Delivery\n## Review\n## Review"
  },
  "de": {
    "title": "Markdown-Überschriften prüfen",
    "field": "Markdown-Text",
    "help": "Beginnen Sie Überschriften mit # und einem Leerzeichen.",
    "scope": "Prüft mit # markierte Zeilenüberschriften und überspringt abgegrenzte Codeblöcke. Unterstrichene Überschriften werden nicht geprüft. Der Test ersetzt keine Barrierefreiheitsprüfung.",
    "run": "Überschriften prüfen",
    "sample": "Beispiel laden",
    "clear": "Leeren",
    "outline": "Reihenfolge der Überschriften",
    "findings": "Befunde",
    "idle": "Starten Sie die Prüfung, um die Reihenfolge der Überschriften zu sehen.",
    "blank": "Geben Sie zuerst Markdown-Text ein.",
    "none": "Keine #-Überschriften erkannt. Fügen Sie etwa „## Versand“ als Überschrift hinzu.",
    "limit": "Die Eingabe überschreitet 200.000 Zeichen oder 400 Überschriften. Geben Sie einen kürzeren Abschnitt ein.",
    "zero": "In diesem Prüfumfang wurden keine Ebenensprünge, doppelten oder leeren Überschriften gefunden.",
    "line": "Zeile",
    "headings": "Überschriften",
    "issues": "Befunde",
    "empty": "Leere Überschrift",
    "jump": "Ebenensprung",
    "repeat": "Doppelte Überschrift",
    "first": "Erstes Vorkommen in Zeile",
    "report": "Textbericht",
    "copy": "Bericht kopieren",
    "copied": "Bericht kopiert.",
    "failed": "Kopieren fehlgeschlagen. Wählen Sie den Berichtstext aus.",
    "download": "Bericht herunterladen",
    "demo": "# Anleitung\n\n### Versand\n## Prüfung\n## Prüfung"
  },
  "zh": {
    "title": "检查 Markdown 标题",
    "field": "Markdown 文本",
    "help": "标题行以 # 和空格开头。",
    "scope": "检查行首以 # 标记的标题，跳过围栏代码块。不检查下划线式标题，也不能替代无障碍审查。",
    "run": "检查标题",
    "sample": "加载示例",
    "clear": "清除",
    "outline": "标题顺序",
    "findings": "发现",
    "idle": "运行检查以查看标题顺序。",
    "blank": "请先输入 Markdown 文本。",
    "none": "未识别到 # 标题。请添加类似“## 交付”的标题。",
    "limit": "输入超过 200,000 个字符或 400 个标题。请缩短检查范围。",
    "zero": "在本次检查范围内，未发现层级跳跃、重复标题或空标题。",
    "line": "行",
    "headings": "个标题",
    "issues": "项发现",
    "empty": "空标题",
    "jump": "层级跳跃",
    "repeat": "重复标题",
    "first": "首次出现行",
    "report": "纯文本报告",
    "copy": "复制报告",
    "copied": "已复制报告。",
    "failed": "复制失败。您可以手动选择报告文本。",
    "download": "下载报告",
    "demo": "# 指南\n\n### 交付\n## 复核\n## 复核"
  }
};

export function HeadingOutlineWorkbench({ locale }: { locale: Locale }) {
  const t = copies[locale], id = useId(), field = useRef<HTMLTextAreaElement>(null);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<HeadingReport | null>(null);
  const [notice, setNotice] = useState("");
  const edit = (value: string) => { setInput(value); setResult(null); setNotice(""); };
  const run = () => { setNotice(""); setResult(inspectAtxHeadings(input)); };
  const describeIssue = (issue: HeadingIssue) => issue.kind === "jump"
    ? t.jump + ": H" + issue.from + " → H" + issue.to
    : issue.kind === "duplicate" ? t.repeat + " (" + t.first + " " + issue.firstLine + ")" : t.empty;
  const lineText = (line: number) => t.line + " " + line;
  const report = result?.kind === "ok"
    ? [t.outline, ...result.headings.map(h => lineText(h.line) + " · H" + h.level + " · " + (h.text || t.empty)),
      "", t.findings, ...(result.issues.length ? result.issues.map(issue => lineText(issue.line) + " · " + describeIssue(issue)) : [t.zero])].join("\n") : "";
  const jump = (h: HeadingRow) => {
    field.current?.focus();
    field.current?.setSelectionRange(h.start, h.end);
  };
  async function copyReport() {
    try { await navigator.clipboard.writeText(report); setNotice(t.copied); }
    catch { setNotice(t.failed); }
  }
  function downloadReport() {
    const href = URL.createObjectURL(new Blob([report], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = href; link.download = "bytequant-heading-outline.txt"; link.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }
  const count = result?.kind === "ok" ? result.headings.length + " " + t.headings + " · " + result.issues.length + " " + t.issues : "";

  return (
    <section className="workbench frontier-workbench heading-outline-workbench" data-workbench-quality="stage-3" aria-label={t.title}>
      <div className="heading-outline-grid">
        <div className="heading-outline-source" data-agent-contract="single-text-v1">
          <label className="heading-outline-label" htmlFor={id + "-source"}>{t.field}</label>
          <p id={id + "-help"}>{t.help}</p>
          <textarea ref={field} id={id + "-source"} rows={12} value={input}
            aria-describedby={id + "-help " + id + "-scope"}
            aria-invalid={result?.kind === "blank" || result?.kind === "limit"}
            data-agent-input data-agent-key="input" spellCheck={false}
            onChange={event => edit(event.target.value)}
            onKeyDown={event => { if ((event.ctrlKey || event.metaKey) && event.key === "Enter") { event.preventDefault(); run(); } }} />
          <div className="heading-outline-actions">
            <button type="button" className="primary-button" data-agent-run onClick={run}>{t.run}</button>
            <button type="button" className="secondary-button" onClick={() => { edit(t.demo); field.current?.focus(); }}>{t.sample}</button>
            <button type="button" className="ghost-button" onClick={() => { edit(""); field.current?.focus(); }}>{t.clear}</button>
          </div>
          <p id={id + "-scope"}>{t.scope}</p>
        </div>
        <section className="heading-outline-results" aria-labelledby={id + "-outline"}>
          <h2 id={id + "-outline"}>{t.outline}</h2>
          <p role="status">{count || (!result ? t.idle : result.kind === "none" ? t.none : "")}</p>
          {(result?.kind === "blank" || result?.kind === "limit") && <p role="alert">{t[result.kind]}</p>}
          {result?.kind === "ok" && <>
            <ol className="heading-outline-order">
              {result.headings.map(h => <li key={h.line}><b>H{h.level}</b><span>{h.text || t.empty}</span>
                <button type="button" className="ghost-button" onClick={() => jump(h)}>{lineText(h.line)}</button>
              </li>)}
            </ol>
            <h3>{t.findings}</h3>
            {result.issues.length ? <ul className="heading-outline-findings">{result.issues.map(issue => <li key={issue.line + "-" + issue.kind}>
              <span>{describeIssue(issue)}</span>
              <button type="button" className="ghost-button" onClick={() => {
                const row = result.headings.find(h => h.line === issue.line);
                if (row) jump(row);
              }}>{lineText(issue.line)}</button>
            </li>)}</ul> : <p>{t.zero}</p>}
            <div className="heading-outline-actions">
              <button type="button" className="secondary-button" onClick={() => void copyReport()}>{t.copy}</button>
              <button type="button" className="ghost-button" onClick={downloadReport}>{t.download}</button>
            </div>
            <p role="status">{notice}</p>
            <details><summary>{t.report}</summary><pre>{report}</pre></details>
            <pre className="heading-outline-agent-output" aria-hidden="true" data-agent-output data-ready="true">{report}</pre>
          </>}
        </section>
      </div>
    </section>
  );
}

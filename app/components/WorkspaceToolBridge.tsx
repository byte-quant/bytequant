"use client";

import { protectedResult, protectedMessage } from "../lib/tool-transfer";

import { workspaceResults } from "./workspace-results";
import { useEffect, useState } from "react";
import { WORKSPACE_HANDOFF_KEY, readWorkspaceHandoff, type WorkspaceHandoff } from "../lib/workspace-handoff";
import { WORKSPACE_MAX_TEXT } from "../lib/workspace-types";
import type { Locale } from "../lib/site";

const copy = {
  tr: { label: "İş istasyonu düğümü", input: "Düğüm girdisini araca aktar", capture: "Çıktıyı düğüme kaydet", back: "Çalışma alanına dön", applied: "Girdi aktarıldı. Ayarları doğrulayıp aracı siz çalıştırın.", missing: "Güvenle doldurulabilecek bir metin alanı bulunamadı.", noOutput: "Önce aracı çalıştırın; okunabilir çıktı henüz bulunamadı.", saved: "Çıktı geçici aktarım alanına alındı. Çalışma istasyonuna dönünce sonraki bağlı düğüme iletilecek.", privacy: "Köprü dosya seçmez, aracı çalıştırmaz, indirme veya ağ isteği başlatmaz." },
  en: { label: "Workstation node", input: "Pass node input to this tool", capture: "Save output to the node", back: "Return to workspace", applied: "Input applied. Review settings and run the tool yourself.", missing: "No text field can be filled safely.", noOutput: "Run the tool first; no readable output is available yet.", saved: "Output is in the temporary handoff. It will reach the next connected node when you return.", privacy: "The bridge never selects files, runs tools, downloads, or starts network requests." },
  de: { label: "Workstation-Knoten", input: "Knoteneingabe an Werkzeug übergeben", capture: "Ausgabe im Knoten speichern", back: "Zum Arbeitsbereich", applied: "Eingabe übernommen. Einstellungen prüfen und Werkzeug selbst starten.", missing: "Kein Textfeld kann sicher befüllt werden.", noOutput: "Werkzeug zuerst starten; noch keine lesbare Ausgabe.", saved: "Ausgabe liegt in der temporären Übergabe und wird nach der Rückkehr an den nächsten Knoten weitergegeben.", privacy: "Die Brücke wählt keine Dateien, startet keine Werkzeuge, Downloads oder Netzwerkanfragen." },
  zh: { label: "工作站节点", input: "将节点输入传给此工具", capture: "把输出保存到节点", back: "返回工作区", applied: "输入已填入。请检查设置并自行运行工具。", missing: "未找到可安全填充的文本字段。", noOutput: "请先运行工具；目前没有可读取的输出。", saved: "输出已进入临时交接区；返回工作站后会传给下一个连接节点。", privacy: "桥接器不会选择文件、运行工具、下载内容或发起网络请求。" },
} as const;

function setNativeValue(element: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const prototype = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, "value")?.set?.call(element, value);
  element.dispatchEvent(new Event("input", { bubbles: true }));
  element.dispatchEvent(new Event("change", { bubbles: true }));
  element.focus({ preventScroll: true });
}

const transfer = {
  tr: ["Kontrol edilen CSV’yi aktar", "Bu seçenek rapor yerine tablonun kendisini bir sonraki adıma taşır.", "Aktarım yapılamadı. Veri boyutunu ve tarayıcı depolama iznini kontrol edin."],
  en: ["Pass the reviewed CSV", "Pass the table itself to the next step instead of the inspection report.", "Transfer failed. Check the data size and browser storage permission."],
  de: ["Geprüfte CSV übernehmen", "Die Tabelle selbst anstelle des Prüfberichts zum nächsten Schritt weitergeben.", "Übertragung fehlgeschlagen. Prüfe die Datenmenge und die Speicherberechtigung."],
  zh: ["传递已核对的 CSV", "将表格本身而非检查报告传递给下一步。", "传递失败。请检查数据大小和浏览器存储权限。"],
} as const;

export function WorkspaceToolBridge({ slug, locale }: { slug: string; locale: Locale }) {
  const t = copy[locale];
  const [handoff, setHandoff] = useState<WorkspaceHandoff | null>(null);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const value = readWorkspaceHandoff(sessionStorage.getItem(WORKSPACE_HANDOFF_KEY));
        setHandoff(value?.toolSlug === slug ? value : null);
        if (value?.toolSlug === slug && !value.completed && location.hash === "#workspace-transfer") {
          requestAnimationFrame(() => document.getElementById("workspace-transfer")?.scrollIntoView({block:"start"}));
        }
      } catch { setHandoff(null); }
    });
    return () => cancelAnimationFrame(frame);
  }, [slug]);
  if (!handoff) return null;

  const applyInput = () => {
    const scope = document.querySelector<HTMLElement>("#tool-workbench :is(.workbench,.essential-workbench)");
    const field = scope?.querySelector<HTMLTextAreaElement>("textarea:not([readonly]):not([disabled])")
      ?? scope?.querySelector<HTMLInputElement>('input:is([type="text"],[type="search"],[type="url"],[type="email"],:not([type])):not([readonly]):not([disabled])');
    if (!field || !handoff.input) { setNotice(t.missing); return; }
    if (field.maxLength >= 0 && handoff.input.length > field.maxLength) { setNotice(transfer[locale][2]); return; }
    setNativeValue(field, handoff.input);
    field.scrollIntoView({ behavior: "smooth", block: "center" });
    setNotice(t.applied);
  };

  const csv = slug === "csv-inceleyici";
  const capture = (table = false) => {
    const scope = document.querySelector<HTMLElement>("#tool-workbench :is(.workbench,.essential-workbench)");
    const panel = scope?.querySelector(".result-panel");
    const raw = panel && workspaceResults.get(panel);
    const ready = scope?.querySelector<HTMLElement>('[data-agent-output][data-ready="true"]');
    const fallback = ready ?? scope?.querySelector<HTMLElement>('[data-agent-output]:not([data-ready]), output:not([data-ready]), pre.has-output');
    const result = raw ?? fallback?.textContent;
    if (!result?.trim()) { setNotice(t.noOutput); return; }
    const output = table && csv ? scope?.querySelector<HTMLTextAreaElement>("textarea[data-agent-input]")?.value : result;
    if (!output || output.length > WORKSPACE_MAX_TEXT) { setNotice(transfer[locale][2]); return; }
    if (protectedResult(slug,output)) { setNotice(protectedMessage[locale]); return; }
    const next = { ...handoff, output, completed: true };
    try {
      const payload = JSON.stringify(next);
      if (!readWorkspaceHandoff(payload)) throw new Error("Transfer too large");
      sessionStorage.setItem(WORKSPACE_HANDOFF_KEY, payload);
      setHandoff(next);
      setNotice(t.saved);
    } catch { setNotice(transfer[locale][2]); }
  };

  return <aside id="workspace-transfer" tabIndex={-1} className="workspace-tool-bridge" aria-label={t.label}>
    <div><span className="workspace-live-dot" /><strong>{t.label}</strong></div>
    {csv && <p>{transfer[locale][1]}</p>}
    <div className="workspace-bridge-actions">
      <button type="button" className="secondary-button" onClick={applyInput} disabled={!handoff.input}>{t.input}</button>
      {csv && <button type="button" className="primary-button" onClick={() => capture(true)}>{transfer[locale][0]}</button>}
      <button type="button" className={csv ? "secondary-button" : "primary-button"} onClick={() => capture()}>{t.capture}</button>
      <a className="text-link" href={handoff.returnPath.replace(/\/?$/, "/") + "#workstation-app"}>{t.back} →</a>
    </div>
    {notice && <p role="status">{notice}</p>}<small>{t.privacy}</small>
  </aside>;
}

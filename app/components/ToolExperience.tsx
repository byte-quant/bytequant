"use client";

import { workspaceResults } from "./workspace-results";
import { useEffect, useState } from "react";
import { consentChangeEvent, favoritesStorageKey, hasPreferenceConsent, openPrivacySettings } from "../lib/consent";
import { pathFor, type Locale } from "../lib/site";
import { WORKSPACE_TOOL_START_KEY, type WorkspaceToolStart } from "../lib/workspace-handoff";
import { StructuredToolOutput } from "./StructuredToolOutput";
import { toolPageDate } from "../lib/editorial-release";
import { ContinueTools } from "./ContinueTools";
import { firstChange } from "../lib/run-difference";
import { protectedResult, takeTransfer,transferLimit as maxTransferLength } from "../lib/tool-transfer";

type RelatedTool = { slug: string; title: string };
type OperationState = "ready" | "processing" | "complete" | "error";

const copy = {
  tr: { ready: "Hazır", processing: "İşleniyor", complete: "Tamamlandı", error: "Kontrol gerekiyor", status: "İşlem durumu", favorite: "Sık kullanılanlara sabitle", unfavorite: "Sabitlenenlerden çıkar", consent: "Favoriler için yerel kişiselleştirmeyi açın.", updated: "Sayfa güncellemesi:", local: "Tamamen tarayıcıda çalışır", compareKicker: "SONUCU KARŞILAŞTIR", flow: "Görsel akışta devam et", transferred: "Önceki araçtaki çıktı güvenli sekme içi aktarım ile yüklendi.", privacy: "Bu işlem tamamen cihazınızda gerçekleşti", privacyBody: "Girdi ve çıktı ByteQuant sunucusuna gönderilmedi. İndirme veya başka araca aktarım yalnızca sizin eyleminizle yapılır.", compare: "Önce / Sonra", before: "Önce", after: "Sonra", refresh: "Karşılaştırmayı güncelle" },
  en: { ready: "Ready", processing: "Processing", complete: "Completed", error: "Review needed", status: "Operation status", favorite: "Pin to favorites", unfavorite: "Remove from favorites", consent: "Enable local personalization to use favorites.", updated: "Page updated:", local: "Runs entirely in your browser", compareKicker: "COMPARE THE RESULT", flow: "Continue in a visual flow", transferred: "Output from the previous tool was loaded through a safe same-tab handoff.", privacy: "This operation happened entirely on your device", privacyBody: "Input and output were not sent to a ByteQuant server. Download or transfer happens only when you choose it.", compare: "Before / After", before: "Before", after: "After", refresh: "Refresh comparison" },
  de: { ready: "Bereit", processing: "Verarbeitung", complete: "Abgeschlossen", error: "Prüfung nötig", status: "Vorgangsstatus", favorite: "Zu Favoriten hinzufügen", unfavorite: "Aus Favoriten entfernen", consent: "Aktivieren Sie lokale Personalisierung für Favoriten.", updated: "Seite aktualisiert:", local: "Läuft vollständig im Browser", compareKicker: "ERGEBNIS VERGLEICHEN", flow: "Im visuellen Ablauf fortfahren", transferred: "Die vorherige Ausgabe wurde über eine sichere Übergabe im selben Tab geladen.", privacy: "Dieser Vorgang fand vollständig auf Ihrem Gerät statt", privacyBody: "Ein- und Ausgabe wurden nicht an ByteQuant gesendet. Download oder Übergabe erfolgen nur durch Ihre Aktion.", compare: "Vorher / Nachher", before: "Vorher", after: "Nachher", refresh: "Vergleich aktualisieren" },
  zh: { ready: "就绪", processing: "处理中", complete: "已完成", error: "需要检查", status: "处理状态", favorite: "固定到收藏", unfavorite: "从收藏移除", consent: "请启用本地个性化以使用收藏。", updated: "页面更新：", local: "完全在浏览器内运行", compareKicker: "对比结果", flow: "在可视化流程中继续", transferred: "上一工具的输出已通过同一标签页内的安全交接载入。", privacy: "此处理完全在您的设备上完成", privacyBody: "输入与输出未发送到 ByteQuant 服务器；下载或传递只会由您的操作触发。", compare: "处理前 / 处理后", before: "处理前", after: "处理后", refresh: "更新对比" },
} as const;

export function ToolOperationStatus({ locale, state }: { locale: Locale; state: OperationState }) {
  const t = copy[locale];
  return <div className={`tool-operation-state state-${state}`} role="status" aria-live="polite"><i /><span>{t.status}</span><strong>{t[state]}</strong></div>;
}

function readFavorites() {
  if (!hasPreferenceConsent()) return [] as string[];
  try {
    const value: unknown = JSON.parse(localStorage.getItem(favoritesStorageKey) ?? "[]");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item)).slice(0, 24) : [];
  } catch { return []; }
}

function firstInput(scope: HTMLElement | null) {
  return scope?.querySelector<HTMLTextAreaElement>('[hidden] textarea[data-agent-input]')
    ?? scope?.querySelector<HTMLTextAreaElement>("textarea:not([readonly]):not([disabled])")
    ?? scope?.querySelector<HTMLInputElement>('input:is([type="text"],[type="search"],[type="url"],[type="email"],:not([type])):not([readonly]):not([disabled])')
    ?? null;
}

function readableOutput(scope: HTMLElement | null) {
  const panel = scope?.querySelector(".result-panel");
  const raw = panel && workspaceResults.get(panel);
  if (raw != null) return raw.length <= maxTransferLength ? raw : "";
  const ready = Array.from(scope?.querySelectorAll<HTMLElement>('[data-agent-output][data-ready="true"]') ?? []).reverse();
  const legacy = Array.from(scope?.querySelectorAll<HTMLElement>('[data-agent-output]:not([data-ready]), output:not([data-ready]), .result-panel pre.has-output, .rich-result-panel pre, .diff-output, .markdown-preview') ?? []).reverse();
  const candidates = ready.length ? ready : legacy;
  return candidates.map((item) => (item.innerText || item.textContent || "").trim()).find((value) => value.length > 0 && value.length <= maxTransferLength) ?? "";
}

function setNativeValue(element: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const prototype = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, "value")?.set?.call(element, value);
  element.dispatchEvent(new Event("input", { bubbles: true }));
  element.dispatchEvent(new Event("change", { bubbles: true }));
}

export function ToolExperience({ slug, title, locale, related, compare }: { slug: string; title: string; locale: Locale; related: RelatedTool[]; compare: boolean }) {
  const t = copy[locale];
  const [state, setState] = useState<OperationState>("ready");
  const [favorite, setFavorite] = useState(false);
  const [notice, setNotice] = useState("");
  const [incoming,setIncoming]=useState("");
  const [before, setBefore] = useState("");
  const [after, setAfter] = useState("");
  const [inlinePrivacy,setInlinePrivacy] = useState(false);
  const hasInlineStatus = slug === "unix-zaman-damgasi-donusturucu";
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];

  useEffect(() => {
    const refresh = () => setFavorite(readFavorites().includes(slug));
    refresh();
    window.addEventListener(consentChangeEvent, refresh);
    window.addEventListener("bq-favorites-change", refresh);
    return () => { window.removeEventListener(consentChangeEvent, refresh); window.removeEventListener("bq-favorites-change", refresh); };
  }, [slug]);

  useEffect(() => {
    const scope = document.getElementById("run-"+slug);
    if (!scope) return;
    let completionTimer = 0;
    const inspect = () => {
      if (scope.querySelector(".tool-notice.error, [role=alert]")) { setState("error"); setBefore(""); setAfter(""); return; }
      setInlinePrivacy(!!scope.querySelector(".workbench-trust-card"));
      const output = readableOutput(scope);
      if (output) {
        setState("complete"); setAfter(output);
        const input = firstInput(scope)?.value ?? "";
        setBefore(compare && input.length <= maxTransferLength && !protectedResult(slug,input) ? input : "");
      } else { if (!scope.querySelector('[aria-busy="true"]')) setState("ready"); setBefore(""); setAfter(""); }
    };
    const onClick = (event: Event) => {
      const button = (event.target as Element | null)?.closest("button");
      if (!button || button.disabled || button.closest(".output-actions") || button.matches(".demo-button,.ghost-button")) return;
      setState("processing"); setNotice("");
      window.clearTimeout(completionTimer);
      completionTimer = window.setTimeout(inspect, 80);
    };
    const onInput = () => { setState("ready"); setBefore(""); setAfter(""); };
    const observer = new MutationObserver(inspect);
    inspect();
    scope.addEventListener("click", onClick, true); scope.addEventListener("input", onInput, true);
    observer.observe(scope, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class", "aria-busy","data-ready"] });
    return () => { window.clearTimeout(completionTimer); observer.disconnect(); scope.removeEventListener("click", onClick, true); scope.removeEventListener("input", onInput, true); };
  }, [slug, compare]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const transfer=takeTransfer(slug);
      if(transfer){
        setIncoming(transfer.value);
        requestAnimationFrame(()=>document.getElementById("bq-incoming")?.scrollIntoView({block:"center"}));
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [slug]);

  function apply(){
    const scope=document.querySelector<HTMLElement>("#tool-workbench .tool-runtime-anchor");
    // Only a declared or visible text field can receive text. Do not replace
    // a file selection, numeric setting, password or an unrelated search box.
    const field=scope?.querySelector<HTMLTextAreaElement>('textarea[data-agent-input]:not([readonly]):not([disabled])')
      ?? Array.from(scope?.querySelectorAll<HTMLTextAreaElement>('textarea:not([readonly]):not([disabled])')??[]).find(e=>e.offsetWidth>0)
      ?? scope?.querySelector<HTMLInputElement>('input[data-agent-input]:is([type="text"],[type="url"],:not([type])):not([readonly]):not([disabled])');
    if(!field || (field.maxLength>=0 && incoming.length>field.maxLength) ||
      (field instanceof HTMLInputElement && /[\n\r]/u.test(incoming))){
      setNotice(l("Uygun alan yok. Metni kopyala veya dosyayı bu araçta seç.",
        "No compatible field. Copy the text or select your file here.",
        "Kein passendes Feld. Text kopieren oder Datei hier wählen.","无兼容输入框。请复制文本或在此选择文件。"));return;
    }
    if(field.value && field.value!==incoming && !window.confirm(l("Mevcut girdinin yerine aktarılan metin yazılsın mı?",
      "Replace the current input with this text?","Aktuelle Eingabe durch diesen Text ersetzen?","用此文本替换当前输入？")))return;
    setNativeValue(field,incoming);
    if(field.value!==incoming.replace(/\r\n?/gu,"\n")){setNotice(t.error);return;}
    setIncoming("");setNotice(t.transferred);setState("ready");
    (field.offsetWidth?field:scope)?.scrollIntoView({block:"center"});
  }

  function toggleFavorite() {
    if (!hasPreferenceConsent()) { setNotice(t.consent); openPrivacySettings(); return; }
    const current = readFavorites();
    const next = current.includes(slug) ? current.filter((item) => item !== slug) : [slug, ...current].slice(0, 24);
    try { localStorage.setItem(favoritesStorageKey, JSON.stringify(next)); setFavorite(next.includes(slug)); window.dispatchEvent(new Event("bq-favorites-change")); }
    catch { setNotice(t.consent); }
  }

  function refreshComparison() {
    const scope = document.getElementById("run-"+slug);
    const value = firstInput(scope)?.value ?? "";
    setBefore(value.length <= maxTransferLength && !protectedResult(slug,value) ? value : "");
    setAfter(readableOutput(scope));
  }

  function transferToWorkspace(target:string,value:string) {
    const record: WorkspaceToolStart = { version: 1, toolSlug: target, input: value, locale, createdAt: Date.now() };
    try {
      sessionStorage.setItem(WORKSPACE_TOOL_START_KEY, JSON.stringify(record));
      window.location.assign(pathFor(locale, "workstation")+"/");
      return true;
    }catch{return false;}
  }

  const difference = compare && before && after ? firstChange(before,after) : null;
  return <>
    <section className="tool-experience-bar" aria-label={hasInlineStatus ? undefined : t.status}>
      {!hasInlineStatus && <ToolOperationStatus locale={locale} state={state} />}
      <div className="tool-version-badges"><span>✓ {t.local}</span><time dateTime={toolPageDate(slug)}>{t.updated} {new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${toolPageDate(slug)}T00:00:00Z`))}</time></div>
      <button type="button" className={favorite ? "favorite-button active" : "favorite-button"} aria-pressed={favorite} onClick={toggleFavorite}><span aria-hidden="true">{favorite ? "★" : "☆"}</span>{favorite ? t.unfavorite : t.favorite}</button>
    </section>
    {notice && <p className="tool-experience-notice" role="status">{notice}</p>}
    {!inlinePrivacy && state === "complete" && <aside className="local-trust-card"><span aria-hidden="true">✓</span><div><strong>{t.privacy}</strong><p>{t.privacyBody}</p></div></aside>}
    {compare && state === "complete" && !!before && !!after && !protectedResult(slug,after) && <details className="practice-extra"><summary>{t.compare}</summary><section className="before-after-panel"><header><div><span className="kicker">{t.compareKicker}</span><h2>{t.compare}</h2></div><button type="button" onClick={refreshComparison}>{t.refresh}</button></header>
      <p className="difference-summary">
        {difference ? l("İlk değişiklik · satır ","First change · line ","Erste Änderung · Zeile ","首次变更 · 行 ") + difference.line :
          l("Metin değişmedi","Text unchanged","Text unverändert","文本未更改")}
        {" · "}{Array.from(before).length.toLocaleString(locale)} → {Array.from(after).length.toLocaleString(locale)} {l("karakter","characters","Zeichen","字符")}
      </p>
      <div><article><strong>{t.before}</strong><StructuredToolOutput output={before} empty="—" compact /></article><article><strong>{t.after}</strong><StructuredToolOutput output={after} empty="—" compact /></article></div></section></details>}
    {incoming&&<section className="bq-incoming" id="bq-incoming" aria-label={title}>
      <strong>{l("Önceki sonuç","Previous result","Vorheriges Ergebnis","上一个结果")}</strong>
      <pre dir="auto">{incoming}</pre>
      <div className="bq-continue-actions">
        <button type="button" className="carry-primary" onClick={apply}>{l("Girdiye yerleştir","Use as input","Als Eingabe nutzen","填入输入框")}</button>
        <button type="button" onClick={async()=>{
          try{await navigator.clipboard.writeText(incoming);setNotice(l("Kopyalandı","Copied","Kopiert","已复制"));}
          catch{setNotice(l("Metni seçerek kopyala.","Select the text to copy it.","Text zum Kopieren markieren.","请选中文本复制。"));}
        }}>{l("Kopyala","Copy","Kopieren","复制")}</button>
        <button type="button" onClick={()=>{setIncoming("");setNotice("");}}>{l("Kaldır","Remove","Entfernen","移除")}</button>
      </div>
    </section>}
    <ContinueTools from={slug} locale={locale} related={related} value={state==="complete"?after:""} flowLabel={t.flow} flow={transferToWorkspace}/>
  </>;
}

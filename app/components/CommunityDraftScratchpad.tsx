"use client";

import { useRef, useState } from "react";
import type { Locale } from "../lib/site";

const draftCopy = {
  tr: ["Deneme notlarım", "Notlar paylaşılmaz ve sayfayı yenileyince silinir. Aynı dosyada tek bir ayarı değiştirerek iki sonucu karşılaştır.", ["Araç ve işlem", "Kişisel veri içermeyen örnek", "Tekrar adımları", "Beklenen sonuç / gerçekleşen sonuç"], "Taslağı kopyala", "Taslak panoya kopyalandı.", "Otomatik kopyalanamadı. Seçili metni tarayıcının kopyalama komutuyla alın."],
  en: ["My test notes", "Stays on this page only and disappears on reload. After copying, you choose where to paste it; nothing is posted here.", ["Tool and operation", "Example without personal data", "Steps to reproduce", "Expected result / actual result"], "Copy draft", "Draft copied to the clipboard.", "Could not copy automatically. Use the browser's copy command on the selected text."],
  de: ["Meine Testnotizen", "Bleibt nur auf dieser Seite und verschwindet beim Neuladen. Sie entscheiden nach dem Kopieren, wo Sie ihn einfügen; hier wird nichts veröffentlicht.", ["Werkzeug und Vorgang", "Beispiel ohne Personendaten", "Schritte zum Nachstellen", "Erwartetes / tatsächliches Ergebnis"], "Entwurf kopieren", "Entwurf in die Zwischenablage kopiert.", "Automatisches Kopieren fehlgeschlagen. Kopieren Sie den markierten Text mit dem Browser."],
  zh: ["测试笔记", "仅保留在此页面，刷新后清除。复制后由您决定粘贴位置；这里不会发布内容。", ["工具和操作", "不含个人数据的示例", "复现步骤", "预期结果 / 实际结果"], "复制草稿", "已将草稿复制到剪贴板。", "无法自动复制，请使用浏览器复制选中的文本。"],
} as const;

export function CommunityDraftScratchpad({ locale }: { locale: Locale }) {
  const [title, details, fields, copy, copied, manual] = draftCopy[locale];
  const input = useRef<HTMLTextAreaElement>(null);
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("");

  async function copyDraft() {
    if (!input.current?.value.trim()) return;
    try {
      await navigator.clipboard.writeText(input.current.value);
      setStatus(copied);
    } catch {
      input.current?.focus();
      input.current?.select();
      setStatus(manual);
    }
  }

  return <section className="community-guide-scratchpad">
    <h3><label htmlFor="community-guide-draft">{title}</label></h3>
    <p id="community-guide-draft-help">{details}</p>
    <textarea ref={input} id="community-guide-draft" aria-describedby="community-guide-draft-help" rows={7} maxLength={3000} placeholder={fields.join("\n")} value={note}
      onChange={event => { setStatus(""); setNote(event.target.value); }} />
    <div className="note-actions">
      {!note && <button type="button" onClick={() => {
        const example = {
          tr: ["CSV → JSON", '007,"A,B"', "Virgülü ayraç seçtim. Tırnakları kaldırıp tekrar denedim.", "Tırnaklı satırda iki alan, tırnaksız satırda üç alan var."],
          en: ["CSV → JSON", '007,"A,B"', "Selected comma as delimiter, then tried again without quotes.", "Two fields with quotes, three without."],
          de: ["CSV → JSON", '007,"A,B"', "Komma als Trennzeichen gewählt, danach ohne Anführungszeichen getestet.", "Mit Anführungszeichen zwei Felder, ohne drei."],
          zh: ["CSV → JSON", '007,"A,B"', "选择逗号作为分隔符，去掉引号后重试。", "带引号时有两个字段，去掉后有三个。"],
        }[locale];
        setNote(fields.map((name, i) => name + " · " + example[i]).join("\n\n"));
        input.current?.focus();
      }}>{{tr:"CSV örneğini yükle",en:"Load CSV example",de:"CSV-Beispiel laden",zh:"载入 CSV 示例"}[locale]}</button>}
      <button type="button" className="primary-button" disabled={!note.trim()} onClick={() => void copyDraft()}>{copy}</button>
    </div>
    <small role="status">{status}</small>
  </section>;
}

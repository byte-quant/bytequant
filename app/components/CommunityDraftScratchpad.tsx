"use client";

import { useRef, useState } from "react";
import type { Locale } from "../lib/site";

const draftCopy = {
  tr: ["Özel taslak alanı", "Yalnızca bu sayfada kalır. Yenilerseniz silinir. Kopyaladıktan sonra nereye yapıştıracağınıza siz karar verirsiniz; buradan yayınlanmaz.", ["Araç ve işlem", "Kişisel veri içermeyen örnek", "Tekrar adımları", "Beklenen sonuç / gerçekleşen sonuç"], "Taslağı kopyala", "Taslak panoya kopyalandı.", "Otomatik kopyalanamadı. Seçili metni tarayıcının kopyalama komutuyla alın."],
  en: ["Private draft area", "Stays on this page only and disappears on reload. After copying, you choose where to paste it; nothing is posted here.", ["Tool and operation", "Example without personal data", "Steps to reproduce", "Expected result / actual result"], "Copy draft", "Draft copied to the clipboard.", "Could not copy automatically. Use the browser's copy command on the selected text."],
  de: ["Privater Entwurfsbereich", "Bleibt nur auf dieser Seite und verschwindet beim Neuladen. Sie entscheiden nach dem Kopieren, wo Sie ihn einfügen; hier wird nichts veröffentlicht.", ["Werkzeug und Vorgang", "Beispiel ohne Personendaten", "Schritte zum Nachstellen", "Erwartetes / tatsächliches Ergebnis"], "Entwurf kopieren", "Entwurf in die Zwischenablage kopiert.", "Automatisches Kopieren fehlgeschlagen. Kopieren Sie den markierten Text mit dem Browser."],
  zh: ["私密草稿区", "仅保留在此页面，刷新后清除。复制后由您决定粘贴位置；这里不会发布内容。", ["工具和操作", "不含个人数据的示例", "复现步骤", "预期结果 / 实际结果"], "复制草稿", "已将草稿复制到剪贴板。", "无法自动复制，请使用浏览器复制选中的文本。"],
} as const;

export function CommunityDraftScratchpad({ locale }: { locale: Locale }) {
  const [title, details, fields, copy, copied, manual] = draftCopy[locale];
  const input = useRef<HTMLTextAreaElement>(null);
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
    <textarea ref={input} id="community-guide-draft" aria-describedby="community-guide-draft-help" rows={7} maxLength={3000} defaultValue={fields.map((item) => item + ": ").join("\n\n")} onChange={() => setStatus("")} />
    <button type="button" className="primary-button" onClick={() => void copyDraft()}>{copy}</button>
    <small role="status">{status}</small>
  </section>;
}

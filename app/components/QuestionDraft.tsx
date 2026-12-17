"use client";

import { useEffect, useState } from "react";
import { draftIssue, draftFeedback } from "../lib/community-feed";
import type { Locale } from "../lib/site";

export function QuestionDraft({ locale, occupied, transfer, fields, setFields }: { fields: string[]; setFields: (values: string[]) => void; locale: Locale; occupied: boolean; transfer: (title: string, body: string) => void }) {
  const l = (tr: string, en: string, de: string, zh: string) => ({ tr, en, de, zh })[locale];
  const [message, setMessage] = useState("");
  useEffect(() => {
    const open = () => {
      const panel = document.getElementById("question-draft");
      if (location.hash === "#question-draft" && panel instanceof HTMLDetailsElement) panel.open = true;
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  const labels = [
    l("Sorum", "My question", "Meine Frage", "我的问题"),
    l("Denediklerim", "What I tried", "Mein Versuch", "尝试过的方法"),
    l("Beklentim ve sonuç", "Expected vs actual", "Erwartung und Ergebnis", "预期与结果"),
  ];
  const sample = [
    l("CSV’de baştaki sıfırları nasıl korurum?", "How do I keep leading zeros in CSV?", "Wie behalte ich führende Nullen in CSV?", "如何保留 CSV 的前导零？"),
    l("Dosyayı çift tıklayarak açtım.", "I opened the file with a double click.", "Ich öffnete die Datei per Doppelklick.", "双击打开了文件。"),
    l("0012 kodu 12 görünüyor. Metin düzenleyicide 0012 yazıyor.", "Code 0012 shows as 12. The text editor shows 0012.", "Aus 0012 wird 12. Im Texteditor steht 0012.", "代码 0012 显示为 12，文本编辑器中仍为 0012。"),
  ];
  const title = fields[0].trim();
  const body = fields.slice(1).map((value, i) => labels[i+1] + " · " + value.trim()).join("\n\n");
  const issue = draftIssue({ title, body, group: "" });
  const ready = title.length >= 3 && fields.slice(1).every(v => v.trim());
  return <details className="desk-draft" id="question-draft" onToggle={e => {
    if (!e.currentTarget.open && location.hash === "#question-draft") history.replaceState(history.state, "", location.pathname + location.search);
  }}>
    <summary>{l("Soru hazırla", "Draft a question", "Frage vorbereiten", "起草问题")} · {l("Hesap gerekmez", "No account needed", "Ohne Konto", "无需账户")} <span aria-hidden="true">＋</span></summary>
    <p>{l("Kişisel bilgileri örneklerle değiştir. Taslak burada kalır. Yayınlamak için profil ve bağlantı gerekir.", "Use fictional data. Drafts stay here. Publishing requires a profile and connection.", "Beispieldaten nutzen. Der Entwurf bleibt hier. Zum Veröffentlichen sind Profil und Verbindung nötig.", "请用虚构数据。草稿保留在本页，发布需有个人资料并连接。")}</p>
    <div className="desk-fields">{labels.map((label,i) => <label key={i}>{label}
      <textarea maxLength={i ? 1200 : 120} placeholder={sample[i]} value={fields[i]} onChange={e => {setMessage(""); setFields(fields.map((v,j) => j === i ? e.target.value : v));}} />
    </label>)}</div>
    {issue && issue !== "short" && <p className="post-check" role="status">{draftFeedback[issue][locale]}</p>}
    {ready && <p className="desk-preview"><strong>{title}</strong>{"\n\n" + body}</p>}
    <div className="desk-links">
      {fields.some(Boolean) && <button type="button" onClick={() => {
        if (window.confirm(l("Bu özel taslağı temizlemek istiyor musun?", "Clear this private draft?", "Diesen privaten Entwurf leeren?", "清空此私密草稿？"))) {
          setFields(["", "", ""]); setMessage("");
        }
      }}>{l("Temizle","Clear","Leeren","清空")}</button>}
      {!fields.some(Boolean) && <button type="button" onClick={() => setFields(sample)}>{l("Örneği dene","Try example","Beispiel laden","试用示例")}</button>}
      <button type="button" disabled={!ready} onClick={async () => {
        try { await navigator.clipboard.writeText(title + "\n\n" + body); setMessage(l("Kopyalandı", "Copied", "Kopiert", "已复制")); }
        catch { setMessage(l("Önizlemeyi seçip kopyala", "Select preview to copy", "Vorschau zum Kopieren auswählen", "请选中预览并复制")); }
      }}>{l("Kopyala","Copy","Kopieren","复制")}</button>
      <button type="button" disabled={!ready || occupied || !!issue} onClick={() => transfer(title,body)}>{l("Gönderi alanına aktar", "Move to editor", "Im Editor öffnen", "移到编辑器")} →</button>
      {occupied && <small>{l("Gönderi alanında başka bir taslak var.", "The editor already has a draft.", "Der Editor enthält einen Entwurf.", "编辑器中已有草稿。")}</small>}
      <span role="status">{message}</span>
    </div>
  </details>;
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { toolPath, type Locale } from "../lib/site";
import { modes, names, processText, type QuickMode } from "../lib/quick-work";

export function QuickWork({ locale }: { locale: Locale }) {
  const l = (tr: string, en: string, de: string, zh: string) => ({ tr, en, de, zh })[locale];
  const [mode, select] = useState<QuickMode>("compare");
  const [drafts, setDrafts] = useState({ compare: "", clean: "", tasks: "" });
  const [second, setSecond] = useState("");
  const [status, setStatus] = useState("");
  const text = drafts[mode];
  const result = processText(mode, text, second, locale);
  const examples = {
    compare: "A-102\nA-103\nA-104",
    clean: l("  Merhaba,  \n\n\nDosyayı    ekte gönderiyorum.  ", "  Hi,  \n\n\nPlease   see the   attachment. ", "  Hallo,  \n\n\nanbei   die   Datei. ", "  你好，  \n\n\n请   查看附件。 "),
    tasks: l("Toplantı bitti.\nAda raporu gönderecek.\n[ ] Cuma günü taslağı incele", "Meeting closed.\nAda will send the report.\n[ ] Review draft Friday", "Sitzung beendet.\nAda soll den Bericht senden.\n[ ] Entwurf am Freitag prüfen", "会议结束。\n小林负责发送报告。\n[ ] 周五检查草稿"),
  };
  const update = (value: string) => { setDrafts({ ...drafts, [mode]: value }); setStatus(""); };
  const guide = {
    compare: l("Her satıra bir kayıt girin. Büyük ve küçük harfler farklı sayılır. Tekrarlar bir kez sayılır.", "One entry per line. Case matters. Repeated lines count once.", "Ein Eintrag je Zeile. Großschreibung zählt, Duplikate zählen einmal.", "每行一项，区分大小写，重复行只计一次。"),
    clean: l("Art arda gelen boşlukları ve gereksiz boş satırları azaltır. Kod girintilerini de değiştirir.", "Collapses extra spaces and blank lines. Also changes code indentation.", "Entfernt überzählige Leerzeichen und Leerzeilen. Ändert auch Einzüge.", "合并连续空格和空行，也会改变代码缩进。"),
    tasks: l("Her maddeyi ayrı satıra yazın. [ ], TODO, görev ve gelecek zaman gibi işaretler aranır. Listeyi kontrol edin.", "One item per line. Matches markers like [ ], TODO and will. Review the suggestions.", "Ein Punkt pro Zeile. Sucht nach [ ], TODO und soll. Vorschläge prüfen.", "每行一项。查找 [ ]、TODO、负责等标记，请核对结果。"),
  };
  const firstLabel = mode === "compare" ? l("Eski liste", "Old list", "Alte Liste", "旧列表") : l("Metin", "Text", "Text", "文本");
  const empty = !text && !second;
  return <section className="desk-quick" id="quick" aria-label={names[locale][modes.indexOf(mode)]}>
    <div className="desk-tabs">{modes.map((id, i) => <button type="button" key={id} aria-pressed={mode === id} onClick={() => { select(id); setStatus(""); }}>{names[locale][i]}</button>)}</div>
    <p>{guide[mode]}</p>
    <div className="desk-fields">
      <label>{firstLabel}<textarea spellCheck={false} value={text} placeholder={examples[mode]} maxLength={30000} onChange={e => update(e.target.value)} /></label>
      {mode === "compare" && <label>{l("Yeni liste", "New list", "Neue Liste", "新列表")}<textarea spellCheck={false} value={second} placeholder={"A-103\nA-104\nA-105"} maxLength={30000} onChange={e => { setSecond(e.target.value); setStatus(""); }} /></label>}
    </div>
    <div className="desk-actions">
      {(!text && (mode !== "compare" || empty)) ? <button type="button" onClick={() => { update(examples[mode]); if (mode === "compare") setSecond("A-103\nA-104\nA-105"); }}>{l("Örneği dene", "Try example", "Beispiel laden", "试用示例")} <span aria-hidden="true" className="link-arrow" /></button> :
        <button type="button" onClick={() => { update(""); if (mode === "compare") setSecond(""); }}>{l("Temizle", "Clear", "Leeren", "清空")}</button>}
      <small>{l("Bu sekmede işlenir", "Runs in this tab", "Lokal im Tab", "本地处理")}</small>
    </div>
    {result ? <div className="desk-result">
      <textarea readOnly aria-label={l("Sonuç", "Result", "Ergebnis", "结果")} value={result} onFocus={e => e.currentTarget.select()} />
      <div className="desk-actions"><button type="button" onClick={async () => {
        try { await navigator.clipboard.writeText(result); setStatus(l("Kopyalandı", "Copied", "Kopiert", "已复制")); }
        catch { setStatus(l("Sonucu seçip kopyalayın", "Select the result to copy", "Ergebnis zum Kopieren auswählen", "请选择结果并复制")); }
      }}>{l("Sonucu kopyala", "Copy result", "Ergebnis kopieren", "复制结果")}</button><span role="status">{status}</span></div>
    </div> : text.trim() && mode === "tasks" ? <p role="status">{l("Görev bulunamadı. Satır başına [ ] ekleyin.", "No tasks found. Start a line with [ ].", "Keine Aufgaben. Zeile mit [ ] beginnen.", "未找到任务，请在行首加 [ ]。")}</p> : null}
    <Link href={toolPath(locale, { compare: "metin-farki-diff", clean: "metin-temizleyici", tasks: "aksiyon-maddesi-cikarici" }[mode])}>{l("İlgili aracı aç", "Related tool", "Passendes Werkzeug", "相关工具")} →</Link>
  </section>;
}

"use client";

import { useEffect, useRef, useState } from "react";
import { dataGroups, deviceData, type DataGroup } from "../lib/device-data";
import type { Locale } from "../lib/site";

const copy = {
  tr: {
    title:"Bu tarayıcıdaki kayıtlar", note:"Seçtiğiniz grubu tüm dillerde temizler. Projeler, taslaklar, indirmeler, Topluluk kimliği ve yayımlanan gönderiler korunur. Gelecekteki araç kaydını gizlilik tercihlerinden kapatabilirsiniz.",
    tools:"Sabit araçlar ve kullanım sayaçları", news:"Kaydedilen ve okunan haberler", guides:"Rehber okuma listesi", community:"Topluluk okuma listesi", chat:"Bu sekmedeki Ajan sohbetleri ve etkin plan",
    present:"Kayıt var", empty:"Kayıt yok", unavailable:"Depolamaya erişilemiyor", remove:"Temizle", confirm:"Kalıcı olarak sil", cancel:"Vazgeç", warn:"Bu işlem geri alınamaz.", done:"Temizlendi", failed:"Tümü silinemedi"
  },
  en: {
    title:"Data in this browser", note:"Clearing a group covers all languages. Projects, drafts, downloads, community identity and published posts are preserved. Turn off future tool tracking in Privacy choices.",
    tools:"Pinned tools and usage counts", news:"Saved and read news", guides:"Guide reading list", community:"Community reading list", chat:"Agent chats and active plan in this tab",
    present:"Data saved", empty:"No data", unavailable:"Storage unavailable", remove:"Clear", confirm:"Delete permanently", cancel:"Cancel", warn:"This cannot be undone.", done:"Cleared", failed:"Could not clear all data"
  },
  de: {
    title:"Daten in diesem Browser", note:"Das Löschen gilt für alle Sprachen. Projekte, Entwürfe, Downloads, Community-Identität und veröffentlichte Beiträge bleiben erhalten. Die künftige Zählung lässt sich unter Datenschutz deaktivieren.",
    tools:"Angeheftete Werkzeuge und Nutzungszähler", news:"Gespeicherte und gelesene Nachrichten", guides:"Leseliste der Ratgeber", community:"Community-Leseliste", chat:"Agent-Chats und aktiver Plan in diesem Tab",
    present:"Gespeichert", empty:"Keine Daten", unavailable:"Speicher nicht verfügbar", remove:"Löschen", confirm:"Endgültig löschen", cancel:"Abbrechen", warn:"Das lässt sich nicht rückgängig machen.", done:"Gelöscht", failed:"Löschen unvollständig"
  },
  zh: {
    title:"此浏览器中的数据", note:"清除所选类别会影响所有语言。项目、草稿、下载、社区身份和已发布的帖子都会保留。可在隐私设置中关闭后续工具使用记录。",
    tools:"固定的工具和使用次数", news:"收藏和已读的新闻", guides:"指南阅读清单", community:"社区阅读清单", chat:"此标签页的助手对话与当前计划",
    present:"有记录", empty:"无记录", unavailable:"无法访问存储", remove:"清除", confirm:"永久删除", cancel:"取消", warn:"此操作无法撤销。", done:"已清除", failed:"部分数据未能删除"
  },
};

type Inventory = Partial<Record<DataGroup, ReturnType<typeof deviceData>>>;
function inspect() {
  const next: Inventory = {};
  for (const group of dataGroups) next[group] = deviceData(group,"inspect");
  return next;
}

export function DeviceData({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [data, setData] = useState<Inventory>({});
  const [pending, setPending] = useState<DataGroup>();
  const [report, setReport] = useState("");
  const status = useRef<HTMLParagraphElement>(null);
  const previous = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const refresh = () => { setData(inspect()); setPending(undefined); setReport(""); };
    const frame = requestAnimationFrame(refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);
  useEffect(() => { if (pending) cancel.current?.focus(); }, [pending]);

  function dismiss() {
    setPending(undefined);
    previous.current?.focus();
  }
  function clear(group: DataGroup) {
    if (pending !== group) return;
    const cleared = deviceData(group,"remove") === "empty";
    setPending(undefined);
    setData(inspect());
    setReport(t[group] + " · " + (cleared ? t.done : t.failed));
    status.current?.focus();
  }

  return <section id="device-data" className="container narrow-container" aria-labelledby="device-title">
    <h2 id="device-title">{t.title}</h2><p>{t.note}</p>
    <ul>{dataGroups.map(group => {
      const state = data[group];
      return <li key={group}>
        <div><strong>{t[group]}</strong><small>{state && t[state]}</small></div>
        <button type="button" aria-expanded={pending === group} disabled={state !== "present"}
          aria-label={t.remove + " · " + t[group]} onClick={event => {
            if (pending === group) return dismiss();
            previous.current = event.currentTarget;
            setReport(""); setPending(group);
          }}>{t.remove}</button>
        {pending === group && <div role="group" aria-label={t[group]} onKeyDown={event => { if (event.key === "Escape") dismiss(); }}>
          <span>{t.warn}</span>
          <button ref={cancel} type="button" onClick={dismiss}>{t.cancel}</button>
          <button type="button" onClick={() => clear(group)}>{t.confirm}</button>
        </div>}
      </li>;
    })}</ul>
    <p tabIndex={-1} ref={status} role="status">{report}</p>
  </section>;
}

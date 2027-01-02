"use client";

import { useEffect, useRef, useState } from "react";
import { briefSummary, directPassages, evidenceNote, reviewAnalysis, sourceList, type Findings } from "../lib/agent-research";
import type { Locale } from "../lib/site";
import "./AgentResearch.css";

export type SearchMode="command"|"auto"|"off";
export const searchPreference="bytequant.research.tab.v1";
const words=(lang:Locale)=>(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[lang];

export function AgentResearch({locale,disabled,mode,change}:{
  locale:Locale; disabled:boolean; mode:SearchMode; change:(mode:SearchMode)=>void;
}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const l=words(locale);
  const options=[
    ["command",l("Komutla","On request","Auf Anfrage","按指令"),l("“Kutup ışıklarını araştır” yazdığınızda doğrudan ararım.","Type “Research the northern lights” to start a search.","Mit „Recherchiere Polarlichter“ startest du direkt eine Suche.","输入“联网搜索极光”即可直接检索。")],
    ["auto",l("Otomatik","Auto","Automatisch","自动"),l("Bu sekmede Hızlı Mod’un yanıtlayamadığı uygun soruları da ararım.","Also search suitable questions Fast mode cannot answer in this tab.","In diesem Tab auch geeignete offene Fragen aus dem Schnellmodus suchen.","本标签页中快速模式无法回答的合适问题也会自动检索。")],
    ["off",l("Yalnızca cihaz","Device only","Nur lokal","仅本机"),l("Web’de aramam. Yeni mesajlar sayfa yenilenince silinir. Araçlara aktardığınız veriler ayrı tutulur.","No web searches. New messages disappear on reload. Data you send to tools is separate.","Keine Websuche. Neue Nachrichten verschwinden beim Neuladen. Werkzeugübergaben bleiben separat.","不联网搜索。刷新后新消息会消失，主动传给工具的数据单独处理。")]
  ] as const;
  return <>
    <button type="button" className="agent-web" disabled={disabled} aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>
      {mode==="command"?l("Web","Web","Web","联网"):mode==="auto"?l("Web açık","Web on","Web an","自动联网"):l("Yerel","Local","Lokal","本机")} ⌄
    </button>
    <dialog ref={dialog} className="bq-research" aria-labelledby="research-heading">
      <header><h2 id="research-heading">{l("Web araştırması","Web research","Webrecherche","联网研究")}</h2>
        <button type="button" aria-label={l("Kapat","Close","Schließen","关闭")} onClick={()=>dialog.current?.close()}>×</button>
      </header>
      {options.map(([id,label,text])=><button type="button" className="search-choice" key={id} aria-pressed={mode===id} onClick={()=>{change(id);dialog.current?.close();}}>
        <strong>{label} {mode===id?"✓":""}</strong><small>{text}</small></button>)}
      <p>{l("Arama terimi ve IP adresi Wikipedia, Wikidata, Crossref ve konuya göre Open Library, OpenAlex, Dünya Bankası, npm, Europe PMC veya Stack Overflow’a iletilir. Küresel deprem listesi USGS’den sorgu metni gönderilmeden alınır. Hava için MET Norway şehir merkezinin koordinatlarını, kur için Frankfurter para birimi kodlarını ve tarihi alır. İkisi de IP adresini görür. Dosya ve sohbet geçmişi eklenmez. Özel bilgi girmeyin.",
        "Search terms and your IP go to Wikipedia, Wikidata, Crossref and, depending on the topic, Open Library, OpenAlex, World Bank, npm, Europe PMC or Stack Overflow. Global earthquake data comes from USGS without sending your query. MET Norway gets city centre coordinates for weather. Frankfurter gets currency codes and the date for rates. Both see your IP. No files or chat history. Avoid private information.",
        "Suchbegriff und IP gehen an Wikipedia, Wikidata, Crossref und je nach Thema Open Library, OpenAlex, Weltbank, npm, Europe PMC oder Stack Overflow. Die weltweite Erdbebenliste kommt ohne Suchtext vom USGS. MET Norway erhält Stadtkoordinaten, Frankfurter Währungscodes und Datum. Beide sehen die IP-Adresse. Ohne Dateien und Chatverlauf. Keine privaten Daten eingeben.",
        "搜索词和 IP 地址会发送到维基百科、Wikidata、Crossref，以及根据主题选择的 Open Library、OpenAlex、世界银行、npm、Europe PMC 或 Stack Overflow。全球地震信息来自 USGS，不发送查询内容。MET Norway 接收市中心坐标，Frankfurter 接收货币代码和日期。两者均可见 IP 地址。不附加历史记录或文件。请勿输入隐私信息。")}</p>
    </dialog>
  </>;
}

type Props={locale:Locale; result:Findings; retry?:()=>void; interpret?:(r:Findings,s:AbortSignal)=>Promise<string>};
export function ResearchBrief({locale,result,retry,interpret}:Props) {
  const l=words(locale);
  const all=sourceList(result);
  const withLinks=(line:string)=>line.split(/(\[\d+\])/u).map((part,i)=>{
    const item=/^\[\d+\]$/u.test(part)?all[Number(part.slice(1,-1))-1]:undefined;
    return item?<a key={i} href={item.href} title={item.title} aria-label={part+" "+item.title}
      target="_blank" rel="noopener noreferrer" className="brief-cite">{part}</a>:part;
  });
  const [note,setNote]=useState("");
  const [working,setWorking]=useState(false);
  const pending=useRef<AbortController|null>(null);
  useEffect(()=>()=>pending.current?.abort(),[]);
  useEffect(()=>{ if (!interpret) pending.current?.abort(); },[interpret]);
  const insight=result.articles.length ? evidenceNote(result,locale) : "";
  const quotes=directPassages(result,locale);
  const record=result.articles.find(s=>s.fact || (s.provider==="Wikidata" && s.excerpt));
  const primary=result.subjects || record?.fact || result.reading || !quotes.length ? briefSummary(result,locale) : "";
  const display=primary.startsWith(result.topic+" — ")?primary.slice(result.topic.length+3):primary;
  const providers=new Set(all.map(a=>a.provider).filter(Boolean));
  async function analyze() {
    if (!interpret || pending.current) return;
    const controller=new AbortController();
    pending.current=controller;
    setWorking(true);setNote("");
    try {
      const draft=await interpret(result,controller.signal);
      if (!controller.signal.aborted) setNote(reviewAnalysis(draft,result) || l(
        "Taslak alıntı veya kaynak kontrolünden geçmedi. Kaynak özetini korudum.",
        "The draft failed quotation or citation checks. The source summary is still available.",
        "Das Zitat oder der Beleg war nicht prüfbar. Die Quellenübersicht bleibt verfügbar.",
        "草稿未通过引文或来源检查，请查看来源摘要。"));
    } catch {
      if (!controller.signal.aborted) setNote(l("Yerel model yanıt veremedi.","Local model unavailable.","Lokales Modell nicht verfügbar.","本机模型未能作答。"));
    } finally { pending.current=null;setWorking(false); }
  }
  // Keep full quotations and their attribution together in Sources when
  // the comparison already has a short factual description for every side.
  const compareWithFacts=result.subjects?.every(subject=>result.articles.some(
    entry=>entry.subject===subject && entry.provider==="Wikidata" && entry.excerpt));
  const citation=(cited:(typeof quotes)[number])=><figure key={cited.href}>
        {result.subjects && <strong>{cited.subject}</strong>}
        <blockquote>“{cited.excerpt}” {withLinks("["+(all.indexOf(cited)+1)+"]")}</blockquote>
        <figcaption><a href={cited.history} target="_blank" rel="noopener noreferrer">{l("Wikipedia yazarları","Wikipedia contributors","Wikipedia-Autoren","维基百科贡献者")}</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a></figcaption>
      </figure>;
  const evidence=quotes.length>0 && <div className="brief-evidence">{quotes.map(citation)}</div>;
  const bulletin=result.reading?.kind==="bulletin";
  return <section className="source-brief" aria-label={result.topic}>
    <div className="brief-head"><span>{bulletin?l("Gündem arşivi","News archive","Nachrichtenarchiv","新闻存档"):l("Web araştırması","Web research","Webrecherche","联网研究")}</span>
      <time dateTime={new Date(result.checkedAt!).toISOString()}>{bulletin?new Date(result.checkedAt!).toLocaleDateString(locale):new Date(result.checkedAt!).toLocaleTimeString(locale,{hour:"2-digit",minute:"2-digit"})}</time>
    </div>
    {!result.subjects && <h3>{result.topic}</h3>}
    {display && (result.subjects ? <div className="brief-compare">{display.split("\n").map((row,i)=>{
      const split=row.indexOf(" — ");
      return <div key={i}><strong>{split<0?row:row.slice(0,split)}</strong>
        {split>=0 && <p>{withLinks(row.slice(split+3))}</p>}</div>;
    })}</div>:<p className="brief-answer">{withLinks(display)}</p>)}
    {record?.provider==="World Bank" && <small>World Development Indicators · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></small>}
    {result.synthesis && <aside className="brief-synthesis"><small>{l("Cihazdaki modelin yorumu · Kaynaklarla doğrula","On-device analysis · Check the sources","Lokale Analyse · Quellen prüfen","本地模型解读 · 请核对来源")}</small><p>{withLinks(result.synthesis)}</p></aside>}
    {result.background && <div className="brief-explainer"><small>{l("ByteQuant açıklaması","ByteQuant explanation","ByteQuant erklärt","ByteQuant 解读")}</small><p>{result.background}</p></div>}
    {insight && <p className="brief-insight">{withLinks(insight)}</p>}
    {result.reading?.kind==="weather" && <small>© MET Norway · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a> · {all[0].provider}</small>}
    {result.reading?.kind==="rate" && <small><a href="https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html" target="_blank" rel="noopener noreferrer">ECB</a> · Frankfurter</small>}
    {!compareWithFacts && evidence}
    {all.length>0 && <>
      <details className="brief-list" open={result.academic || (!quotes.length && !record && !result.reading)}>
        <summary>{l("Kaynaklar","Sources","Quellen","来源")} · {all.length}{providers.size>1 && <span className="brief-indexes">{Array.from(providers).join(" · ")}</span>}</summary>
        {compareWithFacts && evidence}
        {!result.reading && <small>{l("Sohbete [1] yazarak ilk kaydı yeniden inceleyebilirsin.","Type [1] in the chat to inspect the first record.","Gib im Chat [1] ein, um den ersten Eintrag zu prüfen.","在对话中输入 [1] 即可查看第一条记录。")}</small>}
        <ol>{all.map((entry,i)=><li key={entry.href}><a href={entry.href} target="_blank" rel="noopener noreferrer">
          <b>{i+1}</b><span>{entry.title}<small>{[entry.provider,entry.journal,entry.year].filter(Boolean).join(" · ")}</small></span><svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65"><path d="M4 16 16 4M5 4h11v11"/></svg>
        </a>
          {!quotes.includes(entry) && entry.excerpt && entry.provider==="Wikipedia" && entry.history &&
            <div className="brief-evidence">{citation(entry)}</div>}
          {record?.href!==entry.href && entry.provider==="Wikidata" && entry.excerpt && !result.subjects &&
            <p>{entry.excerpt}</p>}
        </li>)}</ol>
      </details>
      {result.articles.length>0 && result.papers.length>0 && <small>{l("Yayınlar başlık ve künyeye göre seçildi. Tam metin incelenmedi.","Publications matched by metadata. Full texts were not reviewed.","Publikationen nach Metadaten ausgewählt. Volltexte wurden nicht geprüft.","文献根据元数据匹配，未审阅全文。")}</small>}
    </>}
    {result.failed.length>0 && all.length>0 && <small>{l("Yanıt alınamadı","Unavailable","Nicht erreichbar","无法访问")} · {result.failed.join(", ")}</small>}
    {note && <aside role="status"><strong>{l("Qwen yorumu · Kaynaklarla doğrulayın","Qwen analysis · Verify with sources","Qwen-Einordnung · Belege prüfen","Qwen 解读 · 请核对来源")}</strong><p>{note}</p></aside>}
    <div className="brief-actions">
      {working?<button type="button" onClick={()=>pending.current?.abort()}>{l("Yorumu durdur","Stop analysis","Analyse stoppen","停止分析")}</button>
        : interpret && !result.synthesis && quotes.length>0 && <button type="button" onClick={()=>void analyze()}>{l("Qwen ile yorumla","Analyze with Qwen","Mit Qwen auswerten","用 Qwen 解读")}</button>}
      {!working && !bulletin && retry && (!all.length || !!result.failed.length || !!result.reading) && <button type="button" onClick={retry}>{l("Tekrar ara","Search again","Erneut suchen","重新搜索")}</button>}
    </div>
  </section>;
}

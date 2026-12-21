"use client";

import { useEffect, useRef, useState } from "react";
import { compareSources, reviewAnalysis, publicTopic, research, type Findings } from "../lib/agent-research";
import type { Locale } from "../lib/site";
import "./AgentResearch.css";

type Props = {
  locale:Locale;
  disabled:boolean;
  interpret?:(results:Findings,signal:AbortSignal)=>Promise<string>;
};

export function AgentResearch({locale,disabled,interpret}:Props) {
  const dialog=useRef<HTMLDialogElement>(null);
  const pending=useRef<AbortController|null>(null);
  const [topic,setTopic]=useState("");
  const [results,setResults]=useState<Findings>();
  const [note,setNote]=useState("");
  const [working,setWorking]=useState(false);
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const title=l("Web araştırması","Web research","Webrecherche","联网研究");
  const stop=()=>{ pending.current?.abort(); pending.current=null; setWorking(false); };
  useEffect(()=>()=>pending.current?.abort(),[]);

  async function run(existing?:Findings) {
    if (pending.current) return;
    const task=new AbortController();
    pending.current=task;
    setWorking(true);
    setNote("");
    if (!existing) setResults(undefined);
    try {
      if (existing && interpret) {
        const answer=await interpret(existing,task.signal);
        if (!task.signal.aborted) setNote(reviewAnalysis(answer,existing) || l("Atıf veya alıntı kontrolünü geçen bir yorum üretemedim. Yukarıdaki karşılaştırmayı ve kaynakları inceleyin.","No analysis passed the citation and quotation checks. See the comparison and sources.","Keine Einordnung hat die Quellen- und Zitatprüfung bestanden. Prüfe den Vergleich und die Quellen.","解读未通过来源或引文检查，请查看上方对比和来源。"));
      } else {
        const found=await research(topic,locale,task.signal);
        if (!task.signal.aborted) setResults(found);
      }
    } catch {
      if (!task.signal.aborted) setNote(l("İşlem tamamlanamadı. Tekrar deneyin.","Could not finish. Try again.","Vorgang fehlgeschlagen. Erneut versuchen.","操作失败，请重试。"));
    } finally { if (task===pending.current) stop(); }
  }

  const sources=results?[...results.articles,...results.papers]:[];
  const busy=l("Aranıyor…","Searching…","Suche läuft…","正在搜索…");
  const reading=l("Cihazda karşılaştırılıyor…","Comparing on this device…","Lokaler Vergleich…","正在本机对比…");
  return <>
    <button type="button" className="agent-web" disabled={disabled} aria-haspopup="dialog" aria-label={title}
      onClick={()=>dialog.current?.showModal()}>{l("Araştır","Research","Recherche","研究")}</button>
    <dialog ref={dialog} className="bq-research" aria-labelledby="research-heading" onClose={()=>{
      stop();setTopic("");setResults(undefined);setNote("");
    }}>
      <header><h2 id="research-heading">{title}</h2>
        <button type="button" aria-label={l("Kapat","Close","Schließen","关闭")} onClick={()=>dialog.current?.close()}>×</button>
      </header>
      <form onSubmit={event=>{event.preventDefault();if (publicTopic(topic)) void run();}}>
        <label htmlFor="research-topic">{l("Konu veya anahtar kelime","Topic or keywords","Thema oder Suchbegriffe","主题或关键词")}</label>
        <input id="research-topic" autoComplete="off" spellCheck="false" type="search" value={topic} disabled={working}
          placeholder={l("Örn. güneş enerjisi","e.g. solar power","z. B. Sonnenenergie","例如太阳能")} maxLength={120}
          onChange={event=>{setTopic(event.target.value);setResults(undefined);setNote("");}} aria-describedby="research-privacy"/>
        <p id="research-privacy">{l("Aradığında Wikipedia ve Crossref bu alanı ve IP adresini görür. Sohbet ve dosyalar gönderilmez. Kişisel bilgi yazma.",
          "When you search, Wikipedia and Crossref see this field and your IP address. Chat and files stay local. Omit personal details.",
          "Bei der Suche erhalten Wikipedia und Crossref diesen Suchtext und deine IP-Adresse. Chat und Dateien bleiben lokal. Keine persönlichen Daten eingeben.",
          "搜索时，维基百科和 Crossref 会收到此处的搜索词和你的 IP 地址。聊天和文件保留在本机。请勿输入个人信息。")}</p>
        {topic.trim() && !publicTopic(topic) && <p role="alert">{l("Yalnızca herkese açık bir konu gir.","Enter a public topic only.","Nur ein öffentliches Thema eingeben.","仅输入公开主题。")}</p>}
        <button className="research-submit" disabled={working||!publicTopic(topic)}>{l("Kaynaklarda ara","Search sources","Quellen suchen","检索来源")}</button>
      </form>
      {working && <button type="button" onClick={stop}>{l("Durdur","Stop","Stoppen","停止")}</button>}
      <div role="status">{working?(results?reading:busy):results?.failed.length?
        l("Erişilemedi","Unavailable","Nicht erreichbar","无法访问")+" · "+results.failed.join(", "):null}</div>
      {results && !sources.length && results.failed.length<2 && <p>{l("Eşleşme bulunamadı. Daha kısa bir terim dene.","No matches. Try a shorter term.","Keine Treffer. Versuche einen kürzeren Begriff.","没有匹配结果，请尝试更短的词。")}</p>}
      {results && sources.length>0 && <>
        <section className="research-summary">
          <h3>{l("Kaynak karşılaştırması","Source comparison","Quellenvergleich","来源对比")}</h3>
          {compareSources(results,locale).map(line=><p key={line}>{line}</p>)}
          {interpret && results.articles.some(a=>a.excerpt) && <button type="button" disabled={working} onClick={()=>void run(results)}>
            {l("Qwen ile cihazda yorumla","Interpret locally with Qwen","Mit Qwen lokal einordnen","用本机 Qwen 解读")}</button>}
        </section>
        {note && <aside><strong>{l("Qwen yorumu · Kaynaklarla doğrula","Qwen analysis · Check against sources","Qwen-Einordnung · Mit Quellen abgleichen","Qwen 解读 · 请核对来源")}</strong><p>{note}</p></aside>}
        <ol>{sources.map((entry,i)=><li key={entry.href}>
          <small>[{i+1}] {entry.history?"Wikipedia":"Crossref · DOI"} {entry.year} {entry.journal}</small>
          <a href={entry.href} target="_blank" rel="noopener noreferrer">{entry.title} ↗</a>
          {entry.excerpt && <blockquote>{entry.excerpt}</blockquote>}
          {entry.history && <small><a href={entry.history} target="_blank" rel="noopener noreferrer">{l("Madde yazarları","Contributors","Mitwirkende","条目作者")}</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a></small>}
        </li>)}</ol>
      </>}
      {!results && note && <p role="alert">{note}</p>}
    </dialog>
  </>;
}

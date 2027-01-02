"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { ToolCategory } from "../lib/tools";
import { pathFor, toolPath, type Locale } from "../lib/site";
import { ToolIcon } from "./ToolIcon";

import { fold, taskForQuery, relevance, searchTerms } from "../lib/search-text";
import { privateOrInstruction } from "../lib/agent-guard";
import { shareable, transferText } from "../lib/tool-transfer";
import { agentShortcut } from "../lib/agent-shortcuts";
import { LineIcon } from "./LineIcon";
import { homeTask, homeTasks } from "../lib/home-search";
import { useRouter } from "next/navigation";

export type HomeToolSummary = { slug: string; category: ToolCategory; mark: string; title: string; short: string; categoryLabel: string };

const aliases: Record<string, string> = {
  "birim-fiyat-karsilastirici": "hangisi daha ucuz kilo fiyatı hesapla market karşılaştır which cheaper grocery price per kg günstiger vergleichen 哪个更便宜 单价",
  "bahsis-hesap-bolusturucu": "hesabı böl hesap paylaş yemek split a bill dinner rechnung teilen 分摊账单",
  "kira-paylasim-hesaplayici": "ev arkadaşı kirayı böl shared flat split rent miete aufteilen 分摊房租",
  "tarif-olceklendirici": "tarifi kişilik porsiyon değiştir kaç kişiye yeter adjust recipe portions rezept umrechnen 调整食谱",
  "pomodoro-oturum-planlayici": "ders çalışma planı mola odaklan study timer lernzeit 学习计划",
  "not-ortalamasi-hesaplayici": "sınav karne ortalama kaç puan grade average notenschnitt 平均分",
  "pdf-birlestirme": "pdf birleştir dosyaları tek dosya merge combine join zusammenfügen verbinden 合并",
  "pdf-bolme": "pdf ayır böl sayfa çıkar split extract seiten trennen 拆分",
  "gorsel-sikistirici": "resim fotoğraf küçült boyut sıkıştır image photo reduce size compress bild verkleinern 压缩图片",
  "gorselden-pdf": "jpg png fotoğraf resim pdf çevir dönüştür photo image to pdf bild 图片转",
  "metin-temizleyici": "fazla boşluk temizle remove spaces leerzeichen 清理空格",
  "kvkk-veri-maskeleyici": "kişisel verileri gizle hide email phone verbergen 隐藏",
  "aksiyon-maddesi-cikarici": "toplantı notlarından görev çıkar meeting notes tasks aufgaben 会议任务",
  "csv-inceleyici": "excel tablo aç sütun table open tabelle 打开表格",
  "metin-farki-diff": "iki metni karşılaştır fark bul compare texts vergleichen 比较",
};

export type GuideHit = { title: string; href: string; topic: string };
export function HeroToolSearch({ locale, tools, placeholder, guides, home = false }: { guides?: GuideHit[]; locale: Locale; tools: HomeToolSummary[]; placeholder?: string; home?: boolean }) {
  const t = {
    tr: { label: "Rehberlerde ve araçlarda ara", placeholder: "JSON, PDF, KVKK, regex…", hint: "Yazmaya başlayın; sonuçlar cihazınızda anında filtrelenir.", all: "Tüm araçları göster", empty: "Sonuç bulunamadı. Daha kısa bir terim deneyin." },
    en: { label: "Search guides and tools", placeholder: "JSON, PDF, privacy, regex…", hint: "Start typing; results are filtered instantly on your device.", all: "View every tool", empty: "No tool matched that phrase. Try a shorter term." },
    de: { label: "Ratgeber und Werkzeuge suchen", placeholder: "JSON, PDF, Datenschutz, Regex…", hint: "Einfach tippen; Ergebnisse werden sofort auf dem Gerät gefiltert.", all: "Alle Werkzeuge", empty: "Kein Werkzeug passt. Versuchen Sie einen kürzeren Begriff." },
    zh: { label: "搜索指南和工具", placeholder: "JSON、PDF、隐私、正则…", hint: "开始输入，结果会立即在设备上筛选。", all: "查看全部工具", empty: "没有匹配工具，请尝试更短的关键词。" },
  }[locale];
  const ui = {
    tr: { clear: "Aramayı temizle", tools: "Araçlar", guides: "Rehberler", hint: "Araç veya konu yaz. Sonuçlar bu cihazda bulunur.", keys: "Klavyede oklarla ilerle, Enter ile aç.", count: (n: number) => `${n} öneri` },
    en: { clear: "Clear search", tools: "Tools", guides: "Guides", hint: "Type a task or topic. Results stay on this device.", keys: "Use arrow keys to move and Enter to open.", count: (n: number) => `${n} suggestions` },
    de: { clear: "Suche leeren", tools: "Werkzeuge", guides: "Ratgeber", hint: "Aufgabe oder Thema eingeben. Die Suche bleibt auf diesem Gerät.", keys: "Mit Pfeiltasten navigieren und mit Enter öffnen.", count: (n: number) => `${n} Vorschläge` },
    zh: { clear: "清除搜索", tools: "工具", guides: "指南", hint: "输入任务或主题。搜索在当前设备上完成。", keys: "用方向键选择，按回车打开。", count: (n: number) => `${n} 条建议` },
  }[locale];
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const searchRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const resultsId = useId();
  const helpId = useId();
  const router = useRouter();
  const terms=useMemo(()=>searchTerms(query),[query]);
  const readings=useMemo(() => terms.length ? (guides ?? []).map(g=>({g,rank:relevance(terms,fold(g.title),fold(g.topic))}))
    .filter(item=>item.rank>=0).sort((a,b)=>b.rank-a.rank).slice(0,3).map(item=>item.g) : [], [guides, terms]);
  const index=useMemo(()=>tools.map(tool=>({
    tool,title:fold(tool.title),keywords:fold([aliases[tool.slug],tool.slug,tool.short,tool.categoryLabel].join(" "))
  })),[tools]);
  const task = home ? homeTask(query, locale) : taskForQuery(query);
  const results = useMemo(() => {
    if (!terms.length) return [];
    return index.map(({tool,title,keywords})=>{
      return { tool, score: tool.slug===task ? 1000 : relevance(terms,title,keywords) };
    }).filter((item) => item.score >= 0).sort((a, b) => b.score - a.score || a.tool.title.localeCompare(b.tool.title)).slice(0, 7);
  }, [task, terms, index]);

  const suggest = home && !query.trim();
  const active = expanded && (suggest || query.trim().length > 0);
  const shortcut = agentShortcut(query,locale);
  const draft=query.trim();
  const canAsk=active && !suggest && !shortcut && draft.length>=3 && draft.length<=320 &&
    shareable("site-search",draft) && !privateOrInstruction(draft);
  const agentPath=pathFor(locale,"agent");
  const count = suggest ? homeTasks.length : results.length + readings.length + (shortcut?1:0);
  const prompt = {tr:"Ne yapmak istiyorsun?", en:"What do you need to do?", de:"Was möchtest du tun?", zh:"你想做什么？"}[locale];
  const suggestion = home && task ? homeTasks.find(item => item.slug === task) : undefined;
  const firstHref = shortcut?.href ?? (results.length ? toolPath(locale, results[0].tool.slug) : readings[0]?.href);
  useEffect(() => {
    if (!active) return;
    const dismissOutside = (event: MouseEvent) => {
      if (event.target instanceof Node && !searchRef.current?.contains(event.target)) setExpanded(false);
    };
    document.addEventListener("click", dismissOutside, true);
    return () => document.removeEventListener("click", dismissOutside, true);
  }, [active]);
  function update(value: string) {
    if (resultsRef.current) resultsRef.current.scrollTop = 0;
    setQuery(value);
    setExpanded(true);
  }
  function move(event: React.KeyboardEvent<HTMLFormElement>) {
    if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Escape" && active) {
      event.preventDefault();
      event.stopPropagation();
      inputRef.current?.focus();
      setExpanded(false);
      return;
    }
    if (!["ArrowUp", "ArrowDown"].includes(event.key)) return;
    if (!active && (home || query.trim()) && event.target === inputRef.current) {
      event.preventDefault();
      setExpanded(true);
      const last = event.key === "ArrowUp";
      requestAnimationFrame(() => {
        if (document.activeElement !== inputRef.current) return;
        const choices = resultsRef.current?.querySelectorAll<HTMLElement>("a,button");
        if (choices?.length) choices[last ? choices.length - 1 : 0].focus();
      });
      return;
    }
    const links = [...event.currentTarget.querySelectorAll<HTMLElement>(".hero-tool-results :is(a,button)")];
    if (!links.length) return;
    event.preventDefault();
    const current = links.indexOf(document.activeElement as HTMLElement);
    const next = event.key === "ArrowDown" ? current + 1 : current < 0 ? links.length - 1 : current - 1;
    (links[next] ?? inputRef.current)?.focus();
  }
  return <form ref={searchRef} className="hero-tool-search" role="search" aria-label={t.label} onKeyDown={move}
    onBlur={(event) => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setExpanded(false); }}
    onSubmit={(event) => {
      event.preventDefault();
      if ((!home && !active) || !firstHref) {
        inputRef.current?.focus();
        setExpanded(true);
        return;
      }
      if(shortcut?.id==="design-studio") window.location.assign(firstHref);
      else router.push(firstHref);
    }}>
    <label>
      <svg width="19" height="19" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="8.5" cy="8.5" r="4.5" stroke="currentColor" strokeWidth="1.7" fill="none"/><path d="m12 12 4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
      <span className="sr-only">{t.label}</span>
      <input ref={inputRef} type="search" value={query} onChange={(event) => update(event.target.value)} onFocus={() => setExpanded(true)} onClick={() => setExpanded(true)}
        placeholder={placeholder ?? t.placeholder} autoComplete="off" maxLength={160} aria-controls={active ? resultsId : undefined} aria-describedby={helpId} />
    </label>
    {home && query && <button className="home-search-clear" type="button" aria-label={ui.clear} onClick={() => { update(""); inputRef.current?.focus(); }}>×</button>}
    {home && <button type="submit" className="home-search-submit" aria-label={firstHref ? (shortcut?.title ?? results[0]?.tool.title ?? readings[0]?.title) : t.label}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
    </button>}
    <small id={helpId}>{home ? <span className="sr-only">{ui.hint}</span> : t.hint}</small>
    <span className="sr-only" role="status">{active ? count ? ui.count(count) : t.empty : ""}</span>
    {active && <div className="hero-tool-results" id={resultsId} ref={resultsRef}>
      {suggest ? <>
        <p className="home-search-group">{prompt}</p>
        {homeTasks.map(({ slug, question }) => <button type="button" className="home-example" key={slug}
          onClick={() => { update(question[locale]); inputRef.current?.focus(); }}>{question[locale]}</button>)}
      </> : count ? <>
        {shortcut && <a href={shortcut.href}><LineIcon name={shortcut.id==="design-studio"?"studio":"spark"}/>
          <span><strong>{shortcut.title}</strong><small>{shortcut.detail}</small></span></a>}
        {home && results.length > 0 && <p className="home-search-group">{ui.tools}</p>}
        {results.map(({ tool }) => <Link prefetch={false} key={tool.slug} href={toolPath(locale, tool.slug)}><ToolIcon tool={tool} size="sm" /><span><strong>{tool.title}</strong><small>{suggestion?.slug === tool.slug ? suggestion.tip[locale] : tool.short}</small></span><b aria-hidden="true">→</b></Link>)}
        {home && readings.length > 0 && <p className="home-search-group">{ui.guides}</p>}
        {readings.map(g => <Link prefetch={false} key={g.href} href={g.href}><b aria-hidden="true">→</b><span><strong>{g.title}</strong><small>{ui.guides} · {g.topic}</small></span></Link>)}
        <Link prefetch={false} className="hero-search-all" href={pathFor(locale, "tools")}>{t.all} · {tools.length} →</Link>
        {home && <p className="home-search-keys" aria-hidden="true">{ui.keys}</p>}
      </> : <div className="search-rescue"><p>{t.empty}</p>{["pdf","csv","json","webp"].map(term=><button type="button" key={term} onClick={()=> { update(term); inputRef.current?.focus(); }}>{term.toUpperCase()}</button>)}</div>}
      {canAsk && <button type="button" className="search-with-agent" onClick={()=>{
        if(!transferText("site-search","agent",draft,agentPath))window.location.assign(agentPath);
      }}><LineIcon name="spark"/>{{
        tr:"ByteQuant AI’da taslak olarak aç",en:"Open as a draft in ByteQuant AI",
        de:"Als Entwurf in ByteQuant AI öffnen",zh:"在 ByteQuant AI 中打开草稿"
      }[locale]}<span aria-hidden="true">→</span></button>}
    </div>}
  </form>;
}

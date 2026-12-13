"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ToolCategory } from "../lib/tools";
import { pathFor, toolPath, type Locale } from "../lib/site";
import { ToolIcon } from "./ToolIcon";

import { fold, taskForQuery, relevance, searchTerms } from "../lib/search-text";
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
export function HeroToolSearch({ locale, tools, placeholder, guides }: { guides?: GuideHit[]; locale: Locale; tools: HomeToolSummary[]; placeholder?: string }) {
  const t = {
    tr: { label: "Rehberlerde ve araçlarda ara", placeholder: "JSON, PDF, KVKK, regex…", hint: "Yazmaya başlayın; sonuçlar cihazınızda anında filtrelenir.", all: "Tüm araçları göster", empty: "Sonuç bulunamadı. Daha kısa bir terim deneyin." },
    en: { label: "Search guides and tools", placeholder: "JSON, PDF, privacy, regex…", hint: "Start typing; results are filtered instantly on your device.", all: "View every tool", empty: "No tool matched that phrase. Try a shorter term." },
    de: { label: "Ratgeber und Werkzeuge suchen", placeholder: "JSON, PDF, Datenschutz, Regex…", hint: "Einfach tippen; Ergebnisse werden sofort auf dem Gerät gefiltert.", all: "Alle Werkzeuge", empty: "Kein Werkzeug passt. Versuchen Sie einen kürzeren Begriff." },
    zh: { label: "搜索指南和工具", placeholder: "JSON、PDF、隐私、正则…", hint: "开始输入，结果会立即在设备上筛选。", all: "查看全部工具", empty: "没有匹配工具，请尝试更短的关键词。" },
  }[locale];
  const [query, setQuery] = useState("");
  const router = useRouter();
  const terms=useMemo(()=>searchTerms(query),[query]);
  const readings=(guides ?? []).map(g=>({g,rank:relevance(terms,fold(g.title),fold(g.topic))}))
    .filter(item=>item.rank>=0).sort((a,b)=>b.rank-a.rank).slice(0,3).map(item=>item.g);
  const index=useMemo(()=>tools.map(tool=>({
    tool,title:fold(tool.title),keywords:fold([aliases[tool.slug],tool.slug,tool.short,tool.categoryLabel].join(" "))
  })),[tools]);
  const results = useMemo(() => {
    if (!terms.length) return [];
    const task=taskForQuery(query);
    return index.map(({tool,title,keywords})=>{
      return { tool, score: tool.slug===task ? 1000 : relevance(terms,title,keywords) };
    }).filter((item) => item.score >= 0).sort((a, b) => b.score - a.score || a.tool.title.localeCompare(b.tool.title)).slice(0, 7);
  }, [query, terms, index]);
  function move(event: React.KeyboardEvent) {
    if(event.nativeEvent.isComposing) return;
    const root=event.currentTarget;
    const input=root.querySelector("input");
    if(event.key==="Escape"){setQuery("");input?.focus();return;}
    if(!["ArrowUp","ArrowDown"].includes(event.key))return;
    const links=Array.from(root.querySelectorAll<HTMLAnchorElement>(".hero-tool-results a"));
    if(!links.length)return;
    event.preventDefault();
    const i=links.indexOf(document.activeElement as HTMLAnchorElement);
    if(event.key==="ArrowUp"&&i===0)input?.focus();
    else links[event.key==="ArrowDown"?(i+1)%links.length:i<0?links.length-1:i-1].focus();
  }
  const active = query.trim().length > 0;
  return <div className="hero-tool-search" role="search" onKeyDown={move}>
    <label><span aria-hidden="true">⌕</span><span className="sr-only">{t.label}</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={placeholder ?? t.placeholder} autoComplete="off" aria-controls={active ? "hero-tool-results" : undefined}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Enter" && (results[0] || readings.length)) router.push(results.length ? toolPath(locale, results[0].tool.slug) : readings[0].href);
      }} />{active && (results.length > 0 || !!readings.length) && <kbd>↵</kbd>}</label>
    <small>{t.hint}</small>
    {active && <div className="hero-tool-results" id="hero-tool-results" aria-live="polite">{results.length || readings.length ? <>{results.map(({ tool }) => <Link key={tool.slug} href={toolPath(locale, tool.slug)}><ToolIcon tool={tool} size="sm" /><span><strong>{tool.title}</strong><small>{tool.short}</small></span><b>→</b></Link>)}{readings.map(g => <Link key={g.href} href={g.href}><b>↳</b><span><strong>{g.title}</strong><small>{({tr:"Rehber",en:"Guide",de:"Ratgeber",zh:"指南"})[locale]} · {g.topic}</small></span></Link>)}<Link className="hero-search-all" href={pathFor(locale, "tools")}>{t.all} · {tools.length} →</Link></> : <div className="search-rescue"><p>{t.empty}</p>{["pdf","csv","json","webp"].map(term=><button type="button" key={term} onClick={()=>setQuery(term)}>{term.toUpperCase()}</button>)}</div>}</div>}
  </div>;
}

"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ToolCategory } from "../lib/tools";
import { pathFor, toolPath, type Locale } from "../lib/site";
import { ToolIcon } from "./ToolIcon";

import { fold, taskForQuery } from "../lib/search-text";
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
  const matches = (value: string) => /[\p{L}\p{N}]/u.test(query) && fold(query).replace(/[?？!,。]/gu," ").trim().split(/\s+/u).every(term => fold(value).includes(term));
  const readings = query.trim() ? (guides ?? []).filter(g => matches(g.title + " " + g.topic)).slice(0, 3) : [];
  const results = useMemo(() => {
    const terms = fold(query).replace(/[?？!,。]/gu," ").trim().split(/\s+/u).filter(Boolean);
    if (!terms.length) return [];
    const task=taskForQuery(query);
    return tools.map((tool) => {
      const title = fold(tool.title);
      const haystack = `${fold(aliases[tool.slug] ?? "")} ${title} ${fold(tool.slug)} ${fold(tool.short)} ${fold(tool.categoryLabel)}`;
      const exact = terms.every((term) => haystack.includes(term)) ? terms.reduce((score, term) => score + (title.startsWith(term) ? 8 : title.includes(term) ? 5 : 2), 0) : -1;
      return { tool, score: tool.slug===task ? 1000 : exact };
    }).filter((item) => item.score >= 0).sort((a, b) => b.score - a.score || a.tool.title.localeCompare(b.tool.title)).slice(0, 7);
  }, [query, tools]);
  const active = query.trim().length > 0;
  return <div className="hero-tool-search" role="search">
    <label><span aria-hidden="true">⌕</span><span className="sr-only">{t.label}</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={placeholder ?? t.placeholder} autoComplete="off" aria-controls={active ? "hero-tool-results" : undefined}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Escape") setQuery("");
        if (event.key === "Enter" && (results[0] || readings.length)) router.push(results.length ? toolPath(locale, results[0].tool.slug) : readings[0].href);
      }} />{active && (results.length > 0 || !!readings.length) && <kbd>↵</kbd>}</label>
    <small>{t.hint}</small>
    {active && <div className="hero-tool-results" id="hero-tool-results" aria-live="polite">{results.length || readings.length ? <>{results.map(({ tool }) => <Link key={tool.slug} href={toolPath(locale, tool.slug)}><ToolIcon tool={tool} size="sm" /><span><strong>{tool.title}</strong><small>{tool.categoryLabel}</small></span><b>→</b></Link>)}{readings.map(g => <Link key={g.href} href={g.href}><b>↳</b><span><strong>{g.title}</strong><small>{({tr:"Rehber",en:"Guide",de:"Ratgeber",zh:"指南"})[locale]} · {g.topic}</small></span></Link>)}<Link className="hero-search-all" href={pathFor(locale, "tools")}>{t.all} · {tools.length} →</Link></> : <p>{t.empty}</p>}</div>}
  </div>;
}

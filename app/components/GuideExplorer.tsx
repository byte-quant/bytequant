"use client";

import "./GuideExplorer.css";
import { fold } from "../lib/search-text";
import { useListPosition } from "./useListPosition";
import { useReadingList } from "./useReadingList";
import Link from "next/link";
import { LineIcon } from "./LineIcon";
import { useCallback, useRef, useMemo, useState, useSyncExternalStore } from "react";

const subscribe = () => () => {};

type ExplorerLocale = "tr" | "en" | "de" | "zh";
type GuideKind = "localized" | "english";

export type GuideExplorerItem = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  topics: string[];
  readTime: string;
  date?: string;
  formattedDate?: string;
  href: string;
  hrefLang?: string;
  languageLabel?: string;
  kind?: GuideKind;
};

const copy = {
  tr: {
    searchLabel: "Rehberlerde ara",
    searchPlaceholder: "Örn. PDF, KVKK, JSON veya erişilebilirlik",
    categoryLabel: "Konu seçin",
    allCategories: "Tüm konular",
    scopeLabel: "İçerik dili",
    allScopes: "Tümü",
    localized: "Türkçe",
    english: "İngilizce özgün",
    result: "rehber bulundu",
    visible: "gösteriliyor",
    clear: "Filtreleri temizle",
    emptyTitle: "Bu aramayla eşleşen rehber yok",
    emptyText: "Daha kısa bir ifade deneyin veya konu filtresini temizleyin.",
    read: "Rehberi oku",
    more: "Daha fazla rehber göster",
  },
  en: {
    searchLabel: "Search the guides",
    searchPlaceholder: "Try PDF, GDPR, JSON, or accessibility",
    categoryLabel: "Choose a topic",
    allCategories: "All topics",
    scopeLabel: "Content language",
    allScopes: "All",
    localized: "English",
    english: "English original",
    result: "guides found",
    visible: "shown",
    clear: "Clear filters",
    emptyTitle: "No guide matches this search",
    emptyText: "Try a shorter phrase or clear the topic filter.",
    read: "Read guide",
    more: "Show more guides",
  },
  de: {
    searchLabel: "Ratgeber durchsuchen",
    searchPlaceholder: "Zum Beispiel PDF, DSGVO, JSON oder Barrierefreiheit",
    categoryLabel: "Thema auswählen",
    allCategories: "Alle Themen",
    scopeLabel: "Inhaltssprache",
    allScopes: "Alle",
    localized: "Deutsch",
    english: "Englisches Original",
    result: "Ratgeber gefunden",
    visible: "angezeigt",
    clear: "Filter zurücksetzen",
    emptyTitle: "Kein Ratgeber passt zu dieser Suche",
    emptyText: "Versuchen Sie einen kürzeren Begriff oder setzen Sie den Themenfilter zurück.",
    read: "Ratgeber lesen",
    more: "Weitere Ratgeber anzeigen",
  },
  zh: {
    searchLabel: "搜索指南",
    searchPlaceholder: "例如 PDF、隐私、JSON 或无障碍",
    categoryLabel: "选择主题",
    allCategories: "全部主题",
    scopeLabel: "内容语言",
    allScopes: "全部",
    localized: "简体中文",
    english: "英文原文",
    result: "篇指南",
    visible: "篇已显示",
    clear: "清除筛选",
    emptyTitle: "没有符合条件的指南",
    emptyText: "请尝试更短的关键词，或清除主题筛选。",
    read: "阅读指南",
    more: "显示更多指南",
  },
} satisfies Record<ExplorerLocale, Record<string, string>>;

const localeTags: Record<ExplorerLocale, string> = { tr: "tr-TR", en: "en-US", de: "de-DE", zh: "zh-CN" };

export function GuideExplorer({ items, locale, initialVisible = 6 }: { items: GuideExplorerItem[]; locale: ExplorerLocale; initialVisible?: number }) {
  const text = copy[locale];
  const gridRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const [savedOnly, setSavedOnly] = useState(false);
  const { stored, toggle, temporary } = useReadingList(locale, items);
  const [category, setCategory] = useState("all");
  const [scope, setScope] = useState<"all" | GuideKind>("all");
  const [visibleCount, setVisibleCount] = useState(initialVisible);
  const categories = useMemo(() => [...new Set(items.flatMap((item) => item.topics))].sort((a, b) => a.localeCompare(b, localeTags[locale])), [items, locale]);
  const restorePosition = useCallback((facet: string, depth: number) => {
    setCategory(categories.find(name => name === facet) ?? "all");
    setVisibleCount(Math.max(initialVisible,Math.min(depth,items.length)));
  }, [initialVisible, categories,items.length]);
  useListPosition(category, visibleCount, restorePosition);
  const hasLanguageScopes = items.some((item) => item.kind === "english") && items.some((item) => item.kind === "localized");
  const normalizedQuery = fold(query.trim().toLocaleLowerCase(localeTags[locale]));
  const terms = useMemo(() => normalizedQuery.split(/\s+/u), [normalizedQuery]);
  const filtered = useMemo(() => items.filter((item) => {
    const matchesCategory = category === "all" || item.topics.includes(category);
    const matchesScope = scope === "all" || item.kind === scope;
    const haystack = fold(`${item.title} ${item.excerpt} ${item.category} ${item.topics.join(" ")}`.toLocaleLowerCase(localeTags[locale]));
    return (!savedOnly || stored.includes(item.href)) && matchesCategory && matchesScope && terms.every((term) => haystack.includes(term));
  }), [category, items, locale, terms, scope, savedOnly, stored]);
  const shown = Math.min(visibleCount, filtered.length);
  const reset = () => {
    setSavedOnly(false);
    setQuery("");
    setCategory("all");
    setScope("all");
    setVisibleCount(initialVisible);
  };

  return (
    <div className="guide-explorer" data-guide-explorer="progressive">
      <noscript><style>{`
        @layer base {
          .desk .guide-explorer .guide-explorer-card[hidden] { display:grid !important; }
        }
        .desk .guide-explorer :is(.desk-reading,.guide-explorer-toolbar,.guide-explorer-summary,.guide-scope-row,.guide-show-more,.desk-save) { display:none; }
      `}</style></noscript>
      <div className="desk-links desk-reading">
        <button type="button" aria-pressed={savedOnly} onClick={() => {setSavedOnly(!savedOnly); setVisibleCount(initialVisible);}}><LineIcon name="save" /> {({tr:"Okuma listem",en:"Reading list",de:"Leseliste",zh:"阅读清单"})[locale]} · {ready ? stored.length : 0}</button>
        {["PDF", "CSV", "JSON", ({tr:"Yapay zeka",en:"AI",de:"KI",zh:"AI"})[locale]].filter(key => items.some(i => fold(i.title).includes(fold(key)))).map(key =>
          <button type="button" key={key} aria-pressed={query === key} onClick={() => { reset(); setQuery(query === key ? "" : key); }}>{key}</button>)}
        {temporary && <small role="status">{({tr:"Liste yalnızca bu sekmede tutuluyor",en:"List available in this tab only",de:"Liste nur in diesem Tab",zh:"清单仅在本页有效"})[locale]}</small>}
      </div>
      <div className="guide-explorer-toolbar">
        <label className="guide-search-field">
          <span>{text.searchLabel}</span>
          <span className="guide-search-control">
            <LineIcon name="search" />
            <input
              type="search"
              value={query}
              placeholder={text.searchPlaceholder}
              onChange={(event) => { setQuery(event.target.value); setVisibleCount(initialVisible); }}
              autoComplete="off"
            />
          </span>
        </label>
        <label className="guide-category-field">
          <span>{text.categoryLabel}</span>
          <select value={category} onChange={(event) => { setCategory(event.target.value); setVisibleCount(initialVisible); }}>
            <option value="all">{text.allCategories}</option>
            {categories.map((item) => <option value={item} key={item}>{item}</option>)}
          </select>
        </label>
      </div>
      {hasLanguageScopes ? (
        <div className="guide-scope-row" role="group" aria-label={text.scopeLabel}>
          {(["all", "localized", "english"] as const).map((value) => (
            <button
              type="button"
              key={value}
              className={scope === value ? "is-active" : undefined}
              aria-pressed={scope === value}
              onClick={() => { setScope(value); setVisibleCount(initialVisible); }}
            >
              {value === "all" ? text.allScopes : text[value]}
            </button>
          ))}
        </div>
      ) : null}
      <div className="guide-explorer-summary">
        <p role="status" aria-live="polite"><strong>{filtered.length}</strong> {text.result} · <strong>{shown}</strong> {text.visible}</p>
        {(savedOnly || query || category !== "all" || scope !== "all") ? <button type="button" onClick={reset}>{text.clear}</button> : null}
      </div>
      {filtered.length ? (
        <div className="post-list-grid guide-explorer-grid" ref={gridRef}>
          {filtered.map((item, index) => (
            <article className="guide-card guide-explorer-card" hidden={index >= visibleCount} key={`${item.kind ?? "guide"}-${item.slug}`} data-guide-entry={item.slug}>
              <div className={`guide-number guide-color-${index % 4}`}>{String(index + 1).padStart(2, "0")}</div>
              <div>
                <span>
                  {item.category} · {item.readTime}
                  {item.formattedDate ? <> · <time dateTime={item.date}>{item.formattedDate}</time></> : null}
                  {item.languageLabel ? <> · <b className="guide-language-badge">{item.languageLabel}</b></> : null}
                </span>
                <h2 id={`guide-${item.slug}`} lang={item.hrefLang}><Link prefetch={false} href={item.href} hrefLang={item.hrefLang}>{item.title}</Link></h2>
                <p lang={item.hrefLang}>{item.excerpt}</p>
                <Link prefetch={false} className="text-link" href={item.href} hrefLang={item.hrefLang}>{text.read} →</Link>
                <button className="desk-save" aria-describedby={`guide-${item.slug}`} type="button" aria-pressed={ready && stored.includes(item.href)} onClick={() => toggle(item.href)}><LineIcon name="save" /> {ready && stored.includes(item.href) ? ({tr:"Listemde",en:"Saved",de:"Gespeichert",zh:"已收藏"})[locale] : ({tr:"Sonra oku",en:"Read later",de:"Später lesen",zh:"稍后阅读"})[locale]}</button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="guide-explorer-empty" role="status"><LineIcon name="search" /><div><h2>{text.emptyTitle}</h2><p>{text.emptyText}</p></div><button type="button" onClick={reset}>{text.clear}</button></div>
      )}
      {filtered.length > visibleCount ? <button className="guide-show-more" type="button" onClick={() => {
          setVisibleCount((count) => count + initialVisible);
          requestAnimationFrame(() => gridRef.current?.children[shown]?.querySelector<HTMLAnchorElement>("h2 a")?.focus());
        }}>{text.more}<span aria-hidden="true">↓</span></button> : null}
    </div>
  );
}

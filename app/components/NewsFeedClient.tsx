"use client";

import { newsFavoritesKey as key, newsReviewedKey as reviewedKey } from "../lib/device-data";
import { useSavedListSync } from "./useSavedListSync";
import { editorialNewsNote } from "../lib/editorial-news-notes";
import { validatedNews, newsPageSize } from "../lib/validated-news";
import { newsCommunityDraft } from "../lib/news-community-draft";
import { fold } from "../lib/search-text";
import { useListPosition } from "./useListPosition";
import { useCallback, useDeferredValue, useSyncExternalStore, useMemo, useRef, useState } from "react";
import { pathFor, type Locale } from "../lib/site";
import type { NewsItem } from "../lib/generated-news";

const copy = {
  tr: { all: "Tümü", savedOnly: "Kaydedilenler", science: "Bilim", technology: "Teknoloji ve AI", security: "Siber güvenlik", standards: "Standartlar", search: "Konu, başlık veya kaynak ara", save: "Kaydet", saved: "Kaydedildi", share: "Paylaş", open: "Resmî kaynaktan oku", more: "Daha fazla göster", empty: "Bu seçimde bir haber bulunamadı.", local: "Kaydetme ve okundu bilgisi yalnızca bu cihazda tutulur.", sourceFilter: "Kaynak", allSources: "Tüm kaynaklar", showing: "sonuç", quick: "Kısa özet", why: "Bağlam", verify: "Kaynak ayrıntısı", sourceBrief: "Kaynağın kısa özeti", sourceNote: "Bu kısa alıntı resmî feed’den alınmış ve en fazla 24 kelimeye kısaltılmıştır. Güncel ayrıntılar için kaynağı açın.", metadataNote: "Kaynak feed’i açıklama sağlamadı. Bu sınırlı not yalnızca başlık, kategori ve kaynak metadatasını açıklar; haber ayrıntısı üretmez.", summaryAbout: "Özetin kaynağı", markReviewed: "Okudum", reviewed: "Okundu", terms: "Terimler", view: "Güncel haber akışı", workflow: "Tarihe göre sıralanan resmî duyuruları okuyun, kaydedin veya toplulukta kaynak göstererek tartışın.", shared: "Paylaşım hazırlandı.", copied: "Başlık ve kaynak bağlantısı kopyalandı.", quoteReady: "Haber, kaynak bilgisiyle topluluk taslağına eklendi.", quoteError: "Topluluk taslağı bu tarayıcıda hazırlanamadı." },
  en: { all: "All", savedOnly: "Saved", science: "Science", technology: "Technology & AI", security: "Cybersecurity", standards: "Standards", search: "Search a topic, title, or source", save: "Save", saved: "Saved", share: "Share", open: "Read at official source", more: "Show more", empty: "No story matches this selection.", local: "Saved and read status stays only on this device.", sourceFilter: "Source", allSources: "All sources", showing: "results", quick: "Brief", why: "Context", verify: "Source detail", sourceBrief: "Brief from the source", sourceNote: "This short excerpt comes from the official feed and is limited to 24 words. Open the source for current detail.", metadataNote: "The source feed supplied no description. This limited note identifies only its headline, category, and source metadata; it does not invent reporting.", summaryAbout: "About this summary", markReviewed: "Mark read", reviewed: "Read", terms: "Terms", view: "Current news feed", workflow: "Read date-ordered official updates, save them, or discuss them in Community with the source attached.", shared: "The share sheet is ready.", copied: "The headline and source link were copied.", quoteReady: "The source-attributed update was added to a Community draft.", quoteError: "A Community draft could not be prepared in this browser." },
  de: { all: "Alle", savedOnly: "Gespeichert", science: "Wissenschaft", technology: "Technologie & KI", security: "Cybersicherheit", standards: "Standards", search: "Thema, Titel oder Quelle suchen", save: "Speichern", saved: "Gespeichert", share: "Teilen", open: "Bei offizieller Quelle lesen", more: "Mehr anzeigen", empty: "Keine Meldung entspricht dieser Auswahl.", local: "Speicher- und Lesestatus bleiben nur auf diesem Gerät.", sourceFilter: "Quelle", allSources: "Alle Quellen", showing: "Ergebnisse", quick: "Kurztext", why: "Kontext", verify: "Quellendetail", sourceBrief: "Kurztext der Quelle", sourceNote: "Dieser kurze Auszug stammt aus dem offiziellen Feed und ist auf 24 Wörter begrenzt. Aktuelle Details stehen in der Quelle.", metadataNote: "Der Feed lieferte keine Beschreibung. Diese begrenzte Notiz nennt nur Überschrift, Kategorie und Quellenmetadaten; sie erfindet keine Meldungsdetails.", summaryAbout: "Über diesen Kurztext", markReviewed: "Als gelesen", reviewed: "Gelesen", terms: "Begriffe", view: "Aktueller Nachrichtenfeed", workflow: "Offizielle Meldungen nach Datum lesen, speichern oder mit Quellenangabe in der Community besprechen.", shared: "Das Teilen-Menü ist bereit.", copied: "Überschrift und Quellenlink wurden kopiert.", quoteReady: "Die Meldung wurde mit Quellenangabe als Community-Entwurf vorbereitet.", quoteError: "In diesem Browser konnte kein Community-Entwurf vorbereitet werden." },
  zh: { all: "全部", savedOnly: "已收藏", science: "科学", technology: "技术与 AI", security: "网络安全", standards: "标准", search: "搜索主题、标题或来源", save: "收藏", saved: "已收藏", share: "分享", open: "前往官方来源阅读", more: "显示更多", empty: "没有符合当前选择的新闻。", local: "收藏与已读状态只保存在此设备。", sourceFilter: "来源", allSources: "全部来源", showing: "条结果", quick: "摘要", why: "背景", verify: "来源详情", sourceBrief: "来源提供的简短摘要", sourceNote: "此短摘录来自官方 Feed，并限制为最多 24 个词。最新详情请打开来源。", metadataNote: "来源 Feed 未提供说明。此受限备注只标识标题、类别和来源元数据，不会编造新闻细节。", summaryAbout: "关于此摘要", markReviewed: "标记已读", reviewed: "已读", terms: "术语", view: "最新新闻动态", workflow: "按日期阅读官方动态、收藏内容，或附带来源在社区中讨论。", shared: "系统分享面板已准备好。", copied: "标题与来源链接已复制。", quoteReady: "已将带来源信息的动态加入社区草稿。", quoteError: "此浏览器无法准备社区草稿。" },
} as const;

const readingCopy = {
  tr: { editorial: "ByteQuant okuma notu", why: "Neden önemli?", originalTitle: "İngilizce kaynak başlığı", originalExcerpt: "İngilizce kaynak alıntısı", fallback: "Orijinal başlık · İngilizce", note: "Bu not, resmî duyuru temel alınarak hazırlandı. Duyurunun tam çevirisi değildir." },
  en: { editorial: "ByteQuant reading note", why: "Why it matters", originalTitle: "Original English headline", originalExcerpt: "Original English excerpt", fallback: "Original headline · English", note: "This note is based on the official announcement. It is not a full translation or reproduction." },
  de: { editorial: "ByteQuant-Lesenotiz", why: "Warum das wichtig ist", originalTitle: "Englischer Originaltitel", originalExcerpt: "Englischer Originalauszug", fallback: "Originaltitel · Englisch", note: "Die Notiz beruht auf der offiziellen Meldung. Sie gibt nicht den vollständigen Originaltext wieder." },
  zh: { editorial: "ByteQuant 阅读笔记", why: "为什么重要", originalTitle: "英文原文标题", originalExcerpt: "英文原文摘录", fallback: "原文标题 · 英文", note: "这份笔记依据官方公告撰写，不是全文翻译或转载。" },
} as const;

const resetCopy: Record<Locale, string> = { tr: "Filtreleri temizle", en: "Clear filters", de: "Filter zurücksetzen", zh: "清除筛选" };
const controls = {
  tr: { filters: "Diğer filtreler", localNotes: "Türkçe okuma notlu", unread: "Okunmamışlar", tools: "Diğer işlemler", allLocal: "Türkçe okuma notu", input: "Gündemde ara", clear: "Aramayı temizle", localOnly: "Kaydetme ve okundu bilgisi bu cihazda kalır.", noSaved: "Bu seçime uygun kayıt yok. Bir haberde Kaydet’e dokunarak buraya ekleyebilirsin.", shareError: "Bağlantı kopyalanamadı. Resmî kaynağı açarak adresini kopyalayabilirsin.", shown: (a:number,b:number) => `${b} sonuç · ${a} gösteriliyor` },
  en: { filters: "More filters", localNotes: "With a reading note", unread: "Unread", tools: "More actions", allLocal: "ByteQuant reading note", input: "Search updates", clear: "Clear search", localOnly: "Saved and read status stays on this device.", noSaved: "No saved update matches. Select Save on a story to add it here.", shareError: "Could not copy the link. Open the source to copy its address.", shown: (a:number,b:number) => `${a} of ${b} shown` },
  de: { filters: "Weitere Filter", localNotes: "Mit deutscher Lesenotiz", unread: "Ungelesen", tools: "Weitere Aktionen", allLocal: "Deutsche Lesenotiz", input: "Meldungen durchsuchen", clear: "Suche leeren", localOnly: "Speicher- und Lesestatus bleiben auf diesem Gerät.", noSaved: "Keine gespeicherte Meldung passt. Über Speichern kannst du eine Meldung hinzufügen.", shareError: "Link konnte nicht kopiert werden. Öffne die Quelle, um die Adresse zu kopieren.", shown: (a:number,b:number) => `${a} von ${b} angezeigt` },
  zh: { filters: "更多筛选", localNotes: "附中文阅读笔记", unread: "未读", tools: "更多操作", allLocal: "中文阅读笔记", input: "搜索动态", clear: "清除搜索", localOnly: "收藏与已读状态仅保留在本设备。", noSaved: "没有符合条件的收藏。点击某条动态的收藏按钮即可添加。", shareError: "无法复制链接。请打开原始来源并复制其网址。", shown: (a:number,b:number) => `共 ${b} 条，已显示 ${a} 条` },
} as const;
const quoteCopy: Record<Locale, string> = { tr: "Topluluk taslağı aç", en: "Open Community draft", de: "Community-Entwurf öffnen", zh: "打开社区草稿" };

const insights = {
  tr: {
    science: { brief: "Bu, yeni bir araştırma sonucu, görev gelişmesi veya bilim kurumu duyurusudur.", why: "Yeni veri ya da yöntemler araştırma yönünü ve ileride kullanılan araçları etkileyebilir.", verify: ["Sonuç hakemli bir çalışma mı, kurum duyurusu mu?", "İnsan, laboratuvar veya simülasyon verisi mi?", "Belirsizlikler ve sınırlamalar neler?"] },
    technology: { brief: "Bu, bir teknoloji, yapay zekâ uygulaması veya kamu politikası güncellemesidir.", why: "Ürünlerin nasıl çalıştığını, kimlerin kullanabildiğini veya hangi kurallara tabi olduğunu değiştirebilir.", verify: ["Duyuru, çalışan bir ürün mü yoksa plan mı?", "Kimler ve hangi bölgeler için geçerli?", "Gizlilik, güvenlik ve maliyet sınırları neler?"] },
    security: { brief: "Bu, etkisi ve kapsamı ayrıca kontrol edilmesi gereken bir siber güvenlik duyurusudur.", why: "Kullandığınız bir ürün veya sürüm etkileniyorsa güncelleme ya da yapılandırma değişikliği gerekebilir.", verify: ["Hangi ürün ve sürümler etkileniyor?", "Aktif istismar kanıtı var mı?", "Resmî düzeltme ve geri alma adımı nedir?"] },
    standards: { brief: "Bu, ölçüm, standart veya teknik rehberlikte yapılan bir güncellemedir.", why: "Uyumluluk, test yöntemi veya teknik kararların dayanağı değişebilir.", verify: ["Belgenin sürümü ve yürürlük tarihi nedir?", "Zorunlu kural mı, isteğe bağlı rehber mi?", "Eski sürümle temel farklar neler?"] },
  },
  en: {
    science: { brief: "This is a research result, mission development, or science-agency announcement.", why: "New data or methods can shape research priorities and the tools people use next.", verify: ["Is it peer-reviewed research or an institutional announcement?", "Does it use human, laboratory, or simulation data?", "What uncertainties and limits are disclosed?"] },
    technology: { brief: "This is a technology, AI application, or public-policy update.", why: "It may change how a product works, who can use it, or which rules apply.", verify: ["Is this a working release or a future plan?", "Which people and regions are in scope?", "What are the privacy, safety, and cost limits?"] },
    security: { brief: "This is a cybersecurity notice whose impact and scope need separate confirmation.", why: "If a product or version you use is affected, an update or configuration change may be needed.", verify: ["Which products and versions are affected?", "Is there evidence of active exploitation?", "What is the official fix and rollback path?"] },
    standards: { brief: "This is an update to measurement, standards, or technical guidance.", why: "The basis for compliance, testing, or technical decisions may change.", verify: ["What is the document version and effective date?", "Is it a requirement or optional guidance?", "What materially changed from the previous version?"] },
  },
  de: {
    science: { brief: "Dies ist ein Forschungsergebnis, eine Missionsentwicklung oder Meldung einer Wissenschaftsbehörde.", why: "Neue Daten oder Methoden können Forschungsschwerpunkte und künftige Werkzeuge beeinflussen.", verify: ["Begutachtete Studie oder institutionelle Meldung?", "Menschen-, Labor- oder Simulationsdaten?", "Welche Unsicherheiten und Grenzen werden genannt?"] },
    technology: { brief: "Dies ist eine Technik-, KI-Anwendungs- oder Politikmeldung.", why: "Sie kann Funktionsweise, Zugang oder geltende Regeln eines Produkts verändern.", verify: ["Funktionierende Veröffentlichung oder Zukunftsplan?", "Für welche Personen und Regionen gilt sie?", "Welche Datenschutz-, Sicherheits- und Kostengrenzen gibt es?"] },
    security: { brief: "Dies ist eine Sicherheitsmeldung, deren Wirkung und Umfang gesondert bestätigt werden müssen.", why: "Bei betroffenen Produkten oder Versionen kann ein Update oder eine Konfigurationsänderung nötig sein.", verify: ["Welche Produkte und Versionen sind betroffen?", "Gibt es Hinweise auf aktive Ausnutzung?", "Wie lauten offizielle Abhilfe und Rücknahme?"] },
    standards: { brief: "Dies ist eine Aktualisierung zu Messung, Standards oder technischer Anleitung.", why: "Grundlagen für Konformität, Tests oder technische Entscheidungen können sich ändern.", verify: ["Version und Gültigkeitsdatum?", "Pflicht oder freiwillige Anleitung?", "Was änderte sich wesentlich zur Vorversion?"] },
  },
  zh: {
    science: { brief: "这是一项研究成果、任务进展或科学机构公告。", why: "新数据或新方法可能影响研究方向与今后使用的工具。", verify: ["这是同行评审研究还是机构公告？", "使用的是人体、实验室还是模拟数据？", "说明了哪些不确定性和限制？"] },
    technology: { brief: "这是一项技术、AI 应用或公共政策动态。", why: "它可能改变产品的工作方式、适用人群或相关规则。", verify: ["这是可用产品还是未来计划？", "适用于哪些人群和地区？", "隐私、安全和成本限制是什么？"] },
    security: { brief: "这是一项需要单独核实影响和范围的网络安全公告。", why: "如果您使用的产品或版本受影响，可能需要更新或调整配置。", verify: ["哪些产品和版本受影响？", "是否存在正在被利用的证据？", "官方修复与回退步骤是什么？"] },
    standards: { brief: "这是一项测量、标准或技术指南更新。", why: "合规、测试或技术决策的依据可能发生变化。", verify: ["文档版本和生效日期是什么？", "这是强制要求还是可选指南？", "与上一版本相比有哪些实质变化？"] },
  },
} as const;

const glossary = [
  { pattern: /\bAI\b|artificial intelligence/i, terms: { tr: "AI · bilgisayarların örüntü bulmasını sağlayan yöntemler", en: "AI · methods that let computers find patterns", de: "KI · Methoden, mit denen Computer Muster erkennen", zh: "AI · 让计算机识别模式的方法" } },
  { pattern: /quantum/i, terms: { tr: "Kuantum · atom ölçeğindeki fizik kurallarını kullanan yaklaşım", en: "Quantum · an approach using physics at atomic scales", de: "Quanten · Ansatz mit Physik auf atomarer Skala", zh: "量子 · 利用原子尺度物理规律的方法" } },
  { pattern: /cyber|vulnerab|exploit|malware/i, terms: { tr: "Siber risk · yazılım veya sistem güvenliğini etkileyen durum", en: "Cyber risk · a condition affecting software or system safety", de: "Cyberrisiko · Zustand mit Wirkung auf Software- oder Systemsicherheit", zh: "网络风险 · 影响软件或系统安全的情况" } },
  { pattern: /standard|measurement|framework/i, terms: { tr: "Standart · ortak test veya uygulama ölçütü", en: "Standard · a shared test or implementation reference", de: "Standard · gemeinsame Prüf- oder Umsetzungsgrundlage", zh: "标准 · 共同的测试或实施依据" } },
] as const;

const feedNavigationBoilerplate = /\b(?:today[’']?s\s+apod|archive\s+submissions\s+index\s+search\s+calendar\s+rss|skip\s+to\s+main\s+content|open\s+navigation|subscribe\s+to\s+our\s+newsletter|follow\s+us\s+on)\b/i;

function readableSummary(item: NewsItem, locale: Locale) {
  const summary = item.sourceSummary.trim();
  const titleKey = item.title.toLocaleLowerCase("en").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const summaryKey = summary.toLocaleLowerCase("en").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const feedCopyIsUseful = item.summaryOrigin === "feed" && !feedNavigationBoilerplate.test(summary) && summaryKey !== titleKey && !summaryKey.startsWith(`${titleKey} ${titleKey}`);
  return feedCopyIsUseful ? { text: summary, origin: "feed" as const } : { text: insights[locale][item.category].brief, origin: "metadata" as const };
}



export function NewsFeedClient({ locale, items }: { locale: Locale; items: NewsItem[] }) {
  const t = copy[locale];
  const ui = controls[locale];
  const searchRef = useRef<HTMLInputElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const reading = readingCopy[locale];
  const [category, setCategory] = useState<"all" | NewsItem["category"]>("all");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [notesOnly, setNotesOnly] = useState(false);
  const [source, setSource] = useState<"all" | NewsItem["source"]>("all");
  const [savedOnly, setSavedOnly] = useState(false);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [limit, setLimit] = useState(newsPageSize);
  const [status, setStatus] = useState("");
  const [statusItem, setStatusItem] = useState("");
  const ready = useSyncExternalStore(noSubscription, () => true, () => false);
  const [savedFavorites, setFavorites] = useState(() => readNewsList(key));
  const [savedReviewed, setReviewed] = useState(() => readNewsList(reviewedKey));
  useSavedListSync(key, () => setFavorites(readNewsList(key)));
  useSavedListSync(reviewedKey, () => setReviewed(readNewsList(reviewedKey)));
  const favorites = ready ? savedFavorites : emptyIds;
  const reviewed = ready ? savedReviewed : emptyIds;
  const safeItems = useMemo(() => validatedNews(items), [items]);
  const itemIds = useMemo(() => new Set(safeItems.map((item) => item.id)), [safeItems]);
  const validFavorites = useMemo(() => favorites.filter((id) => itemIds.has(id)), [favorites, itemIds]);
  const restorePosition = useCallback((facet: string, depth: number) => {
    setCategory(safeItems.find(item => item.category === facet)?.category ?? "all");
    setLimit(Math.max(newsPageSize,Math.min(depth,items.length)));
  }, [safeItems,items.length]);
  useListPosition(category, limit, restorePosition);
  const sources = useMemo(() => [...new Set(safeItems.map((item) => item.source))], [safeItems]);
  const noteIds = useMemo(() => new Set(safeItems.filter(item => editorialNewsNote(item, locale)).map(item => item.id)), [safeItems, locale]);
  const needles = useMemo(() => fold(deferredQuery.trim()).split(/\s+/u).filter(Boolean), [deferredQuery]);
  const hits = useMemo(() => safeItems.map(item => {
    const note = editorialNewsNote(item, locale);
    return { item, search: fold([item.title, item.source, note?.title, note?.facts ?? readableSummary(item, locale).text, note?.why].join(" ")) };
  }), [safeItems, locale]);
  const filtered = useMemo(() => hits
    .filter(({search}) => needles.every(term => search.includes(term)))
    .map(({item}) => item)
    .filter((item) => category === "all" || item.category === category)
    .filter((item) => source === "all" || item.source === source)
    .filter((item) => !savedOnly || validFavorites.includes(item.id))
    .filter(item => !unreadOnly || !reviewed.includes(item.id))
    .filter(item => !notesOnly || noteIds.has(item.id)), [hits, needles, category, source, savedOnly, validFavorites, unreadOnly, reviewed, notesOnly, noteIds]);
  const visible = filtered.slice(0, limit);
  const filters: Array<[typeof category, string]> = [["all", t.all], ["science", t.science], ["technology", t.technology], ["security", t.security], ["standards", t.standards]];
  const advancedCount = Number(source !== "all") + Number(unreadOnly) + Number(notesOnly);
  const hasFilters = Boolean(advancedCount || notesOnly || savedOnly || query || category !== "all");
  // Keep the latest-news order. A busy feed can push all authored notes past the first page.
  const archiveItem = !hasFilters && !visible.some((item) => noteIds.has(item.id))
    ? safeItems.find((item) => noteIds.has(item.id))
    : undefined;
  const archiveNote = archiveItem ? editorialNewsNote(archiveItem, locale) : undefined;
  function updateQuery(value: string) { setQuery(value); setLimit(newsPageSize); }
  function resetFilters() { setCategory("all"); setSource("all"); setUnreadOnly(false); setNotesOnly(false); setSavedOnly(false); updateQuery(""); searchRef.current?.focus(); }
  function showMore() {
    const firstNew = visible.length;
    setLimit(limit + newsPageSize);
    requestAnimationFrame(() => gridRef.current?.children[firstNew]?.querySelector<HTMLElement>("h3")?.focus());
  }
  const [storageError, setStorageError] = useState(false);
  function toggle(field: "favorites" | "reviewed", id: string) {
    const current = field === "favorites" ? savedFavorites : savedReviewed;
    const next = current.includes(id) ? current.filter(item => item !== id) : [...current, id].slice(-200);
    if (field === "favorites") setFavorites(next);
    else setReviewed(next);
    try {
      localStorage.setItem(field === "favorites" ? key : reviewedKey, JSON.stringify(next));
      setStorageError(false);
    } catch { setStorageError(true); }
  }
  async function share(item: NewsItem) { setStatusItem(item.id); const note = editorialNewsNote(item, locale); const title = note?.title ?? item.title; const summary = note?.facts ?? readableSummary(item, locale).text; setStatus(""); if (navigator.share) { try { await navigator.share({ title, text: summary, url: item.url }); setStatus(t.shared); return; } catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; } } try { await navigator.clipboard.writeText(`${title}\n${summary}\n${item.url}`); setStatus(t.copied); } catch { setStatus(ui.shareError); } }
  function quoteInCommunity(item: NewsItem) {
    setStatusItem(item.id);
    const draft = newsCommunityDraft(item, editorialNewsNote(item, locale));
    const community = pathFor(locale, "community").replace(/\/?$/, "/");
    try {
      sessionStorage.setItem("bytequant:community-news-quote:v1", JSON.stringify(draft));
      setStatus(t.quoteReady);
      // A static route fallback can lose the fragment during client navigation.
      window.location.assign(community + "#community-compose");
    }
    catch { setStatus(t.quoteError); }
  }
  return <section className="news-feed" aria-label={t.view}>
    <div className="news-console">
      <div className="news-reader-head"><div><h2>{t.view}</h2><small>{ui.localOnly}</small></div>
        <div className="news-search" role="search" aria-label={ui.input}>
          <label><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="8" cy="8" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5"/><path d="m11.4 11.4 4.2 4.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg><span className="sr-only">{ui.input}</span><input ref={searchRef} type="search" value={query} placeholder={t.search} onChange={(event) => updateQuery(event.target.value)} /></label>
          {query && <button type="button" aria-label={ui.clear} onClick={() => { updateQuery(""); searchRef.current?.focus(); }}>×</button>}
        </div>
      </div>
      <div className="news-bar">
        <select className="news-topic" aria-label={{tr:"Haber konusu",en:"News topic",de:"Nachrichtenthema",zh:"新闻主题"}[locale]}
          value={category} onChange={event => { setCategory(event.target.value as typeof category); setLimit(newsPageSize); }}>
          {filters.map(([value, label]) => <option key={value} value={value}>{value === "all" ?
            {tr:"Tüm konular",en:"All topics",de:"Alle Themen",zh:"全部主题"}[locale] : label}</option>)}
        </select>
        <div className="news-chiprow">
          <button type="button" aria-pressed={savedOnly} onClick={() => { setSavedOnly(!savedOnly); setLimit(newsPageSize); }}>{t.savedOnly} <span aria-hidden="true">· {validFavorites.length}</span></button>
        </div>
      <div className="news-refine">
        <details className="news-extra"><summary>{ui.filters}{advancedCount ? ` · ${advancedCount}` : ""}</summary>
          <div className="news-chiprow">
            <label>{t.sourceFilter}<select value={source} onChange={e => { setSource(e.target.value as typeof source); setLimit(newsPageSize); }}>
              <option value="all">{t.allSources}</option>{sources.map(item => <option key={item} value={item}>{item}</option>)}
            </select></label>
            <button type="button" aria-pressed={notesOnly} onClick={() => { setNotesOnly(!notesOnly); setLimit(newsPageSize); }}>{ui.localNotes}</button>
            <button type="button" aria-pressed={unreadOnly} onClick={() => { setUnreadOnly(!unreadOnly); setLimit(newsPageSize); }}>{ui.unread}</button>
          </div>
        </details>
        {hasFilters && <button type="button" className="news-reset" onClick={resetFilters}>{resetCopy[locale]}</button>}
      </div>
      </div>
    </div>
    <p className="news-result-count" role="status">{ui.shown(visible.length,filtered.length)}</p>
    {storageError && <p className="news-storage-warning" role="status">{{
      tr: "Tarayıcı listeyi kaydedemedi. Değişiklik yalnızca bu sayfada geçerli.",
      en: "Your browser could not save the list. This change only applies to the current page.",
      de: "Der Browser konnte die Liste nicht speichern. Die Änderung gilt nur auf dieser Seite.",
      zh: "浏览器无法保存列表，更改仅在当前页面生效。",
    }[locale]}</p>}
    <p className="sr-only" role="status">{status}</p>
    <div className="news-grid" ref={gridRef} onKeyDown={event => {
      if (event.key !== "Escape" || !(event.target instanceof Element)) return;
      const menu = event.target.closest<HTMLDetailsElement>("details.news-actions[open]");
      if (!menu) return;
      event.preventDefault();
      menu.open = false;
      menu.querySelector("summary")?.focus();
    }}>{visible.map((item, index) => { const terms = glossary.filter((entry) => entry.pattern.test(item.title)).map((entry) => entry.terms[locale]); const summary = readableSummary(item, locale); const note = editorialNewsNote(item, locale); return <article className={`${reviewed.includes(item.id) ? "reviewed" : ""}${index === 0 ? " featured" : ""}`} key={item.id}>
      <header><span>{t[item.category]}</span><small>{note ? ui.allLocal : reading.fallback}</small></header>
      <p className="news-meta"><strong>{item.source}</strong><span aria-hidden="true">·</span><time dateTime={item.date}>{new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(item.date))}</time></p>
      <h3 lang={note ? locale : item.sourceLanguage} tabIndex={-1}><span id={`update-title-${index}`}>{note?.title ?? item.title}</span></h3>
      <section className="news-source-brief-prominent" data-news-note={note ? "editorial" : summary.origin}>
        {note && <p lang={locale}>{note.facts}</p>}
        <details className="news-attribution-note">
          <summary>{({tr:"Kaynak ve bağlam",en:"Source and context",de:"Quelle und Kontext",zh:"来源与背景"})[locale]}</summary>
          {note && <><strong>{reading.why}</strong><p lang={locale}>{note.why}</p><strong>{reading.originalTitle}</strong><p lang={item.sourceLanguage}>{item.title}</p></>}
          {summary.origin === "feed" ? <><p lang={item.sourceLanguage}>{summary.text}</p><small>{t.sourceNote}</small></> : !note && <small>{t.metadataNote}</small>}
          {note && <small>{reading.note}</small>}
          {terms.length > 0 && <><strong>{t.terms}</strong>{terms.map(term => <p key={term}>{term}</p>)}</>}
          {index === 0 && !note && <p>{insights[locale][item.category].verify.join(" ")}</p>}
        </details>
      </section>
      <footer>
        <a className="news-source-action" aria-describedby={`update-title-${index}`} href={item.url} hrefLang={item.sourceLanguage} target="_blank" rel="noreferrer noopener">{t.open} <span className="link-arrow" aria-hidden="true" /></a>
        <button type="button" aria-describedby={`update-title-${index}`} aria-pressed={validFavorites.includes(item.id)} title={validFavorites.includes(item.id) ? t.saved : t.save} onClick={() => toggle("favorites", item.id)}><svg viewBox="0 0 18 20" aria-hidden="true" width="16" height="18" stroke="currentColor" strokeWidth="1.6" fill={validFavorites.includes(item.id) ? "currentColor" : "none"}><path d="M3 2h12v16l-6-4-6 4Z"/></svg><span>{validFavorites.includes(item.id) ? t.saved : t.save}</span></button>
        <details className="news-actions"><summary><span>{ui.tools}</span>
          <svg aria-hidden="true" width="22" height="18" viewBox="0 0 22 18" fill="currentColor">
            <circle cx="4" cy="9" r="1.8" /><circle cx="11" cy="9" r="1.8" /><circle cx="18" cy="9" r="1.8" />
          </svg></summary><div>
          <button type="button" aria-pressed={reviewed.includes(item.id)} onClick={() => toggle("reviewed", item.id)}>{reviewed.includes(item.id) ? t.reviewed : t.markReviewed}</button>
          <button type="button" onClick={() => void share(item)}>{t.share}</button>
          <button type="button" className="news-quote-action" onClick={() => quoteInCommunity(item)}>{quoteCopy[locale]}</button>
        </div></details>
        {status && statusItem === item.id && <p className="news-feedback" aria-hidden="true">{status}</p>}
      </footer>
    </article>; })}{!visible.length && <div className="news-empty"><p>{savedOnly && validFavorites.length === 0 ? ui.noSaved : t.empty}</p><button type="button" onClick={resetFilters}>{resetCopy[locale]}</button></div>}</div>
    {visible.length < filtered.length && <button className="news-more" type="button" onClick={showMore}>{t.more} ↓</button>}
    {archiveItem && archiveNote && <section className="news-source-brief-prominent" data-news-note="editorial" aria-labelledby="news-archive-note-title">
      <small>{({ tr: "Arşivden okuma notu", en: "Reading note from the archive", de: "Lesenotiz aus dem Archiv", zh: "往期阅读笔记" })[locale]}</small>
      <h3 id="news-archive-note-title">{archiveNote.title}</h3>
      <p className="news-meta"><strong>{archiveItem.source}</strong><span aria-hidden="true">·</span><time dateTime={archiveItem.date}>{new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(archiveItem.date))}</time></p>
      <p>{archiveNote.facts}</p>
      <a href={archiveItem.url} hrefLang={archiveItem.sourceLanguage} target="_blank" rel="noreferrer noopener">{t.open} <span className="link-arrow" aria-hidden="true" /></a>
    </section>}
  </section>;
}

const noSubscription = () => () => {};
const emptyIds: string[] = [];

function readNewsList(field: string) {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(field);
    const parsed: unknown = raw && raw.length <= 30000 ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item): item is string =>
      typeof item === "string" && /^[a-z0-9-]{3,120}$/i.test(item)).slice(-200) : [];
  } catch { return []; }
}

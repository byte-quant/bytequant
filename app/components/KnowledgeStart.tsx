import "./KnowledgeStart.css";
import { PackStory } from "./PackStory";
import { QuickWork } from "./QuickWork";
import { HeroToolSearch, type HomeToolSummary, type GuideHit } from "./HeroToolSearch";
import { editorialNews } from "../lib/validated-news";
import { newsItems } from "../lib/generated-news";
import { toolPath } from "../lib/site";
import { ExperimentLab } from "./ExperimentLab";
import { PracticalCases } from "./PracticalCases";
import Link from "next/link";
import { learningGuides } from "../lib/learning-guides";
import { pathFor, postPath, type Locale } from "../lib/site";

const routeIcons = {
  agent: "M10 2.5l1.7 5.8 5.8 1.7-5.8 1.7-1.7 5.8-1.7-5.8L2.5 10l5.8-1.7L10 2.5z",
  tools: "M3 4h14v12H3zM7 8h6m-6 4h4",
  news: "M3 4h14v12H3zM6 7h4v4H6zM12 7h2m-2 3h2m-8 3h8",
  community: "M3 4.5h14v9H8l-4 3v-3H3zM6 8h8m-8 3h5",
} as const;

export function KnowledgeStart({ locale, tools, guides }: { locale: Locale; tools: HomeToolSummary[]; guides: GuideHit[] }) {
  const l = (tr: string, en: string, de: string, zh: string) => ({ tr, en, de, zh })[locale];
  const headlines = editorialNews(newsItems);
  const digest = headlines.filter((item, i) => headlines.findIndex(n => n.source === item.source) === i).slice(0, 3);
  const starts = [
    { path: "agent", title: l("ByteQuant AI", "ByteQuant AI", "ByteQuant AI", "ByteQuant AI"), description: l("Ne yapmak istediğini anlat.", "Describe what you want to do.", "Beschreibe, was du vorhast.", "描述你想完成的任务。") },
    { path: "tools", title: l("Araçlar", "Tools", "Werkzeuge", "工具"), description: l("Bir dosyayı dönüştür veya hesap yap.", "Convert a file or run a calculation.", "Dateien umwandeln oder etwas berechnen.", "转换文件或进行计算。") },
    { path: "news", title: l("Gündem", "Updates", "Aktuell", "动态"), description: l("Bilim ve teknolojiyi kaynağından izle.", "Follow science and tech at the source.", "Wissenschaft und Technik aus erster Hand.", "从原始来源了解科学和技术。") },
    { path: "community", title: l("Topluluk", "Community", "Community", "社区"), description: l("Örnekleri incele veya bir soru hazırla.", "Read examples or draft a question.", "Beispiele lesen oder eine Frage entwerfen.", "阅读示例或起草一个问题。") },
  ] as const;
  return <div className="knowledge-start">
    <div className="desk-cover">
      <div className="container desk-lead">
        <div className="desk-find">
          <span className="desk-label">ByteQuant</span>
          <h1>{l("Bugün ne yapmak istiyorsun?", "What do you want to do today?", "Was möchtest du heute erledigen?", "今天你想做什么？")}</h1>
          <p>{l("Dosyanı düzenle, verini anla, bilim ve teknoloji gündemini takip et.", "Work with files, understand your data and follow science and technology.", "Dateien bearbeiten, Daten verstehen und Wissenschaft und Technik verfolgen.", "处理文件、读懂数据，关注科学与技术动态。")}</p>
          <HeroToolSearch locale={locale} tools={tools} guides={guides} placeholder={l("PDF birleştir…","Merge PDFs…","PDFs verbinden…","合并 PDF…")} />
          <div className="desk-links">{[
            ["pdf-birlestirme", l("PDF birleştir","Merge PDFs","PDFs verbinden","合并 PDF")],
            ["gorsel-sikistirici", l("Fotoğraf küçült","Compress photo","Bild verkleinern","压缩图片")],
            ["csv-inceleyici", l("CSV aç","Open CSV","CSV öffnen","打开 CSV")],
          ].map(([slug,label]) => <Link key={slug} href={toolPath(locale,slug)+"#tool-workbench"}>{label} ↗</Link>)}</div>
        </div>
        <nav className="desk-start-routes" aria-labelledby="desk-start-title">
          <h2 id="desk-start-title">{l("Bir başlangıç seç", "Choose a starting point", "Wähle einen Einstieg", "选择一个入口")}</h2>
          <ul>{starts.map(({ path, title, description }) => <li key={path}>
            <Link href={pathFor(locale, path)}>
              <svg className="desk-route-icon" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d={routeIcons[path]} fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span className="desk-route-copy"><strong>{title}</strong><small>{description}</small></span><span className="desk-route-arrow" aria-hidden="true">→</span>
            </Link>
          </li>)}</ul>
        </nav>
      </div>
    </div>
    <PracticalCases locale={locale} />
    <details className="lab-more desk-quick-toggle">
      <summary>{l("Hızlı metin işlemleri: liste farkı, temizleme, görev çıkarma", "Quick text tasks: compare lists, clean text, extract tasks", "Textaufgaben: Listen vergleichen, Text bereinigen, Aufgaben extrahieren", "快速文本处理：比较列表、清理文本、提取任务")}</summary>
      <div className="container"><QuickWork locale={locale} /></div>
    </details>

    <section className="section knowledge-readings" aria-labelledby="knowledge-readings-title">
      <div className="container">
        <div className="section-heading split-heading"><div><span className="kicker">{l("EDİTÖRÜN SEÇİMİ", "EDITOR’S PICKS", "LESETIPPS", "精选指南")}</span><h2 id="knowledge-readings-title">{l("Sayılar neyi gizliyor?", "What do the numbers hide?", "Was verbergen die Zahlen?", "数字背后藏着什么？")}</h2></div><Link className="text-link" href={pathFor(locale, "blog")}>{l("Tüm rehberler", "All guides", "Alle Ratgeber", "全部指南")} →</Link></div>
        <div className="knowledge-reading-grid">{[...learningGuides].reverse().map((guide, index) => { const c = guide.copy[locale]; return <article className="knowledge-reading-card" key={guide.slug}><span className="knowledge-number" aria-hidden="true">0{index + 1}</span><div><span className="kicker">{c.category} · {c.readTime}</span><h3><Link href={postPath(locale, guide.slug)}>{c.title}</Link></h3><p>{c.excerpt}</p><Link className="text-link" href={postPath(locale, guide.slug)}>{l("Okumaya başlayın", "Start reading", "Jetzt lesen", "开始阅读")} →</Link></div></article>; })}</div>
      </div>
    </section>

    <section className="section knowledge-participation" aria-labelledby="knowledge-participation-title">
      <div className="container">
        <div className="desk-split">
          <div><h2 id="knowledge-participation-title">{l("Kaynağından gündem", "From official sources", "Aus erster Hand", "官方动态")}</h2>
            {digest.map(n => <a className="desk-story" key={n.id} href={n.url} target="_blank" rel="noopener noreferrer"><small>{n.source} · {n.date}</small><strong lang={n.sourceLanguage}>{n.title} ↗</strong></a>)}
            <Link className="text-link" href={pathFor(locale,"news")}>{l("Gündemi filtrele","Filter updates","Meldungen filtern","筛选动态")} →</Link>
          </div>
          <div><h2>{l("Nerede takıldın?","Where are you stuck?","Wo hakt es?","遇到什么困难？")}</h2>
            <p>{l("Bir soruyu önce taslak olarak yaz. Paylaşmadan önce örneğini ve kimlerin görebileceğini kontrol et.", "Draft a question first. Check the example and who can see it before sharing.", "Eine Frage erst entwerfen. Vor dem Teilen das Beispiel und die Sichtbarkeit prüfen.", "先起草问题。分享前检查示例和可见范围。")}</p>
            <Link className="primary-button" href={pathFor(locale,"community")+"#question-draft"}>{l("Sorumu hazırla","Draft a question","Frage vorbereiten","起草问题")} →</Link>
          </div>
        </div>
        <p className="knowledge-policy">{l("Örnek, kaynak ve yorum birbirinden ayrılır. Bir hata bulduğunuzda düzeltme isteyebilirsiniz.", "Examples, sources, and interpretation are distinguished. You can request a correction when you find an error.", "Beispiele, Quellen und Einordnung bleiben unterscheidbar. Fehler können zur Korrektur gemeldet werden.", "区分示例、来源与解读。发现错误时，可以提出更正请求。")} <Link href={pathFor(locale, "standards")}>{l("Yayın ilkeleri", "Publishing standards", "Publikationsstandards", "发布标准")} →</Link></p>
      </div>
    </section>
    <details id="pack-example" className="lab-more desk-quick-toggle">
      <summary>{l("Alışveriş hesabı örneği: Büyük paket gerçekten daha ucuz mu?", "Shopping calculator example: Is the larger pack actually cheaper?", "Rechenbeispiel beim Einkauf: Ist die Großpackung wirklich günstiger?", "购物计算示例：大包装真的更便宜吗？")}</summary>
      <PackStory locale={locale} />
    </details>
    <details id="experiments" className="lab-more"><summary>{l("Hız, oran ve gecikme deneyleri","Speed, rate and latency experiments","Versuche zu Tempo, Anteil und Latenz","速度、比率与延迟实验")}</summary><ExperimentLab locale={locale} /></details>
  </div>;
}

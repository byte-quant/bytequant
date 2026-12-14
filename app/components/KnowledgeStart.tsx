import "./KnowledgeStart.css";
import Link from "next/link";
import { HeroToolSearch, type HomeToolSummary, type GuideHit } from "./HeroToolSearch";
import { editorialNewsNote, withVerifiedEditorialNews } from "../lib/editorial-news-notes";
import { PracticalCases } from "./PracticalCases";
import { learningGuides } from "../lib/learning-guides";
import { languageTag, pathFor, postPath, toolPath, type Locale } from "../lib/site";

const routeIcons = {
  agent: "M10 2.5l1.7 5.8 5.8 1.7-5.8 1.7-1.7 5.8-1.7-5.8L2.5 10l5.8-1.7L10 2.5z",
  tools: "M3 4h14v12H3zM7 8h6m-6 4h4",
  news: "M3 4h14v12H3zM6 7h4v4H6zM12 7h2m-2 3h2m-8 3h8",
  community: "M3 4.5h14v9H8l-4 3v-3H3zM6 8h8m-8 3h5",
} as const;

function DeskDiagram() {
  return <svg className="home-diagram" viewBox="0 0 450 315" aria-hidden="true" focusable="false">
    <defs><pattern id="home-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#a1c1c0" strokeOpacity=".15"/></pattern></defs>
    <rect x="10" y="10" width="430" height="290" rx="24" fill="url(#home-grid)"/>
    <circle cx="225" cy="155" r="107" fill="none" stroke="#44686b" strokeDasharray="3 8"/>
    <path d="M106 76h50l39 49m59 0 39-49h50M106 234h50l39-49m59 0 39 49h50" stroke="#689694" strokeWidth="1.5" fill="none"/>
    <rect x="180" y="110" width="90" height="90" rx="24" fill="#b2f4db"/>
    <path d="M226 133l6 16 16 6-16 6-6 16-6-16-16-6 16-6z" fill="none" stroke="#153b3b" strokeWidth="2.5" strokeLinejoin="round"/>
    <g fill="#153137" stroke="#557d7e"><rect x="54" y="50" width="52" height="52" rx="14"/><rect x="343" y="50" width="52" height="52" rx="14"/><rect x="54" y="208" width="52" height="52" rx="14"/><rect x="343" y="208" width="52" height="52" rx="14"/></g>
    <g fill="none" stroke="#b2f4db" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M71 67h18v18H71zm4 5h10m-10 4h10m-10 4h5"/><path d="M360 85V67h18v18zm4-4v-5m5 5v-9m5 9v-7"/><path d="M70 226h20v12H80l-6 5v-5h-4zm5 5h10m-10 3h7"/><path d="M362 225h14v18h-14zm4 4h6m-6 4h6m-6 4h4"/></g>
    <g fill="#b2f4db"><circle cx="156" cy="76" r="3"/><circle cx="293" cy="76" r="3"/><circle cx="156" cy="234" r="3"/><circle cx="293" cy="234" r="3"/></g>
  </svg>;
}

export function KnowledgeStart({ locale, tools, guides }: { locale: Locale; tools: HomeToolSummary[]; guides: GuideHit[] }) {
  const l = (tr: string, en: string, de: string, zh: string) => ({ tr, en, de, zh })[locale];
  const digest = withVerifiedEditorialNews([]).flatMap(item => {
    const note = editorialNewsNote(item, locale);
    return note ? [{ item, note, date: new Intl.DateTimeFormat(languageTag(locale), {day:"numeric", month:"short", year:"numeric", timeZone:"UTC"}).format(new Date(item.date)) }] : [];
  });
  const starts = [
    { path: "agent", title: "ByteQuant AI", description: l("Ne yapmak istediğini anlat.", "Describe your task.", "Beschreibe dein Vorhaben.", "描述你想完成的任务。") },
    { path: "tools", title: l("Araçlar", "Tools", "Werkzeuge", "工具"), description: l("Dönüştür, karşılaştır, hesapla.", "Convert, compare, calculate.", "Umwandeln, vergleichen, rechnen.", "转换、比较与计算。") },
    { path: "news", title: l("Gündem", "Updates", "Aktuell", "动态"), description: l("Gelişmeleri kaynağından oku.", "Read updates at the source.", "Meldungen aus erster Hand.", "从原始来源了解动态。") },
    { path: "community", title: l("Topluluk", "Community", "Community", "社区"), description: l("Sorunu örnekle, tartışmaya aç.", "Frame and discuss a question.", "Eine Frage vorbereiten und diskutieren.", "整理问题，参与讨论。") },
  ] as const;
  return <div className="knowledge-start">
    <div className="container home-intro">
      <section className="knowledge-hero home-hero" aria-labelledby="home-title">
        <div className="home-hero-copy">
          <span className="home-eyebrow">{l("Dijital çalışma masası", "Digital workbench", "Digitale Werkbank", "数字工作台")}</span>
          <h1 id="home-title">{l("Dijital işlerini kolaylaştır.", "Make digital tasks simpler.", "Erledige digitale Aufgaben einfacher.", "让数字任务更简单。")}</h1>
          <p>{l("Dosyalarını düzenle, ücretsiz araçlarla hesap yap, bilim ve teknoloji gündemini kaynağından takip et.", "Work with files, run calculations with free tools, and follow science and technology at the source.", "Dateien bearbeiten, mit kostenlosen Werkzeugen rechnen und Wissenschaft und Technik aus erster Hand verfolgen.", "整理文件、用免费工具计算，并从原始来源了解科技动态。")}</p>
          <HeroToolSearch home locale={locale} tools={tools} guides={guides} placeholder={l("Örn. PDF birleştir", "e.g. merge PDFs", "z. B. PDFs verbinden", "例如：合并 PDF")} />
          <div className="home-quicklinks">{[
            ["pdf-birlestirme", l("PDF birleştir","Merge PDFs","PDFs verbinden","合并 PDF")],
            ["gorsel-sikistirici", l("Fotoğraf sıkıştır","Compress a photo","Foto komprimieren","压缩照片")],
            ["csv-inceleyici", l("CSV aç","Open CSV","CSV öffnen","打开 CSV")],
          ].map(([slug,label]) => <Link key={slug} href={toolPath(locale,slug)+"#tool-workbench"}>{label}<span aria-hidden="true">↗</span></Link>)}</div>
        </div>
        <DeskDiagram />
      </section>
      <nav className="desk-start-routes" aria-labelledby="desk-start-title">
        <h2 id="desk-start-title" className="sr-only">{l("ByteQuant bölümleri", "Explore ByteQuant", "ByteQuant erkunden", "探索 ByteQuant")}</h2>
        <ul>{starts.map(({ path, title, description }) => <li key={path}>
          <Link href={pathFor(locale, path)}>
            <svg className="desk-route-icon" width="22" height="22" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d={routeIcons[path]} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span className="desk-route-copy"><strong>{title}</strong><small>{description}</small></span><span className="home-route-go" aria-hidden="true">↗</span>
          </Link>
        </li>)}</ul>
      </nav>
    </div>

    <PracticalCases locale={locale} />

    <section id="reading" className="container home-briefs" aria-label={l("Bilim, teknoloji ve rehberler","Science, technology and guides","Wissenschaft, Technik und Ratgeber","科技动态与指南")}>
      <section className="knowledge-participation home-feed" aria-labelledby="knowledge-participation-title">
        <div className="home-section-heading">
          <div><p className="home-eyebrow">{l("Bilim ve teknoloji", "Science & technology", "Wissenschaft & Technik", "科学与技术")}</p><h2 id="knowledge-participation-title">{l("Kaynağından gündem", "Updates from the source", "Meldungen aus erster Hand", "官方动态")}</h2></div>
          <Link className="home-text-link" href={pathFor(locale, "news")}>{l("Tüm gündem", "All updates", "Alle Meldungen", "全部动态")} →</Link>
        </div>
        <ul className="desk-home-digest">{digest.map(({item,note,date}) => <li key={item.id}><article>
          <p className="home-byline">{item.source} <span aria-hidden="true">·</span> <time dateTime={item.date}>{date}</time></p>
          <h3>{note.title}</h3><p>{note.facts}</p>
          <details><summary>{l("Neden önemli?", "Why it matters", "Warum ist das wichtig?", "为什么重要？")}</summary><p>{note.why}</p></details>
          <a className="home-text-link" href={item.url} hrefLang={item.sourceLanguage}>{l("Özgün kaynak (İngilizce)", "Original source (English)", "Originalquelle (Englisch)", "英文原始来源")} ↗</a>
        </article></li>)}</ul>
      </section>
      <section className="knowledge-readings home-reading" aria-labelledby="knowledge-readings-title">
        <div className="home-section-heading">
          <div><p className="home-eyebrow">{l("Editörün seçimi", "Editor’s picks", "Aus der Redaktion", "编辑精选")}</p><h2 id="knowledge-readings-title">{l("Okuyarak öğren", "Learn with guides", "Mit Ratgebern lernen", "阅读指南")}</h2></div>
          <Link className="home-text-link" href={pathFor(locale, "blog")}>{l("Tüm rehberler", "All guides", "Alle Ratgeber", "全部指南")} →</Link>
        </div>
        <ul>{[...learningGuides].reverse().map(guide => {
          const c = guide.copy[locale];
          return <li key={guide.slug}><article><p className="home-byline">{c.category} <span aria-hidden="true">·</span> {c.readTime}</p><h3><Link href={postPath(locale, guide.slug)}>{c.title}</Link></h3><p>{c.excerpt}</p></article></li>;
        })}</ul>
      </section>
    </section>

    <section className="container home-next" aria-labelledby="home-next-title">
      <div><p className="home-eyebrow">{l("Bir sonraki adım", "Next step", "Der nächste Schritt", "下一步")}</p><h2 id="home-next-title">{l("Fikrini bir denemeye dönüştür.", "Turn an idea into something you can try.", "Mach aus einer Idee einen Versuch.", "把想法变成可以尝试的步骤。")}</h2></div>
      <div className="home-next-links">
        <Link href={pathFor(locale,"community")+"#question-draft"}><strong>{l("Toplulukta soru hazırla","Draft a community question","Community-Frage entwerfen","起草社区问题")} ↗</strong><span>{l("Örneğini ekle, paylaşmadan önce gözden geçir.", "Add an example and review it before sharing.", "Beispiel ergänzen und vor dem Teilen prüfen.", "添加示例，分享前先检查。")}</span></Link>
        <Link href={pathFor(locale,"workstation")}><strong>{l("Bir görsel akış kur","Build a visual flow","Visuellen Ablauf bauen","创建可视化工作流")} ↗</strong><span>{l("Örneğin bir CSV’yi aç, filtrele ve sonucu dışa aktar.", "For example, open a CSV, filter it and export the result.", "Zum Beispiel eine CSV öffnen, filtern und das Ergebnis exportieren.", "例如，打开 CSV、筛选并导出结果。")}</span></Link>
      </div>
    </section>
  </div>;
}

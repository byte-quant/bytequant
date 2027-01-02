import { HomeInstall } from "./PwaInstall";
import { RecentTools } from "./ToolUsage";
import { PageChapters } from "./PageChapters";
import { LineIcon } from "./LineIcon";
import "./KnowledgeStart.css";
import Link from "next/link";
import { HeroToolSearch, type HomeToolSummary, type GuideHit } from "./HeroToolSearch";
import { homeIntro, homeDigest } from "../lib/home-content";
import { HomeWave } from "./HomeWave";
import { PracticalCases } from "./PracticalCases";
import { learningGuides } from "../lib/learning-guides";
import { languageTag, pathFor, postPath, toolPath, type Locale } from "../lib/site";

const routeIcons = {
  agent: "M10 2.5l1.7 5.8 5.8 1.7-5.8 1.7-1.7 5.8-1.7-5.8L2.5 10l5.8-1.7L10 2.5z",
  tools: "M3 4h14v12H3zM7 8h6m-6 4h4",
  news: "M3 4h14v12H3zM6 7h4v4H6zM12 7h2m-2 3h2m-8 3h8",
  community: "M3 4.5h14v9H8l-4 3v-3H3zM6 8h8m-8 3h5",
} as const;

function Arrow() {
  return <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><polyline points="5,15 15,5 5,5"/><line x1="15" y1="5" x2="15" y2="15"/></svg>;
}

export function KnowledgeStart({ locale, tools, guides, children, studioHref }: { studioHref: string; children: React.ReactNode; locale: Locale; tools: HomeToolSummary[]; guides: GuideHit[] }) {
  const l = (tr: string, en: string, de: string, zh: string) => ({ tr, en, de, zh })[locale];
  const formatter = new Intl.DateTimeFormat(languageTag(locale), {day:"numeric", month:"short", year:"numeric", timeZone:"UTC"});
  const digest = homeDigest(locale).map(entry => ({ ...entry, date: formatter.format(new Date(entry.item.date)) }));
  const starts = [
    { path: "agent", title: "ByteQuant AI", description: l("Sor, araştır veya tasarla.", "Ask, research or design.", "Fragen, recherchieren, gestalten.", "提问、研究或设计。") },
    { path: "tools", title: l("Araçlar", "Tools", "Werkzeuge", "工具"), description: l("Dönüştür, karşılaştır, hesapla.", "Convert, compare, calculate.", "Umwandeln, vergleichen, rechnen.", "转换、比较与计算。") },
    { path: "news", title: l("Gündem", "Updates", "Aktuell", "动态"), description: l("Kaynağından oku.", "Read updates at the source.", "Meldungen aus erster Hand.", "从原始来源了解动态。") },
    { path: "community", title: l("Topluluk", "Community", "Community", "社区"), description: l("Sorunu örnekle, tartışmaya aç.", "Frame and discuss a question.", "Eine Frage vorbereiten und diskutieren.", "整理问题，参与讨论。") },
  ] as const;
  const compactTitles = {
    agent: l("Ajan", "Agent", "KI-Agent", "智能助手"),
    tools: l("Araçlar", "Tools", "Tools", "工具"),
    news: l("Gündem", "News", "Aktuell", "动态"),
    community: l("Topluluk", "Forum", "Forum", "社区"),
  };
  return <div className="knowledge-start">
    <div className="container home-intro">
      <section className="knowledge-hero home-hero" aria-labelledby="home-title">
        <HomeWave />
        <div className="home-hero-copy">
          <span className="home-eyebrow">
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2 3 6v6q0 6 9 10 9-4 9-10V6zM8 12l3 3 5-6"/></svg>
            {tools.length} {l("ücretsiz araç · Üyelik gerekmez", "free tools · No sign-up", "kostenlose Tools · Ohne Anmeldung", "个免费工具 · 无需注册")}
          </span>
          <h1 id="home-title">{l("Dijital işlerini", "Digital tasks,", "Digitales", "数字任务")} <span>{l("kolaylaştır.", "simplified.", "leicht gemacht.", "轻松完成。")}</span></h1>
          <p>{homeIntro[locale]}</p>
          <HeroToolSearch home locale={locale} tools={tools} guides={guides} placeholder={l("Örn. PDF birleştir", "e.g. merge PDFs", "z. B. PDFs verbinden", "例如：合并 PDF")} />
          <div className="home-quicklinks">{[
            ["pdf-birlestirme", l("PDF birleştir","Merge PDFs","PDFs verbinden","合并 PDF")],
            ["gorsel-sikistirici", l("Görsel sıkıştır","Compress image","Foto verkleinern","压缩照片")],
            ["csv-inceleyici", l("CSV aç","Open CSV","CSV öffnen","打开 CSV")],
          ].map(([slug,label]) => <a key={slug} href={toolPath(locale,slug) + "/#tool-workbench"}>{label}<Arrow /></a>)}<HomeInstall locale={locale}/></div>
        </div>
      </section>
      <nav className="desk-start-routes" aria-labelledby="desk-start-title">
        <h2 id="desk-start-title" className="sr-only">{l("ByteQuant bölümleri", "Explore ByteQuant", "ByteQuant erkunden", "探索 ByteQuant")}</h2>
        <ul>{starts.map(({ path, title, description }) => <li key={path}>
          <Link prefetch={false} className={path==="agent"?"desk-agent":undefined} href={pathFor(locale, path)}>
            <svg className="desk-route-icon" width="22" height="22" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d={routeIcons[path]} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span className="desk-route-copy"><strong>{title}</strong><strong className="desk-route-short">{compactTitles[path]}</strong><small>{description}</small></span><span className="home-route-go" aria-hidden="true"><Arrow /></span>
          </Link>
        </li>)}</ul>
      </nav>
      <RecentTools tools={tools} locale={locale} />
      <details className="home-contents">
        <summary>{l("Bu sayfada", "On this page", "Auf dieser Seite", "本页导航")}</summary>
        <PageChapters locale={locale} page="home" />
      </details>
    </div>

    <section id="reading" className="container home-briefs" aria-label={l("Bilim, teknoloji ve rehberler","Science, technology and guides","Wissenschaft, Technik und Ratgeber","科技动态与指南")}>
      <section className="knowledge-participation home-feed" aria-labelledby="knowledge-participation-title">
        <div className="home-section-heading">
          <div><p className="home-eyebrow">{l("Bilim ve teknoloji · Arşivden", "Science & technology · From the archive", "Wissenschaft & Technik · Aus dem Archiv", "科技 · 档案精选")}</p><h2 id="knowledge-participation-title">{l("Kaynağından gündem", "Updates from the source", "Meldungen aus erster Hand", "官方动态")}</h2></div>
          <Link prefetch={false} className="home-text-link" href={pathFor(locale, "news")}>{l("Tüm gündem", "All updates", "Alle Meldungen", "全部动态")} →</Link>
        </div>
        <ul className="desk-home-digest">{digest.map(({item,note,date}) => <li key={item.id}><article>
          <p className="home-byline">{item.source} <span aria-hidden="true">·</span> <time dateTime={item.date}>{date}</time></p>
          <h3>{note.title}</h3><p>{note.facts}</p>
          <details><summary>{l("Neden önemli?", "Why it matters", "Warum ist das wichtig?", "为什么重要？")}</summary><p>{note.why}</p></details>
          <a className="home-text-link" rel="noreferrer noopener" href={item.url} hrefLang={item.sourceLanguage}>{l("Özgün kaynak (İngilizce)", "Original source (English)", "Originalquelle (Englisch)", "英文原始来源")} <Arrow /></a>
        </article></li>)}</ul>
        <p className="home-source-policy">
          {l("Tarihler özgün duyurulara aittir. “Neden önemli?” bölümünde ByteQuant’ın yorumunu okuyabilirsin.",
            "Dates refer to the original announcements. “Why it matters” is ByteQuant’s analysis.",
            "Die Daten beziehen sich auf die Originalmeldungen. „Warum ist das wichtig?“ enthält die Einordnung von ByteQuant.",
            "日期来自原始公告。“为什么重要？”为 ByteQuant 的解读。")}{" "}
          <Link prefetch={false} href={pathFor(locale, "standards")}>{l("Yayın ilkeleri", "Editorial standards", "Redaktionsrichtlinien", "编辑准则")}</Link>
        </p>
      </section>
      <section className="knowledge-readings home-reading" aria-labelledby="knowledge-readings-title">
        <div className="home-section-heading">
          <div><p className="home-eyebrow">{l("Editörün seçimi", "Editor’s picks", "Aus der Redaktion", "编辑精选")}</p><h2 id="knowledge-readings-title">{l("Okuyarak öğren", "Learn with guides", "Mit Ratgebern lernen", "阅读指南")}</h2></div>
          <Link prefetch={false} className="home-text-link" href={pathFor(locale, "blog")}>{l("Tüm rehberler", "All guides", "Alle Ratgeber", "全部指南")} →</Link>
        </div>
        <ul>{[...learningGuides].reverse().map(guide => {
          const c = guide.copy[locale];
          return <li key={guide.slug}><article><p className="home-byline">{c.category} <span aria-hidden="true">·</span> {c.readTime}</p><h3><Link prefetch={false} href={postPath(locale, guide.slug)}>{c.title} <Arrow /></Link></h3><p>{c.excerpt}</p></article></li>;
        })}</ul>
      </section>
    </section>

    <section id="home-examples" aria-labelledby="practical-cases-title">
      <PracticalCases locale={locale} />
      {children}
    </section>

    <section className="container home-next" aria-labelledby="home-next-title">
      <svg className="next-contours" viewBox="0 0 520 170" fill="none" aria-hidden="true">
        {Array.from({length:14},(_,i) => <path key={i} d={`M-15 ${142+i*5} C160 ${-30+i*12} 274 ${260-i*7} 540 ${12+i*8}`} stroke="currentColor" strokeOpacity={.45-i*.022} />)}
      </svg>
      <h2 id="home-next-title">{l("Buradan devam et", "Continue exploring", "Weiter entdecken", "继续探索")}</h2>
      <div className="home-next-links">
        <a href={pathFor(locale,"community").replace(/\/?$/, "/")+"#question-draft"}><LineIcon name="chat" /><strong>{l("Toplulukta soru hazırla","Draft a community question","Community-Frage entwerfen","起草社区问题")} <Arrow /></strong><span>{l("Örneğini ekle, paylaşmadan önce gözden geçir.", "Add an example and review it before sharing.", "Beispiel ergänzen und vor dem Teilen prüfen.", "添加示例，分享前先检查。")}</span></a>
        <a href={studioHref}>
          <LineIcon name="studio" />
          <strong>{l("Görsel Stüdyo","Design Studio","Bildstudio","视觉工作室")} <Arrow /></strong>
          <span>{l("Bir afiş seç, başlığı değiştir ve indir.", "Pick a poster, edit the title and download it.", "Plakat wählen, Titel ändern und herunterladen.", "选择海报，更改标题并下载。")}</span>
        </a>
        <a className="home-flow-entry" href={pathFor(locale,"workstation") + "/#workstation-app"}>
          <LineIcon name="flow" />
          <strong>{l("Görsel iş akışları","Visual workflows","Visuelle Abläufe","可视化工作流")} <Arrow /></strong>
          <span>{l("Örnek CSV’yi incele, e-postaları maskele ve JSON’a dönüştür.","Inspect a sample CSV, mask emails and convert it to JSON.","Beispiel-CSV prüfen, E-Mails maskieren und in JSON umwandeln.","检查示例 CSV，遮蔽邮箱并转为 JSON。")}</span>
        </a>
      </div>
    </section>
  </div>;
}

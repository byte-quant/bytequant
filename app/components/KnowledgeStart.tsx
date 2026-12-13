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

export function KnowledgeStart({ locale, tools, guides }: { locale: Locale; tools: HomeToolSummary[]; guides: GuideHit[] }) {
  const l = (tr: string, en: string, de: string, zh: string) => ({ tr, en, de, zh })[locale];
  const headlines = editorialNews(newsItems);
  const digest = headlines.filter((item, i) => headlines.findIndex(n => n.source === item.source) === i).slice(0, 3);
  return <div className="knowledge-start">
    <div className="desk-cover">
      <div className="container desk-lead">
        <div className="desk-find">
          <span className="desk-label">ByteQuant / {l("Dijital çalışma masası", "Digital workspace", "Digitaler Arbeitsplatz", "数字工作台")}</span>
          <h1>{l("Bugün ne yapmak istiyorsun?", "What do you want to do today?", "Was möchtest du heute erledigen?", "今天你想做什么？")}</h1>
          <p>{l("Dosyanı hazırla, verini anla veya bir sorunu adım adım çöz. Rehberlerde ve araçlarda birlikte ara.", "Prepare a file, understand your data or solve a problem step by step. Search guides and tools together.", "Dateien vorbereiten, Daten verstehen und Probleme Schritt für Schritt lösen. Durchsuche Ratgeber und Werkzeuge.", "准备文件、读懂数据、逐步解决问题。一起搜索指南与工具。")}</p>
          <HeroToolSearch locale={locale} tools={tools} guides={guides} placeholder={l("PDF birleştir, hesabı böl, fotoğraf küçült…","Merge PDFs, split a bill, shrink a photo…","PDFs verbinden, Rechnung teilen, Foto verkleinern…","合并 PDF、分摊账单、压缩照片…")} />
          <div className="desk-links">{[
            ["pdf-birlestirme", l("PDF birleştir","Merge PDFs","PDFs verbinden","合并 PDF")],
            ["gorsel-sikistirici", l("Fotoğraf küçült","Compress photo","Bild verkleinern","压缩图片")],
            ["birim-fiyat-karsilastirici", l("Hangisi ucuz?","Which is cheaper?","Was ist günstiger?","哪个更便宜？")],
            ["gorselden-pdf",l("Fotoğrafları PDF yap","Photos to PDF","Fotos als PDF","照片转 PDF")],
            ["bahsis-hesap-bolusturucu",l("Hesabı böl","Split a bill","Rechnung teilen","分账")],
            ["csv-inceleyici", l("CSV aç","Open CSV","CSV öffnen","打开 CSV")],
          ].map(([slug,label]) => <Link key={slug} href={toolPath(locale,slug)+"#tool-workbench"}>{label} ↗</Link>)}</div>
        </div>
        <QuickWork locale={locale} />
      </div>
    </div>
    <PackStory locale={locale} />
    <PracticalCases locale={locale} />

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
            <p>{l("“Tablom bozuk” yerine küçük bir örnek ver. “0012 kodu Excel’de 12 oluyor. Baştaki sıfırları nasıl korurum?” sorusu, sütun türünü kontrol etmeyi akla getirir.", "Give a small example. “Excel turns 0012 into 12. How can I keep the leading zeros?” points readers towards checking the column type.", "Ein kleines Beispiel hilft. „Excel macht aus 0012 eine 12. Wie behalte ich die Nullen?“ lenkt den Blick auf den Spaltentyp.", "用小例子描述问题。“Excel 把 0012 变成 12，如何保留前导零？”能提示读者检查列类型。")}</p>
            <Link className="primary-button" href={pathFor(locale,"community")+"#question-draft"}>{l("Sorumu hazırla","Draft a question","Frage vorbereiten","起草问题")} →</Link>
          </div>
        </div>
        <p className="knowledge-policy">{l("Örnek, kaynak ve yorum birbirinden ayrılır. Bir hata bulduğunuzda düzeltme isteyebilirsiniz.", "Examples, sources, and interpretation are distinguished. You can request a correction when you find an error.", "Beispiele, Quellen und Einordnung bleiben unterscheidbar. Fehler können zur Korrektur gemeldet werden.", "区分示例、来源与解读。发现错误时，可以提出更正请求。")} <Link href={pathFor(locale, "standards")}>{l("Yayın ilkeleri", "Publishing standards", "Publikationsstandards", "发布标准")} →</Link></p>
      </div>
    </section>
    <details id="experiments" className="lab-more"><summary>{l("Hız, oran ve gecikme deneyleri","Speed, rate and latency experiments","Versuche zu Tempo, Anteil und Latenz","速度、比率与延迟实验")}</summary><ExperimentLab locale={locale} /></details>
  </div>;
}

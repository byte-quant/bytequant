import "./GuideReading.css";
import { csvDeliveryPractice } from "../lib/csv-delivery-guide";
import { guideModified, guideSections } from "../lib/guide-cases";
import { ExperimentLab } from "./ExperimentLab";
import { experiments } from "../lib/experiments";
import { GuideExamples, guideExampleText } from "./EditorialExample";
import Link from "next/link";
import type { LocalizedGuide, LocalizedGuideLocale } from "../lib/localized-guides";
import { getTool, type Tool } from "../lib/tools";
import { absoluteUrl, languageTag, organizationId, pathFor, postPath, schemaDate, toolPath, websiteId } from "../lib/site";
import { BrandLogo } from "./BrandLogo";
import { SchemaScript } from "./SchemaScript";
import { SiteShell } from "./SiteShell";
import { ToolCard } from "./ToolCard";
import { GuideValidationLab, guideValidationText, guidePlanStep } from "./GuideValidationLab";
import { GuideActionPlan } from "./GuideActionPlan";

const germanGuideSourceNotes = new Map<string, string>([
  ["dayanikli-metin-kodlama-donusturme-rehberi", "Unicode beschreibt die Normalisierungsformen, RFC 4648 die Base32-Kodierung und TOML die Array-Schreibweise. Prüfen Sie an Ihrem eigenen Text, ob nach dem Rückweg dieselben Bytes vorliegen."],
  ["json-yol-schema-birlestirme-rehberi", "Die JSON-Schema-Annotation examples liefert hier Testdaten, keine Validierung. RFC 8259 erklärt die Reihenfolge in Arrays, auf die es beim Zugriff auf das zweite Produkt ankommt."],
  ["okunabilir-teknik-icerik-kalite-rehberi", "WAI erläutert die Gliederung durch Überschriften. Ein verständlicher Hinweis braucht mehr: Lassen Sie beim fiktiven Kamera-Beispiel jemanden den nächsten Schritt ohne Hilfe finden."],
  ["eposta-konu-preheader-icerik-kalite-rehberi", "RFC 5322 beschreibt das Betrefffeld. ECMAScript erklärt die Textkürzung über UTF-16-Einheiten. Wie viel ein Postfach tatsächlich anzeigt, prüfen Sie im jeweiligen E-Mail-Programm."],
  ["accessible-markdown-html-table-publishing", "Das WAI-Beispiel erklärt, wie Tabellenzellen ihren Spaltenüberschriften zugeordnet werden. Prüfen Sie bei der Beispieltabelle zusätzlich, ob die Uhrzeit 14:30 zusammen mit der Überschrift „Zeit“ ausgegeben wird."],
  ["gunluk-hesaplamalari-e-tablo-olmadan", "Die SI-Broschüre erläutert Kilogramm und Gramm. Die Beträge und Prozentsätze im Ratgeber sind Rechenbeispiele, keine Angaben zu aktuellen Preisen oder amtlichen Steuersätzen."],
  ["erisebilir-html-dil-baslik-form-rehberi", "WAI erklärt, wie Beschriftungen und Hinweise mit Formularfeldern verknüpft werden. Testen Sie im veröffentlichten Formular zusätzlich, ob Feld und Hinweis beim Wechsel per Tab verständlich sind."],
  ["sitemap-robots-meta-indexleme-yayin-rehberi", "Google dokumentiert Sprachversionen, kanonische Adressen und noindex getrennt. Die fiktiven Adressen im Beispiel zeigen diese Unterschiede, sagen aber nichts über die Indexierung einer echten Seite."],
]);

function articleWordCount(text: string, locale: LocalizedGuideLocale) {
  const segmenter = new Intl.Segmenter(languageTag(locale), { granularity: "word" });
  return [...segmenter.segment(text)].filter((segment) => segment.isWordLike).length;
}

export function LocalizedGuidePage({ guide, locale }: { guide: LocalizedGuide; locale: LocalizedGuideLocale }) {
  const copy = guide.copy[locale];
  const isDe = locale === "de";
  const localized = <T,>(de: T, zh: T) => (isDe ? de : zh);
  const pageUrl = absoluteUrl(postPath(locale, guide.slug));
  const tools = guide.relatedTools.map(getTool).filter((tool): tool is Tool => Boolean(tool));
  const practiceTools = csvDeliveryPractice(guide.slug, locale, tools);
  const lead = copy.description.startsWith(copy.excerpt) ? copy.description : copy.excerpt;
  const sections = guideSections(guide.slug, locale, copy.sections);
  const summary = lead === copy.description || sections.some(section => section.paragraphs.includes(copy.description)) ? "" : copy.description;
  const contentsLabel = localized("Inhaltsverzeichnis", "文章目录");
  const practiceLabel = localized("Übung und Kontrolle", "练习与核对");
  const articleText = [guideExampleText(guide.slug, locale), copy.title, lead, summary, ...sections.flatMap((section) => [section.heading, ...section.paragraphs, ...(section.bullets ?? [])]), guideValidationText(guide.slug, copy.title, copy.description, locale, practiceTools)].join(" ");
  const wordCount = articleWordCount(articleText, locale);
  const published = new Intl.DateTimeFormat(languageTag(locale), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${guide.date}T00:00:00Z`));
  const modifiedDate=guideModified(guide.slug,locale,guide.updated ?? guide.date);
  const updated = new Intl.DateTimeFormat(languageTag(locale), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${modifiedDate}T00:00:00Z`));
  const chapters = sections.map((section,index)=>({
    "@type":"WebPageElement", name:section.heading,
    url:pageUrl+"#guide-section-"+(index+1)
  }));
  const schema = [
    { "@context": "https://schema.org", "@type": "BlogPosting", hasPart: chapters, "@id": `${pageUrl}#article`, headline: copy.title, description: copy.description, url: pageUrl, datePublished: schemaDate(guide.date), dateModified: schemaDate(modifiedDate), inLanguage: languageTag(locale), isAccessibleForFree: true, articleSection: copy.category, wordCount, citation: guide.sources?.map((source) => source.url), mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl, url: pageUrl, breadcrumb: { "@id": pageUrl + "#breadcrumb" } }, isPartOf: { "@id": websiteId }, about: tools.map((tool) => ({ "@type": "WebApplication", "@id": absoluteUrl(toolPath(locale, tool.slug)) + "#application", name: tool.title[locale], url: absoluteUrl(toolPath(locale, tool.slug)) })), author: { "@type": "Organization", "@id": `${absoluteUrl("/")}#editorial`, name: "ByteQuant Editorial", url: absoluteUrl(pathFor(locale, "about")), parentOrganization: { "@id": organizationId } }, publisher: { "@id": organizationId } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", "@id": `${pageUrl}#breadcrumb`, itemListElement: [{ "@type": "ListItem", position: 1, name: localized("Startseite", "首页"), item: absoluteUrl(pathFor(locale, "home")) }, { "@type": "ListItem", position: 2, name: localized("Ratgeber", "指南"), item: absoluteUrl(pathFor(locale, "blog")) }, { "@type": "ListItem", position: 3, name: copy.title, item: pageUrl }] },
  ];

  return (
    <SiteShell locale={locale} alternateHref={postPath("en", guide.slug)} languageHrefs={{ tr: postPath("tr", guide.slug), en: postPath("en", guide.slug), de: postPath("de", guide.slug), zh: postPath("zh", guide.slug) }}>
      <SchemaScript data={schema} />
      <article className="article-page localized-guide-page" lang={languageTag(locale)}>
        <header className="article-header">
          <div className="container article-header-inner">
            <nav className="breadcrumbs" aria-label={localized("Brotkrumen", "面包屑导航")}>
              <Link href={pathFor(locale, "home")}>{localized("Startseite", "首页")}</Link><span>/</span>
              <Link href={pathFor(locale, "blog")}>{localized("Ratgeber", "指南")}</Link><span>/</span>
              <span>{copy.category}</span>
            </nav>
            <div className="article-meta"><span>{copy.category}</span><span aria-hidden="true">·</span><time dateTime={guide.date}>{published}</time><span aria-hidden="true">·</span><span>{copy.readTime}</span></div>
            <h1>{copy.title}</h1>
            <p>{lead}</p>
            <nav className="guide-jumps" aria-label={contentsLabel}><a href="#guide-index">{contentsLabel} ↓</a><a href="#guide-practice">{practiceLabel} ↓</a></nav>
            <div className="byline"><BrandLogo /><div><Link href={pathFor(locale, "about")}><strong>ByteQuant Editorial</strong></Link><small>{localized("Technik- und Datenratgeber", "技术与数据指南")}</small></div></div>
            {modifiedDate !== guide.date ? <small className="article-updated"><time dateTime={modifiedDate}>{localized(`Fachlich aktualisiert: ${updated}`, `内容更新：${updated}`)}</time></small> : null}
          </div>
        </header>

        <div className="container article-layout localized-guide-layout">
          <aside className="article-toc localized-guide-toc" id="guide-index" aria-label={localized("Inhaltsverzeichnis", "文章目录")}>
            <strong>{localized("In diesem Ratgeber", "本指南内容")}</strong>
            {sections.map((section, index) => (
              <a href={`#guide-section-${index + 1}`} key={section.heading}>
                <b aria-hidden="true">{String(index + 1).padStart(2, "0")}</b><span>{section.heading}</span>
              </a>
            ))}
            {guide.sources?.length ? <a href="#sources"><b aria-hidden="true">↗</b><span>{localized("Quellen","参考来源")}</span></a> : null}
            {tools[0] ? <Link className="toc-tool" href={toolPath(locale, tools[0].slug)}><b>{localized("Passendes Werkzeug", "相关工具")}</b><span>{tools[0].title[locale]} →</span></Link> : null}
            <div className="localized-editorial-note"><strong>{localized("Redaktioneller Hinweis", "编辑说明")}</strong><Link className="text-link" href={pathFor(locale, "standards")}>{localized("Publikationsstandards und Korrekturen", "发布标准与更正流程")} →</Link></div>
          </aside>

          <div className="article-body">
            {summary && <div className="article-summary"><strong>{localized("Was Sie mitnehmen", "读完您将掌握")}</strong><p>{summary}</p></div>}
            {sections.map((section, index) => (
              <section id={`guide-section-${index + 1}`} key={section.heading}>
                <a className="guide-up" href="#guide-index" aria-label={contentsLabel}>↑</a>
                <span className="section-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <h2>{section.heading}</h2>
                {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {section.bullets?.length ? <ul>{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul> : null}
              </section>
            ))}
            {(guide.slug === experiments.rate.guide || guide.slug === experiments.speed.guide || guide.slug === experiments.delay.guide) && <ExperimentLab locale={locale} initial={guide.slug === experiments.rate.guide ? "rate" : guide.slug === experiments.delay.guide ? "delay" : "speed"} embedded="guide" />}
            <GuideExamples slug={guide.slug} locale={locale} />
            {guide.sources?.length ? <section id="sources" className="article-sources"><h2>{localized("Quellen und weiterführende Dokumentation", "来源与延伸文档")}</h2><p>{copy.sourceNote ?? localized(germanGuideSourceNotes.get(guide.slug) ?? "Die Dokumentation erklärt die technischen Grundlagen. Die im Text ausdrücklich als erfunden bezeichneten Beispiele sind keine Produktmessungen.", "以下文档解释技术基础。文中明确标注为虚构的案例不是真实产品测试。")}</p><ol>{guide.sources.map((source) => <li key={source.url}><a href={source.url} rel="noopener noreferrer">{source.title[locale]} <span className="link-arrow" aria-hidden="true" /></a></li>)}</ol></section> : null}

            <details className="lab-more" id="guide-practice"><summary>{localized("Übung und Ergebniskontrolle", "练习与结果核对")}</summary>
            <GuideActionPlan guideTitle={copy.title} locale={locale} tools={practiceTools.map(tool => guidePlanStep(tool, locale))} />
            <GuideValidationLab slug={guide.slug} guideTitle={copy.title} guideSummary={copy.description} locale={locale} tools={practiceTools} />
            </details>
          </div>
        </div>
      </article>

      <section className="section related-section"><div className="container"><div className="section-heading split-heading"><div><span className="kicker">{localized("WERKZEUGE ZUM RATGEBER", "指南相关工具")}</span><h2>{localized("Arbeitsablauf direkt ausprobieren", "立即尝试工作流")}</h2></div><Link className="text-link" href={pathFor(locale, "tools")}>{localized("Alle Werkzeuge", "全部工具")} →</Link></div><div className="tool-grid">{tools.map((tool) => <ToolCard key={tool.slug} tool={tool} locale={locale} />)}</div></div></section>
    </SiteShell>
  );
}

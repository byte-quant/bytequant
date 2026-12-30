import "./GuideReading.css";
import { csvDeliveryPractice } from "../lib/csv-delivery-guide";
import { guideIntroduction, guideModified, guideSections } from "../lib/guide-cases";
import { ExperimentLab } from "./ExperimentLab";
import { experiments } from "../lib/experiments";
import { GuideExamples, guideExampleText } from "./EditorialExample";
import Link from "next/link";
import type { EditorialLocale, Post } from "../lib/posts";
import { posts } from "../lib/posts";
import { getTool, type Tool } from "../lib/tools";
import { absoluteUrl, languageTag, organizationId, pathFor, postLanguageHrefs, postPath, schemaDate, siteUrl, toolPath, websiteId } from "../lib/site";
import { SchemaScript } from "./SchemaScript";
import { SiteShell } from "./SiteShell";
import { getLocalizedGuide } from "../lib/localized-guides";
import { BrandLogo } from "./BrandLogo";
import { GuideValidationLab, guideValidationText, guidePlanStep } from "./GuideValidationLab";
import { GuideActionPlan } from "./GuideActionPlan";

const articleUi = {
  tr: { home: "Ana sayfa", guides: "Rehberler", breadcrumb: "Sayfa yolu", updated: "Güncellendi", byline: "Teknoloji ve veri rehberleri", inGuide: "Bu rehberde", tryTool: "İlgili aracı deneyin", sources: "Kaynaklar", short: "Kısa cevap", sourcesTitle: "Kaynaklar ve doğrulama", sourcesIntro: "Bu rehber hazırlanırken aşağıdaki birincil ve resmî belgeler kontrol edildi. Bağlantıların güncel sürüm ve değişiklik tarihlerini ayrıca inceleyin.", related: "İLGİLİ ARAÇLAR", practice: "Bu rehberi uygulamaya dönüştürün", method: "Editoryal yöntem", methodBody: "İçerik, görünür ByteQuant ürün davranışı ve varsa listelenen birincil kaynaklarla karşılaştırılarak hazırlanır. Genel bilgilendirmedir; hukuki veya güvenlik danışmanlığı değildir.", action: "Bilgiyi uygulamaya dönüştürün", start: "araçla cihazınızda çalışmaya başlayın", explore: "Araçları keşfet", next: "SONRAKİ OKUMA", relatedGuides: "İlgili rehberler", all: "Tüm rehberler", read: "Rehberi oku" },
  en: { home: "Home", guides: "Guides", breadcrumb: "Breadcrumb", updated: "Updated", byline: "Technology and data guides", inGuide: "In this guide", tryTool: "Try the related tool", sources: "Sources", short: "Short answer", sourcesTitle: "Sources and verification", sourcesIntro: "The following primary and official documentation was checked for this guide. Review each source's current version and change date as well.", related: "RELATED TOOLS", practice: "Put this guide into practice", method: "Editorial method", methodBody: "Content is checked against visible ByteQuant product behavior and the listed primary sources where available. It is general information, not legal or security advice.", action: "Turn guidance into action", start: "tools on your device", explore: "Explore tools", next: "READ NEXT", relatedGuides: "Related guides", all: "All guides", read: "Read guide" },
} as const;

// Rank by shared tasks and topic. Catalog order alone must not create a recommendation.
const genericTerms = new Set("the and for are how your with without from guide guides using workflow workflows checklist check tools tool data practical before after when into what why can that review about through".split(" "));
function topics(post: Post) {
  return new Set((post.title.en.toLowerCase().match(/[a-z0-9]{3,}/g) ?? []).filter(word => !genericTerms.has(word)));
}
const topicIndex = new Map(posts.map(item => [item.slug, topics(item)]));
function postRelevance(current: Post, candidate: Post) {
  const sharedTools = candidate.relatedTools.filter(slug => current.relatedTools.includes(slug)).length;
  const relevant = topicIndex.get(current.slug);
  const sharedTerms = Array.from(topicIndex.get(candidate.slug) ?? []).filter(term => relevant?.has(term)).length;
  return sharedTools * 4 + (candidate.category.tr === current.category.tr ? 2 : 0) + sharedTerms;
}

export function ArticlePage({ post, locale }: { post: Post; locale: EditorialLocale }) {
  const isTr = locale === "tr";
  const ui = articleUi[locale];
  const currentLanguage = languageTag(locale);
  const pageUrl = absoluteUrl(postPath(locale, post.slug));
  const alternateHref = postPath(isTr ? "en" : "tr", post.slug);
  const relatedPosts = posts
    .filter((item) => item.slug !== post.slug)
    .map(item => ({ item, score: postRelevance(post, item) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.item.date.localeCompare(a.item.date))
    .map(({ item }) => item)
    .slice(0, 3);
  const relatedTools = post.relatedTools
    .map((slug) => getTool(slug))
    .filter((tool): tool is Tool => Boolean(tool));
  const practiceTools = csvDeliveryPractice(post.slug, locale, relatedTools);
  const primaryTool = relatedTools[0];
  const isFourLanguageGuide = Boolean(getLocalizedGuide(post.slug));
  const formattedDate = new Intl.DateTimeFormat(currentLanguage, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${post.date}T00:00:00.000Z`));
  const modifiedDate = guideModified(post.slug,locale,post.updated ?? post.date);
  const formattedModifiedDate = new Intl.DateTimeFormat(currentLanguage, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${modifiedDate}T00:00:00.000Z`));
  const sections = guideSections(post.slug, locale, post.sections[locale]);
  const { lead, summary } = guideIntroduction(post.description[locale], post.excerpt[locale], sections);
  const contentsLabel = ui.inGuide;
  const practiceLabel = isTr ? "Uygulama ve kontrol" : "Practice and check";
  const visibleArticleText = [guideExampleText(post.slug, locale), post.title[locale], lead, summary, ...sections.flatMap((section) => [section.heading, ...section.paragraphs, ...(section.bullets ?? [])]), guideValidationText(post.slug, post.title[locale], post.description[locale], locale, practiceTools)].join(" ");
  const wordCount = visibleArticleText.trim().split(/\s+/).length;
  const chapters = sections.map((section,index)=>({
    "@type":"WebPageElement", name:section.heading,
    url:pageUrl+"#section-"+(index+1)
  }));
  const schema = [
    {
      "@context": "https://schema.org", "@type": "BlogPosting", hasPart: chapters, "@id": `${pageUrl}#article`, headline: post.title[locale], description: post.description[locale], url: pageUrl,
      datePublished: schemaDate(post.date), dateModified: schemaDate(modifiedDate), inLanguage: currentLanguage, isAccessibleForFree: true, articleSection: post.category[locale], wordCount,
      mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl, url: pageUrl, breadcrumb: { "@id": pageUrl + "#breadcrumb" } }, isPartOf: { "@id": websiteId },
      about: relatedTools.map((tool) => ({ "@type": "SoftwareApplication", "@id": absoluteUrl(toolPath(locale, tool.slug)) + "#application", name: tool.title[locale], url: absoluteUrl(toolPath(locale, tool.slug)) })),
      author: { "@type": "Organization", "@id": `${siteUrl}/#editorial`, name: "ByteQuant Editorial", url: absoluteUrl(pathFor(locale, "about")), parentOrganization: { "@id": organizationId } },
      publisher: { "@id": organizationId }, citation: post.sources?.map((source) => source.url),
    },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", "@id": `${pageUrl}#breadcrumb`, itemListElement: [{ "@type": "ListItem", position: 1, name: ui.home, item: absoluteUrl(pathFor(locale, "home")) }, { "@type": "ListItem", position: 2, name: ui.guides, item: absoluteUrl(pathFor(locale, "blog")) }, { "@type": "ListItem", position: 3, name: post.title[locale], item: pageUrl }] },
  ];

  return (
    <SiteShell locale={locale} alternateHref={alternateHref} languageHrefs={postLanguageHrefs(post.slug, isFourLanguageGuide)}>
      <SchemaScript data={schema} />
      <article className="article-page">
        <header className="article-header">
          <div className="container article-header-inner">
            <nav className="breadcrumbs" aria-label={ui.breadcrumb}>
              <Link href={pathFor(locale, "home")}>{ui.home}</Link>
              <span>/</span>
              <Link href={pathFor(locale, "blog")}>{ui.guides}</Link>
              <span>/</span>
              <span>{post.category[locale]}</span>
            </nav>
            <div className="article-meta">
              <span>{post.category[locale]}</span><span>·</span>
              <time dateTime={post.date}>{formattedDate}</time><span>·</span>
              <span>{post.readTime[locale]}</span>
              {modifiedDate !== post.date && <><span>·</span><time dateTime={modifiedDate}>{ui.updated} {formattedModifiedDate}</time></>}
            </div>
            <h1>{post.title[locale]}</h1>
            <p>{lead}</p>
            <nav className="guide-jumps" aria-label={contentsLabel}><a href="#guide-index">{contentsLabel} ↓</a><a href="#guide-practice">{practiceLabel} ↓</a></nav>
            <div className="byline">
              <BrandLogo />
              <div><Link href={pathFor(locale, "about")}><strong>ByteQuant Editorial</strong></Link><small>{ui.byline}</small></div>
            </div>
          </div>
        </header>

        <div className="container article-layout">
          <aside className="article-toc" id="guide-index" aria-label={contentsLabel}>
            <strong>{ui.inGuide}</strong>
            {sections.map((section, index) => (
              <a href={`#section-${index + 1}`} key={section.heading}>
                <span>{String(index + 1).padStart(2, "0")}</span>{section.heading}
              </a>
            ))}
            {primaryTool && (
              <Link className="toc-tool" href={toolPath(locale, primaryTool.slug)}>
                <b>{ui.tryTool}</b>
                <span>{primaryTool.title[locale]} →</span>
              </Link>
            )}
            {post.sources && <a href="#sources"><span><i aria-hidden="true" className="link-arrow" /></span>{ui.sources}</a>}
          </aside>

          <div className="article-body">
            {summary && <div className="article-summary"><strong>{ui.short}</strong><p>{summary}</p></div>}
            {sections.map((section, index) => (
              <section id={`section-${index + 1}`} key={section.heading}>
                <a className="guide-up" href="#guide-index" aria-label={contentsLabel}>↑</a>
                <span className="section-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <h2>{section.heading}</h2>
                {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {section.bullets && <ul>{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}
              </section>
            ))}

            {(post.slug === experiments.rate.guide || post.slug === experiments.speed.guide || post.slug === experiments.delay.guide) && <ExperimentLab locale={locale} initial={post.slug === experiments.rate.guide ? "rate" : post.slug === experiments.delay.guide ? "delay" : "speed"} embedded="guide" />}
            <GuideExamples slug={post.slug} locale={locale} />

            {post.sources && <section id="sources" className="article-sources"><span className="section-index"><i aria-hidden="true" className="link-arrow" /></span><h2>{ui.sourcesTitle}</h2><ol>{post.sources.map((source) => <li key={source.url}><a href={source.url} rel="noopener noreferrer">{source.title[locale]} <span className="link-arrow" aria-hidden="true" /></a></li>)}</ol></section>}

            <details className="lab-more" id="guide-practice"><summary>{locale === "tr" ? "Uygulama adımları ve sonuç kontrolü" : "Practice steps and result checks"}</summary>
            <GuideActionPlan guideTitle={post.title[locale]} locale={locale} tools={practiceTools.map(tool => guidePlanStep(tool, locale))} />
            <GuideValidationLab slug={post.slug} guideTitle={post.title[locale]} guideSummary={post.description[locale]} locale={locale} tools={practiceTools} />
            </details>

            <section className="article-related-tools" aria-labelledby="article-related-tools-title">
              <span className="kicker">{ui.related}</span>
              <h2 id="article-related-tools-title">{ui.practice}</h2>
              <div className="article-tool-links">
                {relatedTools.map((tool) => (
                  <Link href={toolPath(locale, tool.slug)} key={tool.slug}>
                    <span className={`tool-mark category-${tool.category}`}>{tool.mark}</span>
                    <span><strong>{tool.title[locale]}</strong><small>{tool.short[locale]}</small></span>
                    <b aria-hidden="true">→</b>
                  </Link>
                ))}
              </div>
            </section>

            <div className="article-note">
              <strong>{ui.method}</strong>
              <Link className="text-link" href={pathFor(locale, "standards")}>{locale === "tr" ? "Yayın ilkeleri ve düzeltme süreci" : "Publishing standards and corrections"} →</Link>
            </div>

          </div>
        </div>
      </article>

      {relatedPosts.length > 0 && <section className="section related-posts">
        <div className="container">
          <div className="section-heading split-heading">
            <div><span className="kicker">{ui.next}</span><h2>{ui.relatedGuides}</h2></div>
            <Link className="text-link" href={pathFor(locale, "blog")}>{ui.all} →</Link>
          </div>
          <div className="post-grid">
            {relatedPosts.map((item) => (
              <article className="post-card" key={item.slug}>
                <span>{item.category[locale]} · {item.readTime[locale]}</span>
                <h3><Link href={postPath(locale, item.slug)}>{item.title[locale]}</Link></h3>
                <p data-reusable-summary="related-guide">{item.excerpt[locale]}</p>
                <Link className="text-link" href={postPath(locale, item.slug)}>{ui.read} →</Link>
              </article>
            ))}
          </div>
        </div>
      </section>}
    </SiteShell>
  );
}

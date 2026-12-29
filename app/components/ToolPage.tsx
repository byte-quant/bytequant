import "./ToolCategories.css";
import "./MobileToolFlows.css";
import "./ContinueTools.css";
import { LineIcon } from "./LineIcon";
import { PackStory } from "./PackStory";
import { taskChoices } from "../lib/task-checks";
import { ExperimentLab } from "./ExperimentLab";
import { experiments } from "../lib/experiments";
import { getEditorialExample } from "../lib/editorial-examples";
import { toolPageDate } from "../lib/editorial-release";
import Link from "next/link";
import { categories, getRelatedTools, getTool, publicTools as tools, type Tool } from "../lib/tools";
import { contactEmail, absoluteUrl, languageTag, organizationId, pathFor, postPath, schemaDate, toolPath, websiteId, type Locale } from "../lib/site";
import { SchemaScript } from "./SchemaScript";
import { SiteShell } from "./SiteShell";
import { ToolUsageTracker } from "./ToolUsage";
import { ToolWorkbench } from "./ToolWorkbench";
import { referenceCopy, referencePath, references } from "../lib/references";
import { posts } from "../lib/posts";
import { localizedGuides } from "../lib/localized-guides";
import { AgentToolBridge } from "./AgentToolBridge";
import { WorkspaceToolBridge } from "./WorkspaceToolBridge";
import { ToolExperience } from "./ToolExperience";
import { toolQuestions } from "../lib/tool-questions";
import "./ToolTaskSurface.css";
import "./ToolReading.css";
import { ToolEditorialReview, hasVerifiedDemo } from "./ToolEditorialReview";
import { getToolGuidanceDetails } from "../lib/tool-guidance";
import { getToolDeepDive } from "../lib/tool-deep-dives";
import { rankToolGuides } from "../lib/guide-relevance";
import { readingNotes } from "../lib/reading-notes";
import { ToolAlternatives } from "./ToolAlternatives";
import { practiceIndex } from "../lib/related-practice";
const choices = practiceIndex(tools);

const categoryIcons = {
  prompt: "chat", text: "text", data: "panel", converter: "exchange", security: "shield",
  calculation: "calculator", general: "tools", ai: "spark", codeSecurity: "code", research: "search",
} as const;

function titleIcon(tool: Tool) {
  if (/(?:^|-)pdf(?:-|$)/u.test(tool.slug)) return "document";
  if (/^(?:gorsel|resim|webp|png|jpg)-/u.test(tool.slug)) return "studio";
  return categoryIcons[tool.category];
}

export function ToolPage({ tool, locale }: { tool: Tool; locale: Locale }) {
  const localized = (tr: string, en: string, de: string, zh: string) => ({ tr, en, de, zh })[locale];
  const currentLanguage = languageTag(locale);
  const guidance = getToolGuidanceDetails(tool);
  const deepDive = getToolDeepDive(tool.slug);
  const example = getEditorialExample(tool.slug);
  const pageUrl = absoluteUrl(toolPath(locale, tool.slug));
  const alternateHref = toolPath(locale === "tr" ? "en" : "tr", tool.slug);
  const { reading } = taskChoices(tool, tools);
  const adjacent = choices.get(tool.slug) ?? [];
  const related = adjacent.length ? adjacent.slice(0,3) : getRelatedTools(tool);
  const compareOutput = !["kvkk-veri-maskeleyici","jwt-decoder","guclu-parola-uretici","hatirlanabilir-parola-uretici"].includes(tool.slug) && (["text", "data", "converter", "security"] as const).includes(tool.category as "text" | "data" | "converter" | "security");
  const relatedReference = references.find((guide) => guide.toolSlug === tool.slug);
  const relatedReferenceCopy = relatedReference ? referenceCopy(relatedReference, locale) : null;
  const library = locale === "de" || locale === "zh"
    ? localizedGuides.map(g=>({slug:g.slug, relatedTools:g.relatedTools, ...g.copy[locale]}))
    : posts.map(p=>({slug:p.slug, relatedTools:p.relatedTools, title:p.title[locale], excerpt:p.excerpt[locale], sections:p.sections[locale]}));
  const focused = rankToolGuides(tool,library.filter(g=>g.relatedTools.includes(tool.slug)),getTool);
  const recommendations: Record<string,string[]> = {
    "gorsel-sikistirici":["webp-png-jpg-gorsel-format-optimizasyonu"],
    "pdf-birlestirme":["pdf-birlestirme-bolme-gizlilik-guvenlik","gorsellerden-pdf-olusturma-tarayici-rehberi"],
    "kvkk-veri-maskeleyici":["csv-kvkk-maskeleme-json-pipeline","gizlilik-saklama-anonimlestirme-rehberi"],
    "metin-farki-diff":["markdown-diff-editor-icerik-is-akisi","json-yapisal-diff-api-surumleme"],
    "json-bicimlendirici":["json-yol-schema-birlestirme-rehberi","json-yapisal-diff-api-surumleme"],
    "kelime-sayaci":["unicode-text-percentage-time-productivity-workflow","inclusive-tone-headline-review"],
    "birim-fiyat-karsilastirici":["gunluk-hesaplamalari-e-tablo-olmadan"],
    "pdf-bolme":["pdf-birlestirme-bolme-gizlilik-guvenlik"],
    "gorselden-pdf":["gorsellerden-pdf-olusturma-tarayici-rehberi","pdf-birlestirme-bolme-gizlilik-guvenlik"],
    "gorsel-boyutlandirici":["webp-png-jpg-gorsel-format-optimizasyonu","gorsellerden-pdf-olusturma-tarayici-rehberi"],
    "gorsel-format-donusturucu":["webp-png-jpg-gorsel-format-optimizasyonu","gorsellerden-pdf-olusturma-tarayici-rehberi"],
  };
  const curated = recommendations[tool.slug]?.filter(slug=>library.some(g=>g.slug===slug));
  const guideLinks = Array.from(new Set(curated?.length ? curated : [...focused.map(g=>g.slug), ...reading]))
    .flatMap(slug=>library.filter(g=>g.slug===slug)).slice(0,2);
  const faq = toolQuestions(tool.slug,locale);
  const schema = [
    { "@context": "https://schema.org", "@type": "WebPage", "@id": `${pageUrl}#page`, name: tool.title[locale], description: tool.short[locale], url: pageUrl, inLanguage: currentLanguage, dateModified: schemaDate(toolPageDate(tool.slug)), isPartOf: { "@id": websiteId }, primaryImageOfPage: { "@type": "ImageObject", url: absoluteUrl("/og.png") }, isAccessibleForFree: true, publisher: { "@id": organizationId },
      about: { "@id": pageUrl + "#application" },
      relatedLink: guideLinks.map(guide=>absoluteUrl(postPath(locale,guide.slug))),
      hasPart: [{ "@id": pageUrl + "#how-to" }, { "@id": pageUrl + "#tool-faq" }],
      mainEntity: { "@id": `${pageUrl}#application` }, breadcrumb: { "@id": `${pageUrl}#breadcrumb` } },
    { "@context": "https://schema.org", "@type": "WebApplication", "@id": `${pageUrl}#application`, name: tool.title[locale], description: tool.description[locale], url: pageUrl, mainEntityOfPage: { "@id": `${pageUrl}#page` }, applicationCategory: "UtilitiesApplication", operatingSystem: "Any current standards-based browser", browserRequirements: "JavaScript enabled; secure context required for Web Crypto and PWA installation", inLanguage: currentLanguage, isAccessibleForFree: true, dateModified: schemaDate(toolPageDate(tool.slug)), featureList: [tool.short[locale]], isRelatedTo: adjacent.slice(0,4).map(item=>({ "@id": absoluteUrl(toolPath(locale,item.slug))+"#application" })), subjectOf: guideLinks.map(guide=>({ "@id": absoluteUrl(postPath(locale,guide.slug))+"#article" })), offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, creator: { "@id": organizationId }, isPartOf: { "@id": websiteId }, privacyPolicy: absoluteUrl(pathFor(locale, "privacy")) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", "@id": `${pageUrl}#breadcrumb`, itemListElement: [{ "@type": "ListItem", position: 1, name: localized("Ana sayfa", "Home", "Startseite", "首页"), item: absoluteUrl(pathFor(locale, "home")) }, { "@type": "ListItem", position: 2, name: localized("Araçlar", "Tools", "Werkzeuge", "工具"), item: absoluteUrl(pathFor(locale, "tools")) }, { "@type": "ListItem", position: 3, name: tool.title[locale], item: pageUrl }] },
    { "@context": "https://schema.org", "@type": "HowTo", "@id": `${pageUrl}#how-to`, name: localized(`${tool.title[locale]} nasıl kullanılır?`, `How to use ${tool.title[locale]}`, `${tool.title[locale]} verwenden`, `如何使用${tool.title[locale]}`), description: tool.short[locale], inLanguage: currentLanguage, isPartOf: { "@id": pageUrl + "#page" }, about: { "@id": pageUrl + "#application" }, tool: [{ "@type": "HowToTool", name: localized("Güncel bir web tarayıcısı", "A current web browser", "Ein aktueller Webbrowser", "现代网页浏览器") }], step: tool.steps[locale].map((text, index) => ({ "@type": "HowToStep", position: index + 1, name: localized(`${index + 1}. adım`, `Step ${index + 1}`, `Schritt ${index + 1}`, `第 ${index + 1} 步`), text, url: `${pageUrl}#how-to-step-${index + 1}` })) },
    { "@context": "https://schema.org", "@type": "FAQPage", "@id": pageUrl + "#tool-faq", url: pageUrl + "#tool-faq", isPartOf: { "@id": pageUrl + "#page" }, inLanguage: currentLanguage,
      mainEntity: faq.map(([question, answer], index) => ({ "@type": "Question", url: pageUrl + "#answer-" + (index + 1), name: question, acceptedAnswer: { "@type": "Answer", text: answer.replace(/`/g,"") } })) },
  ];
  return (
    <SiteShell locale={locale} alternateHref={alternateHref} languageHrefs={{ tr: toolPath("tr", tool.slug), en: toolPath("en", tool.slug), de: toolPath("de", tool.slug), zh: toolPath("zh", tool.slug) }}>
      <SchemaScript data={schema} />
      <ToolUsageTracker slug={tool.slug} />
      <div className="container page-top"><nav className="breadcrumbs" aria-label={localized("Sayfa yolu", "Breadcrumb", "Brotkrumen", "面包屑导航")}><Link href={pathFor(locale, "home")}>{localized("Ana sayfa", "Home", "Startseite", "首页")}</Link><span>/</span><Link href={pathFor(locale, "tools")}>{localized("Araçlar", "Tools", "Werkzeuge", "工具")}</Link><span>/</span><span>{tool.title[locale]}</span></nav></div>
      <div className="tool-opening">
      <section className="tool-hero"><div className="container"><div className="tool-title-row"><span aria-hidden="true" className={`tool-mark tool-mark-xl category-${tool.category}`}><LineIcon name={titleIcon(tool)} /></span><div><span className="kicker">{categories[tool.category].label[locale]} <span className="tool-access">· {localized("Ücretsiz · Hesap gerekmez","Free · No account needed","Kostenlos · Ohne Anmeldung","免费 · 无需注册")}</span></span><h1>{tool.title[locale]}</h1></div></div></div></section>
      <section className="container tool-answer-card" data-tool-intent="specific" aria-label={localized("Araç özeti","Tool overview","Überblick","工具简介")}>
        <div className="tool-answer-copy"><p>{tool.short[locale]}</p></div>
        <nav aria-label={localized("Araç içi hızlı bağlantılar", "Tool quick links", "Werkzeug-Schnelllinks", "工具快捷链接")}>
          <a href="#tool-workbench">{localized("Araca geç", "Go to tool", "Zum Werkzeug", "使用工具")} ↓</a>
          <a href="#how-to">{localized("Nasıl kullanılır?", "How to use", "Anleitung", "使用方法")}</a>
        </nav>
      </section>
      </div>
      <div className="container tool-workbench-stack tool-runtime-first" id="tool-workbench" tabIndex={-1} data-stage-three-ready="true" data-tool-quality-contract="catalog-v2" data-input-output-contract="guided-v4" data-tool-slug={tool.slug} data-tool-category={tool.category} data-input-profile={guidance.input[locale]}><WorkspaceToolBridge slug={tool.slug} locale={locale} /><AgentToolBridge slug={tool.slug} locale={locale} /><div id={`run-${tool.slug}`} className="tool-runtime-anchor"><ToolWorkbench slug={tool.slug} locale={locale} /></div><ToolExperience slug={tool.slug} title={tool.title[locale]} locale={locale} compare={compareOutput} related={related.map((item) => ({ slug: item.slug, title: item.title[locale] }))} /></div>
      {(tool.slug === experiments.rate.tool || tool.slug === experiments.delay.tool) && <div className="container"><ExperimentLab locale={locale} initial={tool.slug === experiments.rate.tool ? "rate" : "delay"} embedded="tool" /></div>}
      {tool.slug==="birim-fiyat-karsilastirici" && <PackStory locale={locale} embedded />}
      <div id="how-to"><ToolEditorialReview tool={tool} locale={locale} faq={faq}>
        <nav className="guide-shortcuts" aria-label={localized("Uygulamalı örnekler", "Practice links", "Praxislinks", "练习链接")}>
          {(example || deepDive) ? <a href={example ? `#editorial-example-${tool.slug}` : "#worked-example"}>{localized("Çözümlü örnek", "Worked example", "Praxisbeispiel", "实践示例")}</a> : hasVerifiedDemo(tool.slug) ? <a href="#computed-example">{localized("Örnek sonuç","Sample result","Beispielergebnis","示例结果")}</a> : <a href="#tool-comparison">{localized("Örnek karşılaştırma", "Compare examples", "Beispiele vergleichen", "对照示例")}</a>}
          {(tool.slug === experiments.rate.tool || tool.slug === experiments.delay.tool) && <a href="#lab">{localized("Canlı deney", "Experiment", "Experiment", "互动实验")}</a>}
          <a href="#self-test">{localized("Kendini dene","Test yourself","Selbsttest","自测")}</a>
        </nav>
      </ToolEditorialReview></div>
      <div className="container task-feedback">
        <a href={"mailto:"+contactEmail+"?subject="+encodeURIComponent(tool.title[locale]+" ("+locale+")")}>{localized("Hatalı sonuç bildir","Report an incorrect result","Falsches Ergebnis melden","反馈结果错误")} <span className="link-arrow" aria-hidden="true" /></a>
        <span>{localized("Beklediğin ve gördüğün sonucu uydurma bir örnekle anlat. Özel dosya gönderme.","Describe expected and actual results with made-up data. Keep private files out.","Soll und Ist mit erfundenen Daten erklären. Keine privaten Dateien senden.","请用虚构数据说明预期和实际结果，不要发送私人文件。")}</span>
      </div>
      <div className="tool-reading-links">
      {guideLinks.length > 0 && <section className="container task-reading" data-guide-links="editorial">
        <h2>{localized("Rehberlerden seçmeler", "From the guides", "Aus den Ratgebern", "指南选读")}</h2>
        {guideLinks.map(guide=><article key={guide.slug}>
          <h3><Link href={postPath(locale,guide.slug)}>{guide.title} →</Link></h3>
          <ul>{readingNotes(guide,tool,locale).map(note=><li key={note.anchor}>
            <Link href={postPath(locale,guide.slug)+"#"+note.anchor}>{note.heading}</Link>
          </li>)}</ul>
        </article>)}
      </section>}
      {relatedReference && relatedReferenceCopy && <section className="container tool-reference-link"><div><span className="kicker">{localized("HIZLI BAŞVURU", "QUICK REFERENCE", "SCHNELLREFERENZ", "快速参考")}</span><h2>{relatedReferenceCopy.title}</h2><p>{relatedReferenceCopy.description}</p></div><Link className="secondary-button" href={referencePath(locale, relatedReference.slug)} hrefLang={locale}>{localized("Cheat sheet’i aç", "Open cheat sheet", "Cheat-Sheet öffnen", "打开速查表")} →</Link></section>}
      <ToolAlternatives choices={adjacent} locale={locale} count={tools.length}/>
      </div>
    </SiteShell>
  );
}

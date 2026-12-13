import { PackStory } from "./PackStory";
import { taskChoices, checkpoints } from "../lib/task-checks";
import { fileCheck } from "../lib/file-checks";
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
import { CONTENT_REVIEW_DATE } from "../lib/content-review";
import { ToolEditorialReview, taskAnswers } from "./ToolEditorialReview";
import { getToolGuidanceDetails } from "../lib/tool-guidance";
import { getToolDeepDive } from "../lib/tool-deep-dives";
import { rankToolGuides } from "../lib/guide-relevance";
import { readingNotes } from "../lib/reading-notes";

export function ToolPage({ tool, locale }: { tool: Tool; locale: Locale }) {
  const localized = (tr: string, en: string, de: string, zh: string) => ({ tr, en, de, zh })[locale];
  const currentLanguage = languageTag(locale);
  const guidance = getToolGuidanceDetails(tool);
  const deepDive = getToolDeepDive(tool.slug);
  const example = getEditorialExample(tool.slug);
  const pageUrl = absoluteUrl(toolPath(locale, tool.slug));
  const alternateHref = toolPath(locale === "tr" ? "en" : "tr", tool.slug);
  const { adjacent, reading } = taskChoices(tool, tools);
  const related = adjacent.length ? adjacent.slice(0,3) : getRelatedTools(tool);
  const compareOutput = (["text", "data", "converter", "security"] as const).includes(tool.category as "text" | "data" | "converter" | "security");
  const relatedReference = references.find((guide) => guide.toolSlug === tool.slug);
  const relatedReferenceCopy = relatedReference ? referenceCopy(relatedReference, locale) : null;
  const library = locale === "de" || locale === "zh"
    ? localizedGuides.map(g=>({slug:g.slug, relatedTools:g.relatedTools, ...g.copy[locale]}))
    : posts.map(p=>({slug:p.slug, relatedTools:p.relatedTools, title:p.title[locale], excerpt:p.excerpt[locale], sections:p.sections[locale]}));
  const focused = rankToolGuides(tool,library.filter(g=>g.relatedTools.includes(tool.slug)),getTool);
  const recommendations: Record<string,string[]> = {
    "kelime-sayaci":["unicode-text-percentage-time-productivity-workflow","inclusive-tone-headline-review"],
    "birim-fiyat-karsilastirici":["gunluk-hesaplamalari-e-tablo-olmadan"],
    "pdf-bolme":["pdf-birlestirme-bolme-gizlilik-guvenlik","gorsellerden-pdf-olusturma-tarayici-rehberi"],
    "gorselden-pdf":["gorsellerden-pdf-olusturma-tarayici-rehberi","pdf-birlestirme-bolme-gizlilik-guvenlik"],
    "gorsel-boyutlandirici":["webp-png-jpg-gorsel-format-optimizasyonu","gorsellerden-pdf-olusturma-tarayici-rehberi"],
    "gorsel-format-donusturucu":["webp-png-jpg-gorsel-format-optimizasyonu","gorsellerden-pdf-olusturma-tarayici-rehberi"],
  };
  const curated = recommendations[tool.slug]?.filter(slug=>library.some(g=>g.slug===slug));
  const guideLinks = Array.from(new Set(curated?.length ? curated : [...focused.map(g=>g.slug), ...reading]))
    .flatMap(slug=>library.filter(g=>g.slug===slug)).slice(0,2);
  const tip = fileCheck(tool.slug, locale);
  const answer = tool.description[locale].startsWith(tool.short[locale]) ? tool.description[locale] : tool.short[locale];
  const privacyAnswer = localized(
    "Araç girdisi etkin sekmede işlenir. İş İstasyonu’na kaydetme veya başka bir araca aktarma ayrı bir seçimdir. Tarayıcı eklentileri ve paylaşılan cihazlar ayrıca değerlendirilmelidir; gizlilik sayfası reklam ve ağ bağlantılarını açıklar.",
    "Tool input is processed in the active tab. Saving to the Workstation or transferring to another tool is a separate choice. Consider browser extensions and shared devices separately; the privacy page explains advertising and network connections.",
    "Werkzeugeingaben werden im aktiven Tab verarbeitet. Speichern in der Workstation oder Übergabe an ein anderes Werkzeug erfolgt nach eigener Auswahl. Browser-Erweiterungen und gemeinsam genutzte Geräte gesondert prüfen; die Datenschutzseite erklärt Werbung und Netzwerkverbindungen.",
    "工具输入在当前标签页处理。保存到工作站或传递到其他工具需另行选择。请另外考虑浏览器扩展和共享设备；隐私页面说明广告和网络连接。",
  );
  const answers = taskAnswers(tool,locale);
  const faq = [
    [localized(`${tool.title.tr} hangi girdiyi kabul eder?`, `What input does ${tool.title.en} accept?`, `Welche Eingabe akzeptiert ${tool.title.de}?`, `${tool.title.zh}接受什么输入？`), answers.input],
    [localized(`${tool.title.tr} çıktısında ne görürüm?`, `What does ${tool.title.en} return?`, `Was liefert ${tool.title.de}?`, `${tool.title.zh}会输出什么？`), answers.output],
    [localized(`${tool.title.tr} çıktısını nasıl doğrulamalıyım?`, `How should I validate ${tool.title.en} output?`, `Wie prüfe ich die Ausgabe von ${tool.title.de}?`, `如何核验${tool.title.zh}的输出？`), answers.verification],
    [localized("Nasıl çalışır?", "How does it work?", "Wie funktioniert es?", "如何运作？"), guidance.method[locale]],
    [localized(`${tool.title.tr} girdiyi bir sunucuya gönderir veya kaydeder mi?`, `Does ${tool.title.en} send or store input on a server?`, `Sendet oder speichert ${tool.title.de} Eingaben auf einem Server?`, `${tool.title.zh}会向服务器发送或保存输入吗？`), privacyAnswer],
  ].filter(([,answer])=>!tool.steps[locale].some(step=>step.includes(answer.replace(/[.!?。！？]+$/u,""))));
  const schema = [
    { "@context": "https://schema.org", "@type": "WebPage", "@id": `${pageUrl}#page`, name: tool.title[locale], description: tool.short[locale], url: pageUrl, inLanguage: currentLanguage, dateModified: schemaDate(toolPageDate(tool.slug)), isPartOf: { "@id": websiteId }, primaryImageOfPage: { "@type": "ImageObject", url: absoluteUrl("/og.png") }, mainEntity: { "@id": `${pageUrl}#application` }, breadcrumb: { "@id": `${pageUrl}#breadcrumb` } },
    { "@context": "https://schema.org", "@type": "WebApplication", "@id": `${pageUrl}#application`, name: tool.title[locale], description: tool.description[locale], url: pageUrl, mainEntityOfPage: { "@id": `${pageUrl}#page` }, applicationCategory: "UtilitiesApplication", operatingSystem: "Any current standards-based browser", browserRequirements: "JavaScript enabled; secure context required for Web Crypto and PWA installation", inLanguage: currentLanguage, isAccessibleForFree: true, dateModified: schemaDate(CONTENT_REVIEW_DATE), featureList: [tool.short[locale]], offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, creator: { "@id": organizationId }, isPartOf: { "@id": websiteId }, privacyPolicy: absoluteUrl(pathFor(locale, "privacy")) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", "@id": `${pageUrl}#breadcrumb`, itemListElement: [{ "@type": "ListItem", position: 1, name: localized("Ana sayfa", "Home", "Startseite", "首页"), item: absoluteUrl(pathFor(locale, "home")) }, { "@type": "ListItem", position: 2, name: localized("Araçlar", "Tools", "Werkzeuge", "工具"), item: absoluteUrl(pathFor(locale, "tools")) }, { "@type": "ListItem", position: 3, name: tool.title[locale], item: pageUrl }] },
    { "@context": "https://schema.org", "@type": "HowTo", "@id": `${pageUrl}#how-to`, name: localized(`${tool.title[locale]} nasıl kullanılır?`, `How to use ${tool.title[locale]}`, `${tool.title[locale]} verwenden`, `如何使用${tool.title[locale]}`), description: tool.short[locale], inLanguage: currentLanguage, isPartOf: { "@id": `${pageUrl}#application` }, tool: [{ "@type": "HowToTool", name: localized("Güncel bir web tarayıcısı", "A current web browser", "Ein aktueller Webbrowser", "现代网页浏览器") }], step: tool.steps[locale].map((text, index) => ({ "@type": "HowToStep", position: index + 1, name: localized(`${index + 1}. adım`, `Step ${index + 1}`, `Schritt ${index + 1}`, `第 ${index + 1} 步`), text, url: `${pageUrl}#how-to-step-${index + 1}` })) },
    { "@context": "https://schema.org", "@type": "FAQPage", "@id": `${pageUrl}#faq`, inLanguage: currentLanguage, mainEntity: faq.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) },
  ];
  return (
    <SiteShell locale={locale} alternateHref={alternateHref} languageHrefs={{ tr: toolPath("tr", tool.slug), en: toolPath("en", tool.slug), de: toolPath("de", tool.slug), zh: toolPath("zh", tool.slug) }}>
      <SchemaScript data={schema} />
      <ToolUsageTracker slug={tool.slug} />
      <div className="container page-top"><nav className="breadcrumbs" aria-label={localized("Sayfa yolu", "Breadcrumb", "Brotkrumen", "面包屑导航")}><Link href={pathFor(locale, "home")}>{localized("Ana sayfa", "Home", "Startseite", "首页")}</Link><span>/</span><Link href={pathFor(locale, "tools")}>{localized("Araçlar", "Tools", "Werkzeuge", "工具")}</Link><span>/</span><span>{tool.title[locale]}</span></nav></div>
      <section className="tool-hero"><div className="container"><div className="tool-title-row"><span className={`tool-mark tool-mark-xl category-${tool.category}`}>{tool.mark}</span><div><span className="kicker">{categories[tool.category].label[locale]}</span><h1>{tool.title[locale]}</h1></div></div><div className="tool-assurances"><span>✓ {localized("Ücretsiz", "Free", "Kostenlos", "免费")}</span><span>✓ {localized("Üyelik yok", "No account", "Kein Konto", "无需账户")}</span><span>✓ {localized("Tarayıcı içinde", "In-browser", "Im Browser", "浏览器内")}</span></div></div></section>
      <section className="container tool-answer-card" data-tool-intent="specific" aria-labelledby="tool-answer-title">
        <div className="tool-answer-copy"><span className="kicker">{localized("KISA CEVAP", "QUICK ANSWER", "KURZANTWORT", "简短回答")}</span><h2 id="tool-answer-title">{localized("Bu araç ne yapar?", "What does this tool do?", "Was macht dieses Werkzeug?", "这个工具能做什么？")}</h2><p>{answer}</p>{tip && <details><summary>{localized("Sık karşılaşılan bir sorun ve çözümü", "Common issue and fix", "Häufiges Problem und Lösung", "常见问题与解决办法")}</summary><p>{tip}</p></details>}</div>
        <nav aria-label={localized("Araç içi hızlı bağlantılar", "Tool quick links", "Werkzeug-Schnelllinks", "工具快捷链接")}><a className="primary-button" href="#tool-workbench">{localized("Aracı kullan", "Use the tool", "Werkzeug nutzen", "使用工具")} →</a>{(example || deepDive) ? <a href={example ? `#editorial-example-${tool.slug}` : "#worked-example"}>{localized("Çözümlü örnek", "Worked example", "Praxisbeispiel", "实践示例")}</a> : null}{(tool.slug === experiments.rate.tool || tool.slug === experiments.delay.tool) && <a href="#lab">{localized("Canlı deney", "Experiment", "Experiment", "互动实验")}</a>}<a href="#how-to">{localized("Kullanım adımları", "Usage steps", "Anleitung", "使用步骤")}</a><a href="#tool-faq">{localized("Sık sorulanlar", "FAQ", "Häufige Fragen", "常见问题")}</a></nav>
      </section>
      <div className="container tool-workbench-stack tool-runtime-first" id="tool-workbench" data-stage-three-ready="true" data-tool-quality-contract="catalog-v2" data-input-output-contract="guided-v4" data-tool-slug={tool.slug} data-input-profile={guidance.input[locale]}><WorkspaceToolBridge slug={tool.slug} locale={locale} /><AgentToolBridge slug={tool.slug} locale={locale} /><div id={`run-${tool.slug}`} className="tool-runtime-anchor"><ToolWorkbench slug={tool.slug} locale={locale} /></div><ToolExperience slug={tool.slug} title={tool.title[locale]} locale={locale} compare={compareOutput} related={related.map((item) => ({ slug: item.slug, title: item.title[locale] }))} /></div>
      {(tool.slug === experiments.rate.tool || tool.slug === experiments.delay.tool) && <div className="container"><ExperimentLab locale={locale} initial={tool.slug === experiments.rate.tool ? "rate" : "delay"} embedded="tool" /></div>}
      {tool.slug==="birim-fiyat-karsilastirici" && <PackStory locale={locale} embedded />}
      <div id="how-to"><ToolEditorialReview tool={tool} locale={locale} /></div>
      <div className="container task-feedback">
        <a href={"mailto:"+contactEmail+"?subject="+encodeURIComponent(tool.title[locale]+" ("+locale+")")}>{localized("Hatalı sonuç bildir","Report an incorrect result","Falsches Ergebnis melden","反馈结果错误")} ↗</a>
        <span>{localized("Beklediğin ve gördüğün sonucu uydurma bir örnekle anlat. Özel dosya gönderme.","Describe expected and actual results with made-up data. Keep private files out.","Soll und Ist mit erfundenen Daten erklären. Keine privaten Dateien senden.","请用虚构数据说明预期和实际结果，不要发送私人文件。")}</span>
      </div>
      {guideLinks.length > 0 && <section className="container task-reading" data-guide-links="editorial">
        <h2>{localized("Rehberlerden seçmeler", "From the guides", "Aus den Ratgebern", "指南选读")}</h2>
        {guideLinks.map(guide=><details key={guide.slug}>
          <summary><strong>{guide.title}</strong><span>{guide.excerpt}</span></summary>
          <div>{readingNotes(guide,tool,locale).map(note=><article key={note.heading}>
            <h3>{note.heading}</h3>
            {note.paragraphs.map(p=><p key={p}>{p}</p>)}
          </article>)}
          <Link className="text-link" href={postPath(locale, guide.slug)}>{localized("Rehberin tamamını oku","Read the full guide","Zum vollständigen Ratgeber","阅读全文")} →</Link></div>
        </details>)}
      </section>}
      {relatedReference && relatedReferenceCopy && <section className="container tool-reference-link"><div><span className="kicker">{localized("HIZLI BAŞVURU", "QUICK REFERENCE", "SCHNELLREFERENZ", "快速参考")}</span><h2>{relatedReferenceCopy.title}</h2><p>{relatedReferenceCopy.description}</p></div><Link className="secondary-button" href={referencePath(locale, relatedReference.slug)} hrefLang={locale}>{localized("Cheat sheet’i aç", "Open cheat sheet", "Cheat-Sheet öffnen", "打开速查表")} →</Link></section>}
      <section className="container task-compare" id="compare-tasks">
        <div className="section-heading split-heading">
          <h2>{localized("Hangi aracı seçmeliyim?", "Which tool fits my task?", "Welches Werkzeug passt?", "该选哪个工具？")}</h2>
          <Link className="text-link" href={pathFor(locale, "tools")}>{localized(`${tools.length} aracın tamamı`, `All ${tools.length} tools`, `Alle ${tools.length} Werkzeuge`, `全部 ${tools.length} 个工具`)} →</Link>
        </div>
        {adjacent.slice(0,4).map(item=><details key={item.slug}>
          <summary><strong>{item.title[locale]}</strong><span>{item.short[locale]}</span></summary>
          <div><code dir="ltr">{checkpoints[item.slug]}</code>
          {item.description[locale].startsWith(item.short[locale]) ? <span>{getToolGuidanceDetails(item).output[locale]}</span> : <p>{item.description[locale]}</p>}
          <Link className="text-link" href={toolPath(locale,item.slug)}>{item.title[locale]} →</Link></div>
        </details>)}
      </section>
      <section className="section compact-faq" id="tool-faq"><div className="container"><div className="section-heading centered"><span className="kicker">{localized("ARAÇ HAKKINDA", "ABOUT THIS TOOL", "ÜBER DIESES WERKZEUG", "关于此工具")}</span><h2>{localized("Sık sorulan sorular", "Frequently asked questions", "Häufig gestellte Fragen", "常见问题")}</h2></div><div className="faq-list narrow">{faq.map(([question, answer]) => <details key={question}><summary>{question}<span>+</span></summary><div className="task-answer">{answer}</div></details>)}</div></div></section>
    </SiteShell>
  );
}

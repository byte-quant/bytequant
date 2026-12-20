import { HubArt } from "./HubArt";
import "./ToolLibrarySurface.css";
import { ToolPicker } from "./ToolPicker";
import { checkpoints } from "../lib/task-checks";
import { posts } from "../lib/posts";
import { localizedGuides } from "../lib/localized-guides";
import Link from "next/link";
import { categories, publicTools, type ToolCategory } from "../lib/tools";
import { absoluteUrl, languageTag, organizationId, pageLanguageHrefs, pathFor, postPath, toolPath, websiteId, type Locale } from "../lib/site";
import { HeroToolSearch } from "./HeroToolSearch";
import { SchemaScript } from "./SchemaScript";
import { SiteShell } from "./SiteShell";
import { ToolCard } from "./ToolCard";

const text = {
  tr: {
    eyebrow: "ARAÇ KÜTÜPHANESİ",
    title: "Yapmak istediğiniz işi bulun, hemen başlayın",
    intro: "Metin, veri, dosya, hesaplama, kod ve gizlilik işleri için ücretsiz araçları tek yerde keşfedin. Arama yapabilir veya aşağıdaki kategorilerden birini seçebilirsiniz.",
    selection: "Her araç sayfası kabul ettiği girdi biçimini, uyguladığı yöntemi, ürettiği çıktıyı ve doğrulama sınırını açıklar. Önce örnek veriyle deneyin; sonucu gerçek işinize taşımadan önce sayfadaki kabul kontrolünü tamamlayın.",
    search: "PDF, CSV, fotoğraf…",
    categories: "İhtiyacınıza göre göz atın",
    count: "araç",
    back: "Kategorilere dön",
    privacy: "Temel işlemler tarayıcınızda çalışır; araç girdileri ByteQuant sunucusuna gönderilmez.",
    guide: "Nereden başlayacağınızdan emin değil misiniz? Yerel Ajan hedefinizi uygun araçlara dönüştürebilir.",
    agent: "Yerel Ajan ile başlayın",
  },
  en: {
    eyebrow: "TOOL LIBRARY",
    title: "Find the task you need and get started",
    intro: "Explore free tools for text, data, files, calculations, code, and privacy in one place. Search directly or choose a category below.",
    selection: "Every tool page states its accepted input, processing method, output, and verification boundary. Start with sample data, then complete the page-specific acceptance check before moving a result into live work.",
    search: "PDF, CSV, photos…",
    categories: "Browse by need",
    count: "tools",
    back: "Back to categories",
    privacy: "Core processing runs in your browser; tool inputs are not sent to ByteQuant servers.",
    guide: "Not sure where to begin? Local Agent can turn your goal into a practical tool plan.",
    agent: "Start with Local Agent",
  },
  de: {
    eyebrow: "WERKZEUGBIBLIOTHEK",
    title: "Finden Sie die passende Aufgabe und legen Sie los",
    intro: "Entdecken Sie kostenlose Werkzeuge für Text, Daten, Dateien, Berechnungen, Code und Datenschutz. Suchen Sie direkt oder wählen Sie eine Kategorie.",
    selection: "Jede Werkzeugseite nennt Eingabeformat, Verarbeitungsmethode, Ausgabe und Prüfgrenze. Beginnen Sie mit Beispieldaten und schließen Sie die werkzeugspezifische Abnahmekontrolle ab, bevor Sie ein Ergebnis im echten Ablauf verwenden.",
    search: "PDF, CSV, Bilder…",
    categories: "Nach Bedarf durchsuchen",
    count: "Werkzeuge",
    back: "Zurück zu den Kategorien",
    privacy: "Die Kernverarbeitung läuft im Browser; Werkzeugeingaben werden nicht an ByteQuant-Server gesendet.",
    guide: "Sie wissen nicht, wo Sie beginnen sollen? Der lokale Agent erstellt aus Ihrem Ziel einen passenden Werkzeugplan.",
    agent: "Mit dem lokalen Agenten starten",
  },
  zh: {
    eyebrow: "工具库",
    title: "找到所需任务，立即开始",
    intro: "在一个页面中查找文本、数据、文件、计算、代码和隐私工具。您可以直接搜索，也可以按类别浏览。",
    selection: "每个工具页面都会说明可接受的输入、处理方法、输出与核验边界。请先用示例数据试用，并在把结果用于真实工作前完成该页面的验收检查。",
    search: "PDF、CSV、照片…",
    categories: "按需求浏览",
    count: "个工具",
    back: "返回类别",
    privacy: "核心处理在浏览器中完成；工具输入不会发送到 ByteQuant 服务器。",
    guide: "不确定从哪里开始？本地助手可以把您的目标整理成实用的工具计划。",
    agent: "从本地助手开始",
  },
} as const;

export function ToolLibraryPage({ locale }: { locale: Locale }) {
  const t = text[locale];
  const language = languageTag(locale);
  const categoryKeys = Object.keys(categories) as ToolCategory[];
  const guides=locale==="de" || locale==="zh"
    ? localizedGuides.map(g=>({title:g.copy[locale].title,topic:g.copy[locale].category,href:postPath(locale,g.slug)}))
    : posts.map(g=>({title:g.title[locale],topic:g.category[locale],href:postPath(locale,g.slug)}));
  const searchTools = publicTools.map((tool) => ({ slug: tool.slug, category: tool.category, mark: tool.mark, title: tool.title[locale], short: tool.short[locale], categoryLabel: categories[tool.category].label[locale] }));
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${absoluteUrl(pathFor(locale, "tools"))}#collection`,
    name: t.title,
    breadcrumb: { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: {tr:"Ana sayfa",en:"Home",de:"Startseite",zh:"首页"}[locale], item: absoluteUrl(pathFor(locale, "home")) },
      { "@type": "ListItem", position: 2, name: t.title, item: absoluteUrl(pathFor(locale, "tools")) },
    ] },
    description: t.intro,
    url: absoluteUrl(pathFor(locale, "tools")),
    inLanguage: language,
    isPartOf: { "@id": websiteId },
    publisher: { "@id": organizationId },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: publicTools.length,
      itemListElement: publicTools.map((tool, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: tool.title[locale],
        url: absoluteUrl(toolPath(locale, tool.slug)),
      })),
    },
  };

  return (
    <SiteShell locale={locale} alternateHref={pathFor(locale === "tr" ? "en" : "tr", "tools")} languageHrefs={pageLanguageHrefs("tools")}>
      <SchemaScript data={schema} />
      <div className="tool-library-surface">
      <section className="desk-head"><div className="container"><HubArt kind="tools" /><div><h1>{({tr:"Araç kütüphanesi",en:"Tool library",de:"Werkzeugbibliothek",zh:"工具库"})[locale]}</h1><p>{publicTools.length} {t.count} · {t.privacy}</p></div>
        <Link className="secondary-button" href={pathFor(locale,"agent")}>{t.agent} →</Link>
      </div></section>
      <div className="container desk-catalog">
        <HeroToolSearch locale={locale} tools={searchTools} guides={guides} placeholder={t.search} />
        <div className="desk-links">
          <a href={toolPath(locale, "birim-fiyat-karsilastirici") + "/#tool-workbench"}>
            {({tr:"Hangi paket daha ucuz?", en:"Which pack costs less per unit?", de:"Welche Packung ist günstiger?", zh:"哪种包装单价更低？"})[locale]} <span className="link-arrow" aria-hidden="true" />
          </a>
          <a href={toolPath(locale, "url-kodlayici") + "/#tool-workbench"}>
            {({tr:"URL kodla veya çöz", en:"Encode or decode URL text", de:"URL-Text kodieren oder dekodieren", zh:"URL 编码或解码"})[locale]} <span className="link-arrow" aria-hidden="true" />
          </a>
          {["pdf-birlestirme","gorsel-sikistirici","gorselden-pdf","metin-temizleyici","json-bicimlendirici","csv-inceleyici"].map(slug =>
            <Link key={slug} href={toolPath(locale,slug)}>{searchTools.find(t => t.slug === slug)?.title}<span className="link-arrow" aria-hidden="true" /></Link>
          )}
        </div>
        <ToolPicker locale={locale} items={searchTools.map(({slug,title,short})=>({slug,title,short,check:checkpoints[slug],href:toolPath(locale,slug) + "/"}))} />
      </div>
      <section className="section tool-library-content" id="categories">
        <div className="container">
          <h2>{t.categories}</h2>
          <details className="library-advice">
            <summary>{{tr:"Metin ve tablo araçları arasında nasıl seçim yaparım?",en:"Which text or table tool should I choose?",de:"Welches Text- oder Tabellenwerkzeug passt?",zh:"如何选择文本或表格工具？"}[locale]}</summary>
          <p>{({tr:"İki belgeyi yan yana okumak için metin farkını, sözcüklerin ne kadar örtüştüğünü ölçmek için metin benzerliğini seç. Aynı sözcüklerden oluşan iki cümle farklı kişilere sorumluluk yükleyebilir.",en:"Choose a text diff to read edits side by side. Choose text similarity to measure word overlap. Two sentences with the same words can still assign a task to different people.",de:"Ein Textvergleich zeigt Änderungen nebeneinander. Textähnlichkeit misst die Wortüberschneidung. Dieselben Wörter können die Verantwortung trotzdem unterschiedlichen Personen zuweisen.",zh:"逐项查看改动时选择文本差异，衡量词语重合时使用文本相似度。两个句子即使词汇完全相同，也可能把责任交给不同的人。"})[locale]}</p>
          <p>{({tr:"Tabloyla çalışıyorsan önce CSV inceleyicide sütunları kontrol et. Yalnızca seçili alanları paylaşacaksan sütun seçiciyle yeni bir dosya hazırla. Dönüştürmeden önce başlıkları ve satır sayısını aslıyla karşılaştır.",en:"For a spreadsheet, inspect the columns in the CSV viewer first. To share selected fields, create a separate file with the column selector. Check headers and row counts against the original before conversion.",de:"Bei Tabellen zuerst die Spalten im CSV-Prüfer ansehen. Mit der Spaltenauswahl eine eigene Datei für die Weitergabe anlegen. Vor der Umwandlung Überschriften und Zeilenzahl mit dem Original vergleichen.",zh:"处理表格时先在 CSV 检查器查看列。若只分享部分字段，用列选择器另存一份。转换前与原文件核对标题和行数。"})[locale]}</p>
          </details>
          <div className="category-shelves">
          {categoryKeys.map((key) => <details className="desk-category" id={`category-${key}`} key={key}>
            <summary><span className={`category-dot category-${key}`}>{categories[key].mark}</span>
              <span><strong>{categories[key].label[locale]}</strong><small>{categories[key].description[locale]}</small></span>
              <b>{searchTools.filter(t => t.category === key).length}</b>
            </summary>
            <div className="tool-grid">{publicTools.filter((tool) => tool.category === key).map((tool) => <ToolCard key={tool.slug} tool={tool} locale={locale} />)}</div>
          </details>)}
          </div>
        </div>
      </section>
      </div>
    </SiteShell>
  );
}

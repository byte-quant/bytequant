import { AGENT_VERSION } from "../lib/agent-session";
import { exampleGuideTools } from "../lib/editorial-examples";
import Link from "next/link";
import { posts } from "../lib/posts";
import { categories, publicTools as tools, type ToolCategory } from "../lib/tools";
import { absoluteUrl, languageTag, organizationId, pathFor, postPath, toolPath, websiteId, type Locale } from "../lib/site";
import { SchemaScript } from "./SchemaScript";
import { SiteShell } from "./SiteShell";
import { ToolCard } from "./ToolCard";
import { PersonalToolsHub } from "./ToolUsage";
import { PwaInstall } from "./PwaInstall";
import { GitHubActivity } from "./GitHubActivity";
import { localizedGuides } from "../lib/localized-guides";
import { HeroToolSearch } from "./HeroToolSearch";
import { InteractiveDemo } from "./InteractiveDemo";
import { KnowledgeStart } from "./KnowledgeStart";
import { learningGuides } from "../lib/learning-guides";

const faqs = {
  tr: [
    ["ByteQuant'a yazdığım metinler sunucuya gönderiliyor mu?", "Hayır. Araçların temel analiz ve dönüşüm işlemleri tarayıcınızda JavaScript ve Web API'leriyle çalışır. Girdi alanlarındaki içerik ByteQuant sunucularına gönderilmez."],
    ["Araçları kullanmak için üyelik gerekiyor mu?", "Hayır. Araçlar ücretsizdir ve hesap açmadan kullanılabilir. Araç girdileri tarayıcı depolamasına kaydedilmez; tema ve kişisel popüler araç sayacı yalnızca bu cihazda, hassas içerik olmadan tutulabilir."],
    ["Sonuçlar hukuki veya güvenlik garantisi verir mi?", "Hayır. Maskeleme ve analiz araçları ön kontrol sağlar. KVKK, GDPR, güvenlik veya hukuki kararlar için yetkin uzman incelemesi gerekir."],
    ["Token sayacı neden yaklaşık sonuç verir?", "Her model farklı bir tokenizer kullanır. ByteQuant, veriyi dışarı göndermeden hızlı planlama yapabilmeniz için karakter ve dil yapısına dayalı yaklaşık değer üretir."],
    ["Araçlar mobil cihazlarda çalışır mı?", "Evet. Güncel mobil tarayıcılarda temel araçlar çalışır. Web Crypto gibi bazı özellikler tarayıcı desteğine bağlıdır."],
    ["Site reklam içeriyor mu?", "Evet. ByteQuant, içerikten ve araç düğmelerinden ayrılan, açıkça etiketlenmiş Google AdSense reklamlarıyla desteklenebilir. Araç girdileri reklamlara gönderilmez; desteklenen bölgelerde reklam gizlilik seçimi Google sertifikalı CMP ile sunulur."],
    ["Yeni araçların sonuçları nasıl doğrulanmalı?", "JSON Schema yalnızca örneği yansıtır, özetleyici kaynak cümleleri seçer, kredi hesabı matematiksel senaryodur ve güvenlik denetimleri ön kontroldür. Her araç yöntem sınırını gösterir; yüksek etkili sonuçları bağımsız kaynakla doğrulayın."],
    ["Görsel ve dosya araçları verimi saklıyor mu?", "Hayır. Görsel yeniden boyutlandırma ve SHA-256 hesaplama bu sekmede çalışır. Seçtiğiniz dosya sunucuya gönderilmez veya localStorage'a yazılmaz; yalnızca sizin indirdiğiniz çıktı cihazda kalır."],
  ],
  en: [
    ["Is text entered into ByteQuant sent to a server?", "No. Core analysis and transformation run in your browser using JavaScript and Web APIs. Tool input is not sent to ByteQuant servers."],
    ["Do I need an account?", "No. The tools are free and require no account. Tool input is not saved to browser storage; theme and personal popular-tool counts may stay on this device without sensitive content."],
    ["Do results provide legal or security assurance?", "No. Masking and analysis are pre-checks. KVKK, GDPR, security, and legal decisions require qualified human review."],
    ["Why is the token count approximate?", "Each model uses a different tokenizer. ByteQuant estimates from characters and language so you can plan without transmitting the text."],
    ["Do the tools work on mobile?", "Yes. Core tools work in current mobile browsers. Some features, including Web Crypto operations, depend on browser support."],
    ["Does the site contain advertising?", "Yes. ByteQuant may be supported by clearly labelled Google AdSense advertising separated from content and tool controls. Tool input is never sent to ads; where required, ad privacy choices are provided through a Google-certified CMP."],
    ["How should I verify output from the new tools?", "JSON Schema reflects only its sample, summaries select source sentences, loan figures are mathematical scenarios, and security audits are pre-checks. Review each disclosed limitation and independently verify high-impact output."],
    ["Do image and file tools retain my data?", "No. Image resizing and SHA-256 run in this tab. Selected files are neither uploaded nor written to localStorage; only output you explicitly download remains on your device."],
  ],
  de: [
    ["Werden Texte, die ich in ByteQuant eingebe, an einen Server gesendet?", "Nein. Die Kernanalyse und -konvertierung läuft mit JavaScript und Web APIs in Ihrem Browser. Werkzeugeingaben werden nicht an ByteQuant-Server gesendet."],
    ["Brauche ich ein Konto?", "Nein. Die Werkzeuge sind kostenlos und ohne Konto nutzbar. Eingaben werden nicht im Browserspeicher gespeichert; nur Thema und ein optionaler lokaler Werkzeugzähler können auf diesem Gerät bleiben."],
    ["Sind Ergebnisse eine Rechts- oder Sicherheitsgarantie?", "Nein. Maskierung, Berechnung und Scans sind Vorprüfungen. Rechtliche, finanzielle und sicherheitskritische Entscheidungen erfordern qualifizierte menschliche Prüfung."],
    ["Warum sind Tokenwerte nur Schätzungen?", "Modelle verwenden unterschiedliche Tokenizer. ByteQuant schätzt lokal aus Zeichen- und Sprachstruktur, ohne Text zu übertragen."],
    ["Funktionieren die Werkzeuge mobil?", "Ja. Die Kernfunktionen laufen in aktuellen mobilen Browsern. Einige Datei- und Web-Crypto-Funktionen hängen von Browser und Gerätespeicher ab."],
    ["Enthält die Website Werbung?", "Ja. ByteQuant kann durch klar gekennzeichnete Google-AdSense-Werbung unterstützt werden, die von Inhalt und Werkzeugsteuerung getrennt ist. Werkzeugeingaben werden nie an Werbung gesendet; erforderliche Datenschutzoptionen laufen über eine Google-zertifizierte CMP."],
    ["Wie müssen Ergebnisse der neuen Werkzeuge geprüft werden?", "JSON Schema beschreibt nur das Beispiel, Zusammenfassungen wählen Quellsätze, Kreditwerte sind Rechenszenarien und Sicherheitsprüfungen sind Vorchecks. Prüfen Sie wichtige Ausgaben unabhängig."],
    ["Werden Bild- oder Dateidaten gespeichert?", "Nein. Bildskalierung und SHA-256 laufen in diesem Tab. Dateien werden weder hochgeladen noch in localStorage geschrieben; nur ausdrücklich heruntergeladene Ergebnisse bleiben auf Ihrem Gerät."],
  ],
  zh: [
    ["我输入 ByteQuant 的文本会发送到服务器吗？", "不会。核心分析与转换通过 JavaScript 和 Web API 在浏览器中运行，工具输入不会发送到 ByteQuant 服务器。"],
    ["使用工具需要账户吗？", "不需要。工具免费且无需注册。输入不会保存到浏览器存储；仅主题和可选的本地工具计数可能保留在本设备。"],
    ["结果是否构成法律或安全保证？", "不构成。遮蔽、计算和扫描只是预检查。法律、财务和安全关键决策仍需合格专业人员审查。"],
    ["为什么 Token 数只是估算？", "不同模型使用不同分词器。ByteQuant 根据字符与语言结构在本地估算，无需传输文本。"],
    ["工具能在手机上运行吗？", "可以。核心工具支持现代移动浏览器；部分文件与 Web Crypto 功能取决于浏览器能力和设备内存。"],
    ["网站是否包含广告？", "是。ByteQuant 可通过与内容和工具控件分隔、明确标注的 Google AdSense 广告获得支持。工具输入绝不会发送给广告系统；适用地区的广告隐私选择通过 Google 认证的 CMP 提供。"],
    ["如何核验新工具的结果？", "JSON Schema 只反映示例，摘要器选择原句，贷款结果是数学情景，安全审计只是预检查。请阅读每项方法限制，并独立核验高影响输出。"],
    ["图片和文件工具会保存数据吗？", "不会。图片调整和 SHA-256 在当前标签页运行，文件不会上传或写入 localStorage；只有您主动下载的输出会留在设备上。"],
  ],
} as const;

export function HomePage({ locale }: { locale: Locale }) {
  const editorialLocale = locale === "tr" ? "tr" : "en";
  const localized = (tr: string, en: string, de: string, zh: string) => ({ tr, en, de, zh })[locale];
  const readingFaqs = [
    [localized("ByteQuant'ta nereden başlamalıyım?", "Where should I start on ByteQuant?", "Wo beginne ich bei ByteQuant?", "应该从哪里开始？"), localized("Bir kavramı öğrenmek için rehberleri, güncel bir duyurunun asıl kaynağı için gündemi, bir yöntemi tartışmak için topluluğu kullanın. Araçlar, okuduğunuz örnekleri denemek için yardımcıdır.", "Use guides to learn a concept, updates to find an announcement's original source, and the community to discuss a method. Tools help you try the examples you read.", "Ratgeber erklären Begriffe, Meldungen führen zur Originalquelle und die Community bietet Raum für Methodenfragen. Werkzeuge helfen beim Ausprobieren der Beispiele.", "通过指南学习概念，通过动态查找公告原始来源，通过社区讨论方法。工具用于辅助实践读到的示例。")],
    [localized("Gündemdeki kısa açıklama doğrulanmış haber midir?", "Is a short update description verified reporting?", "Ist ein kurzer Feed-Text geprüfte Berichterstattung?", "动态中的短说明等于已核实报道吗？"), localized("Gündem, resmî kaynakların başlıklarını ve kısa feed açıklamalarını gösteren bir keşif dizinidir. Bağımsız haber doğrulamasının yerini tutmaz. Tarih, kapsam ve kanıtı bağlantıdaki özgün belgede inceleyin.", "Updates is a discovery index of official-source headlines and brief feed descriptions. It does not replace independent reporting. Check the date, scope, and evidence in the linked original document.", "Der Überblick erschließt offizielle Überschriften und kurze Feed-Texte. Er ersetzt keine unabhängige Recherche. Datum, Umfang und Belege im verlinkten Original prüfen.", "动态是官方标题与简短 Feed 说明的发现索引，不能代替独立新闻核验。请在链接的原始文档中检查日期、范围与证据。")],
    ...faqs[locale],
  ];
  const currentLanguage = languageTag(locale);
  const guideCards = locale === "de" || locale === "zh"
    ? localizedGuides.filter((guide) => guide.slug in exampleGuideTools).map((guide) => ({ slug: guide.slug, category: guide.copy[locale].category, readTime: guide.copy[locale].readTime, title: guide.copy[locale].title, excerpt: guide.copy[locale].excerpt, href: postPath(locale, guide.slug), hrefLang: locale }))
    : posts.filter((post) => post.slug in exampleGuideTools).map((post) => ({ slug: post.slug, category: post.category[editorialLocale], readTime: post.readTime[editorialLocale], title: post.title[editorialLocale], excerpt: post.excerpt[editorialLocale], href: postPath(editorialLocale, post.slug), hrefLang: editorialLocale }));
  const alternateHref = locale === "tr" ? "/en" : "/";
  const homeUrl = absoluteUrl(pathFor(locale, "home"));
  const featuredTools = ["json-bicimlendirici", "pdf-birlestirme", "kvkk-veri-maskeleyici", "gorsel-sikistirici", "jwt-decoder", "markdown-onizleyici", "cron-ifadesi-aciklayici", "guclu-parola-uretici", "metin-farki-diff", "qr-kod-olusturucu", "csv-inceleyici", "prompt-kalite-denetimi"]
    .map((slug) => tools.find((tool) => tool.slug === slug))
    .filter((tool): tool is (typeof tools)[number] => Boolean(tool));
  const homeToolIndex = tools.map((tool) => ({ slug: tool.slug, category: tool.category, mark: tool.mark, title: tool.title[locale], short: tool.short[locale], categoryLabel: categories[tool.category].label[locale] }));
  const schema = [
    { "@context": "https://schema.org", "@type": "CollectionPage", "@id": `${homeUrl}#reading`, name: localized("ByteQuant: teknoloji, veri ve öğrenme", "ByteQuant: technology, data, and learning", "ByteQuant: Technik, Daten und Lernen", "ByteQuant：技术、数据与学习"), url: homeUrl, inLanguage: currentLanguage, isPartOf: { "@id": websiteId }, publisher: { "@id": organizationId }, mainEntity: { "@type": "ItemList", numberOfItems: learningGuides.length, itemListElement: learningGuides.map((guide, index) => ({ "@type": "ListItem", position: index + 1, name: guide.copy[locale].title, url: absoluteUrl(postPath(locale, guide.slug)) })) } },
    { "@context": "https://schema.org", "@type": "CollectionPage", "@id": `${homeUrl}#tool-collection`, name: localized("Öne çıkan ByteQuant tarayıcı araçları", "Featured ByteQuant browser tools", "Ausgewählte ByteQuant Browser-Werkzeuge", "ByteQuant 精选浏览器工具"), url: homeUrl, inLanguage: currentLanguage, isPartOf: { "@id": websiteId }, mainEntity: { "@type": "ItemList", numberOfItems: featuredTools.length, itemListElement: featuredTools.map((tool, index) => ({ "@type": "ListItem", position: index + 1, name: tool.title[locale], url: absoluteUrl(toolPath(locale, tool.slug)) })) }, hasPart: featuredTools.map((tool) => ({ "@type": "WebApplication", name: tool.title[locale], url: absoluteUrl(toolPath(locale, tool.slug)) })) },
    { "@context": "https://schema.org", "@type": "FAQPage", "@id": `${homeUrl}#faq`, url: homeUrl, inLanguage: currentLanguage, isPartOf: { "@id": websiteId }, mainEntity: readingFaqs.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) },
  ];

  return (
    <SiteShell locale={locale} alternateHref={alternateHref} languageHrefs={{ tr: "/", en: "/en", de: "/de", zh: "/zh" }} includeGlobalSchema>
      <SchemaScript data={schema} />
      <KnowledgeStart locale={locale} />
      <section className="section editorial-section">
        <div className="container"><div className="section-heading split-heading"><div><span className="kicker">{localized("REHBERLER", "GUIDES", "RATGEBER", "指南")}</span><h2>{localized("Aracı değil, doğru yöntemi öğrenin", "Learn the method, not only the tool", "Lernen Sie die Methode, nicht nur das Werkzeug", "学习方法，而不只是工具")}</h2></div><p>{localized("CSV içindeki virgülleri, JSON veri türlerini ve metin kodlamalarını örnek üzerinden inceleyin. Girdi ile beklenen çıktıyı karşılaştırın; hangi durumda işlemi durdurmanız gerektiğini görün.", "Explore quoted CSV fields, JSON data types, and text encodings through examples. Compare the input with the expected output and learn which conditions should stop the operation.", "Untersuchen Sie CSV-Felder, JSON-Datentypen und Textkodierung anhand von Beispielen. Vergleichen Sie Eingabe und erwartete Ausgabe und erkennen Sie, wann der Vorgang stoppen sollte.", "通过示例理解带引号的 CSV 字段、JSON 数据类型与文本编码。对照输入和预期输出，了解什么情况下应停止处理。")}</p></div><div className="post-grid">{guideCards.map((guide, index) => <article className={`post-card post-card-${index + 1}`} key={guide.slug}><span>{guide.category} · {guide.readTime}</span><h3><Link href={guide.href} hrefLang={guide.hrefLang}>{guide.title}</Link></h3><p>{guide.excerpt}</p><Link className="text-link" href={guide.href} hrefLang={guide.hrefLang}>{localized("Rehberi oku", "Read guide", "Ratgeber lesen", "阅读指南")} →</Link></article>)}</div><div className="center-action"><Link className="secondary-button" href={pathFor(locale, "blog")}>{localized("Tüm rehberleri görüntüle", "View all guides", "Alle Ratgeber", "查看全部指南")}</Link></div></div>
      </section>
      <section className="section knowledge-tool-support" aria-labelledby="support-title"><div className="container">
        <div className="section-heading"><span className="kicker">{localized("ÖĞRENDİĞİNİZİ DENEYİN", "PUT LEARNING INTO PRACTICE", "GELERNTES AUSPROBIEREN", "把所学付诸实践")}</span><h2 id="support-title">{localized("İhtiyaç duyduğunuzda yardımcı araçlar", "Supporting tools when you need them", "Hilfreiche Werkzeuge bei Bedarf", "按需使用辅助工具")}</h2><p>{localized("Rehberdeki küçük örneği çalıştırın, çıktıyı karşılaştırın ve yöntemin sınırlarını görün. Temel araç işlemleri tarayıcınızda çalışır.", "Run a guide's small example, compare the output, and examine the method's limits. Core tool operations run in your browser.", "Das kleine Beispiel ausprobieren, Ausgaben vergleichen und Grenzen prüfen. Kernfunktionen laufen im Browser.", "运行指南中的小型示例，对照输出并了解方法的边界。核心工具操作在浏览器中完成。")}</p></div>
        <HeroToolSearch locale={locale} tools={homeToolIndex} />
        <div className="knowledge-actions"><Link className="secondary-button" href={pathFor(locale, "tools")}>{localized("Araç kütüphanesi", "Tool library", "Werkzeugbibliothek", "工具库")}</Link><Link className="text-link" href={pathFor(locale, "agent")}>{AGENT_VERSION} →</Link><Link className="text-link" href={pathFor(locale, "workstation")}>{localized("Görsel akışlar", "Visual flows", "Visuelle Abläufe", "可视化工作流")} →</Link></div>
        <p className="knowledge-policy">{localized("Uzak AI servisi yok: AI sohbeti cihazda çalışır; isteğe bağlı model indirmesi ayrıca onay ister.", "No remote AI service: AI chat runs on-device; optional model downloads require a separate choice.", "Kein entfernter KI-Dienst: Gespräche bleiben lokal; optionale Modelldownloads erfordern eine eigene Auswahl.", "无需远程 AI 服务：对话在设备端处理；可选模型下载需要单独选择。")} <Link href={`${pathFor(locale, "agent")}#agent-visual`}>{localized("Görsel stüdyo", "Visual studio", "Bildstudio", "视觉工作室")} →</Link></p>
      </div></section>
      <InteractiveDemo locale={locale} />
      <PersonalToolsHub locale={locale} tools={homeToolIndex} />
      <PwaInstall locale={locale} />

      <section className="section open-source-section" aria-labelledby="open-source-title">
        <div className="container open-source-grid">
          <div className="open-source-copy">
            <span className="open-source-badge">MIT · OPEN SOURCE · AUDITABLE</span>
            <h2 id="open-source-title">{localized("Kaynak kodunu görün, güvenlik iddialarını kendiniz doğrulayın", "See the source and verify the privacy claims yourself", "Quellcode einsehen und Datenschutzangaben selbst prüfen", "查看源代码，亲自核验隐私声明")}</h2>
            <p>{localized("ByteQuant'ın araç mantığı, üretim bağımlılıkları, testleri ve yayın geçmişi GitHub'da herkese açıktır. Böylece yalnızca bir güven sözü okumaz; hangi kodun tarayıcınızda çalıştığını ve her değişikliğin hangi kontrollerden geçtiğini inceleyebilirsiniz.", "ByteQuant's tool logic, production dependencies, tests, and release history are public on GitHub. You can inspect what runs in your browser and which checks guard every change instead of relying on a privacy promise alone.", "Werkzeuglogik, Produktionsabhängigkeiten, Tests und Veröffentlichungsverlauf sind auf GitHub öffentlich. So können Sie prüfen, welcher Code im Browser läuft und welche Kontrollen jede Änderung absichern.", "ByteQuant 的工具逻辑、生产依赖、测试与发布记录均在 GitHub 公开。您可以检查浏览器实际运行的代码，以及每项变更经过的质量检查，而不必只依赖隐私承诺。")}</p>
            <ul className="open-source-proof-list"><li>{localized("MIT lisansı ve sürüm sabitlemeli bağımlılıklar", "MIT licence and version-locked dependencies", "MIT-Lizenz und festgeschriebene Abhängigkeiten", "MIT 许可证与锁定版本的依赖")}</li><li>{localized("Her ana dal güncellemesinde test ve üretim derlemesi", "Tests and a production build on every main-branch update", "Tests und Produktions-Build bei jeder Hauptzweig-Aktualisierung", "主分支每次更新均执行测试与生产构建")}</li><li>{localized("Hata bildirimi ve katkı için açık proje geçmişi", "Open project history for issue review and contributions", "Offener Projektverlauf für Fehlerprüfung und Beiträge", "开放的项目历史，便于问题审查与贡献")}</li></ul>
            <div className="open-source-actions"><Link className="primary-button" href="https://github.com/byte-quant/bytequant" target="_blank" rel="noreferrer noopener" aria-label={localized("ByteQuant kaynak kodunu GitHub'da incele; yeni sekmede açılır", "Inspect ByteQuant source on GitHub; opens in a new tab", "ByteQuant-Quellcode auf GitHub prüfen; öffnet in neuem Tab", "在 GitHub 查看 ByteQuant 源代码；将在新标签页打开")}>{localized("Kaynak kodunu GitHub'da incele", "Inspect the source on GitHub", "Quellcode auf GitHub prüfen", "在 GitHub 查看源代码")} ↗</Link><Link className="secondary-button" href={pathFor(locale, "community")}>{localized("Topluluğa katıl", "Join the community", "Community öffnen", "加入社区")} →</Link></div>
          </div>
          <GitHubActivity locale={locale} />
        </div>
      </section>

      <section className="section category-section home-tool-discovery" id={locale === "tr" ? "araclar" : "tools"}>
        <div className="container">
          <div className="section-heading split-heading"><div><span className="kicker">{localized("ARAÇLARI KEŞFEDİN", "DISCOVER TOOLS", "WERKZEUGE ENTDECKEN", "发现工具")}</span><h2>{localized("Önce ihtiyacınızı seçin", "Start with what you need", "Beginnen Sie mit Ihrem Bedarf", "先选择您的需求")}</h2></div><p>{localized("Başlangıç için farklı işlerden araçlar seçtik. Kütüphanede arama yapabilir veya on kategoriden birini seçerek tüm araçlara ulaşabilirsiniz.", "We selected starting points for different everyday tasks. Search the full library or choose one of ten categories to reach every tool.", "Hier finden Sie ausgewählte Einstiege für unterschiedliche Aufgaben. Durchsuchen Sie die vollständige Bibliothek oder wählen Sie eine von zehn Kategorien.", "这里精选了不同日常任务的入口。您可以搜索完整工具库，也可以从十个类别中进行选择。")}</p></div>
          <div className="home-featured-tools tool-grid">{featuredTools.map((tool) => <ToolCard key={tool.slug} tool={tool} locale={locale} />)}</div>
          <div className="home-category-summary" aria-label={localized("Araç kategorileri", "Tool categories", "Werkzeugkategorien", "工具类别")}>{(Object.keys(categories) as ToolCategory[]).map((key) => <Link key={key} href={`${pathFor(locale, "tools")}#category-${key}`}><span className={`category-dot category-${key}`}>{categories[key].mark}</span><span><strong>{categories[key].label[locale]}</strong><small>{tools.filter((tool) => tool.category === key).length} {localized("araç", "tools", "Werkzeuge", "个工具")}</small></span><b aria-hidden="true">→</b></Link>)}</div>
          <div className="center-action"><Link className="primary-button" href={pathFor(locale, "tools")}>{localized(`Tüm ${tools.length} aracı görüntüle`, `View all ${tools.length} tools`, `Alle ${tools.length} Werkzeuge anzeigen`, `查看全部 ${tools.length} 个工具`)} →</Link></div>
        </div>
      </section>


      <section className="section workflow-section">
        <div className="container workflow-grid"><div className="workflow-copy"><span className="kicker">{localized("NASIL ÇALIŞIR?", "HOW IT WORKS", "SO FUNKTIONIERT ES", "工作原理")}</span><h2>{localized("Üç adımda güvenli bir sonuç", "A safer result in three steps", "In drei Schritten zum sicheren Ergebnis", "三步获得更安全的结果")}</h2><p>{localized("Girdiniz işlenmek için ByteQuant sunucusuna gönderilmez. Böylece günlük işlerinizi gereksiz veri kopyası oluşturmadan tamamlayabilirsiniz.", "Your input is not sent to ByteQuant servers for processing, so you can complete everyday tasks without creating unnecessary data copies.", "Ihre Eingabe wird nicht zur Verarbeitung an ByteQuant-Server gesendet. So erledigen Sie Alltagsaufgaben ohne unnötige Datenkopien.", "您的输入不会发送到 ByteQuant 服务器处理，因此可以在不产生多余数据副本的情况下完成日常任务。")}</p><Link className="text-link" href={postPath(editorialLocale, "client-side-ai-araclari-nedir")} hrefLang={editorialLocale}>{localized("Tarayıcıda çalışma rehberini okuyun", "Read how in-browser tools work", "Mehr über Browser-Werkzeuge erfahren", "了解浏览器内工具如何工作")} →</Link></div><ol className="workflow-steps"><li><span>01</span><div><strong>{localized("Girdinizi ekleyin", "Add your input", "Eingabe hinzufügen", "添加输入")}</strong><p>{localized("Metni yazın veya desteklenen dosyayı seçin.", "Type the text or choose a supported file.", "Text eingeben oder eine unterstützte Datei wählen.", "输入文本或选择受支持的文件。")}</p></div></li><li><span>02</span><div><strong>{localized("İşlemi çalıştırın", "Run the task", "Aufgabe ausführen", "运行任务")}</strong><p>{localized("Tarayıcınız sonucu doğrudan bu sekmede hazırlar.", "Your browser prepares the result directly in this tab.", "Ihr Browser erstellt das Ergebnis direkt in diesem Tab.", "浏览器会直接在当前标签页生成结果。")}</p></div></li><li><span>03</span><div><strong>{localized("Sonucu siz yönetin", "You control the result", "Sie kontrollieren das Ergebnis", "由您控制结果")}</strong><p>{localized("Kontrol edin, kopyalayın, indirin veya sekmeyle birlikte kapatın.", "Review, copy, download, or close it with the tab.", "Prüfen, kopieren, herunterladen oder mit dem Tab schließen.", "检查、复制、下载，或随标签页一起关闭。")}</p></div></li></ol></div>
      </section>




      <section className="section principles-section"><div className="container"><div className="section-heading centered"><span className="kicker">{localized("NEDEN BYTEQUANT?", "WHY BYTEQUANT?", "WARUM BYTEQUANT?", "为什么选择 BYTEQUANT？")}</span><h2>{localized("Gösterişli iddialar yerine denetlenebilir ilkeler", "Auditable principles instead of flashy claims", "Prüfbare Prinzipien statt großer Versprechen", "用可核验原则取代夸张承诺")}</h2></div><div className="principle-grid"><article><span>↘</span><h3>{localized("Yerel varsayılan", "Local by default", "Standardmäßig lokal", "默认本地处理")}</h3><p>{localized("Sunucu gerektirmeyen görevler cihazınızda kalır. Yeni dış hizmet eklenirse açıkça belirtilir.", "Tasks that do not need a server stay on-device. Any future external service will be disclosed.", "Aufgaben ohne Serverbedarf bleiben auf dem Gerät. Neue externe Dienste werden offengelegt.", "无需服务器的任务保留在设备上。未来新增外部服务会明确说明。")}</p></article><article><span>≋</span><h3>{localized("Açıklanabilir yöntem", "Explainable methods", "Nachvollziehbare Methoden", "可解释方法")}</h3><p>{localized("Skorların ve dönüşümlerin neye dayandığını, yaklaşık sonuçları ve sınırları gösteririz.", "We disclose what scores and transformations use, including estimates and limitations.", "Wir erklären Grundlagen, Näherungen und Grenzen von Bewertungen und Konvertierungen.", "我们说明评分与转换的依据、估算方式和限制。")}</p></article><article><span>□</span><h3>{localized("Tek iş, net çıktı", "One job, clear output", "Eine Aufgabe, klare Ausgabe", "一项任务，清晰输出")}</h3><p>{localized("Araçlar gereksiz panel karmaşası olmadan tek bir sorunu çözmeye odaklanır.", "Tools focus on one problem without unnecessary dashboard complexity.", "Werkzeuge konzentrieren sich ohne unnötige Oberfläche auf ein Problem.", "工具专注解决一个问题，避免不必要的界面复杂度。")}</p></article><article><span>✓</span><h3>{localized("Dürüst sınırlar", "Honest limitations", "Ehrliche Grenzen", "诚实说明限制")}</h3><p>{localized("Otomatik sonuçların uzman görüşü veya hukuki uygunluk garantisi olmadığını açıkça söyleriz.", "Automated output is never presented as expert opinion or legal compliance assurance.", "Automatische Ausgaben werden nicht als Fachmeinung oder Rechtsgarantie dargestellt.", "自动输出不会被描述为专业意见或法律合规保证。")}</p></article></div></div></section>

      <section className="section faq-section"><div className="container faq-layout"><div><span className="kicker">{localized("SIK SORULAN SORULAR", "FREQUENTLY ASKED QUESTIONS", "HÄUFIGE FRAGEN", "常见问题")}</span><h2>{localized("Başlamadan önce bilmeniz gerekenler", "What to know before you start", "Was Sie vor dem Start wissen sollten", "开始前需要了解的事项")}</h2><p>{localized("Başka bir sorunuz varsa bize yazın; ürün davranışı ve gizlilik açıklamalarını açık tutmayı önemsiyoruz.", "If your question is not here, contact us. We value clear explanations of product behavior and privacy.", "Wenn Ihre Frage fehlt, kontaktieren Sie uns. Klare Produkt- und Datenschutzerklärungen sind uns wichtig.", "如果这里没有您的问题，请联系我们。我们重视清晰的产品行为与隐私说明。")}</p><Link className="secondary-button" href={pathFor(locale, "contact")}>{localized("Bize ulaşın", "Contact us", "Kontakt", "联系我们")}</Link></div><div className="faq-list">{readingFaqs.map(([question, answer], index) => <details key={question} open={index === 0}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div></div></section>

      <section className="cta-band"><div className="container"><div><span>{localized("ÖĞRENMEYE DEVAM EDİN", "KEEP LEARNING", "WEITERLERNEN", "继续学习")}</span><h2>{localized("Bir sonraki sorunuzdan başlayın.", "Start with your next question.", "Beginnen Sie mit Ihrer nächsten Frage.", "从下一个问题开始。")}</h2></div><Link className="light-button" href={pathFor(locale, "blog")}>{localized("Tüm rehberler", "All guides", "Alle Ratgeber", "全部指南")} →</Link></div></section>
    </SiteShell>
  );
}

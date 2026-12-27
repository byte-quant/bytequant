import { OrderExample } from "./OrderExample";
import { WorkshopLayers } from "./WorkshopLayers";
import { ReadingQuestions } from "./ReadingQuestions";
import { LineIcon } from "./LineIcon";
import { homeIntro, homeDigest, homeTitles } from "../lib/home-content";
import { AGENT_VERSION } from "../lib/agent-session";
import { exampleGuideTools } from "../lib/editorial-examples";
import Link from "next/link";
import { posts } from "../lib/posts";
import { categories, publicTools as tools } from "../lib/tools";
import { absoluteUrl, languageTag, organizationId, pathFor, postPath, toolPath, websiteId, type Locale } from "../lib/site";
import { SchemaScript } from "./SchemaScript";
import { SiteShell } from "./SiteShell";
import { ToolCard } from "./ToolCard";
import { PersonalToolsHub } from "./ToolUsage";
import { PwaInstall } from "./PwaInstall";
import { GitHubActivity } from "./GitHubActivity";
import { localizedGuides } from "../lib/localized-guides";
import { ExperimentLab } from "./ExperimentLab";
import { QuickWork } from "./QuickWork";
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
    [localized("ByteQuant nedir?", "What is ByteQuant?", "Was ist ByteQuant?", "ByteQuant 是什么？"), localized(
      "ByteQuant, dosya ve veri işlemleri için ücretsiz tarayıcı araçları, uygulamalı rehberler ve özgün kaynaklara bağlı teknoloji haberleri sunar. Araçları hesap açmadan kullanabilirsin.",
      "ByteQuant offers free browser tools for files and data, hands-on guides and technology updates linked to original sources. You can use the tools without an account.",
      "ByteQuant bietet kostenlose Browser-Werkzeuge für Dateien und Daten, praktische Ratgeber und Technikmeldungen mit Originalquellen. Für die Werkzeuge ist kein Konto nötig.",
      "ByteQuant 提供免费的浏览器文件与数据工具、实用指南和附原始来源的科技动态。无需注册即可使用工具。"
    )],
    [localized("ByteQuant'ta nereden başlamalıyım?", "Where should I start on ByteQuant?", "Wo beginne ich bei ByteQuant?", "应该从哪里开始？"), localized("Bir kavramı öğrenmek için rehberleri, güncel bir duyurunun asıl kaynağı için gündemi, bir yöntemi tartışmak için topluluğu kullanın. Araçlar, okuduğunuz örnekleri denemek için yardımcıdır.", "Use guides to learn a concept, updates to find an announcement's original source, and the community to discuss a method. Tools help you try the examples you read.", "Ratgeber erklären Begriffe, Meldungen führen zur Originalquelle und die Community bietet Raum für Methodenfragen. Werkzeuge helfen beim Ausprobieren der Beispiele.", "通过指南学习概念，通过动态查找公告原始来源，通过社区讨论方法。工具用于辅助实践读到的示例。")],
    [localized("Gündemdeki kısa açıklama doğrulanmış haber midir?", "Is a short update description verified reporting?", "Ist ein kurzer Feed-Text geprüfte Berichterstattung?", "动态中的短说明等于已核实报道吗？"), localized("Gündem, resmî kaynakların başlıklarını ve kısa feed açıklamalarını gösteren bir keşif dizinidir. Bağımsız haber doğrulamasının yerini tutmaz. Tarih, kapsam ve kanıtı bağlantıdaki özgün belgede inceleyin.", "Updates is a discovery index of official-source headlines and brief feed descriptions. It does not replace independent reporting. Check the date, scope, and evidence in the linked original document.", "Der Überblick erschließt offizielle Überschriften und kurze Feed-Texte. Er ersetzt keine unabhängige Recherche. Datum, Umfang und Belege im verlinkten Original prüfen.", "动态是官方标题与简短 Feed 说明的发现索引，不能代替独立新闻核验。请在链接的原始文档中检查日期、范围与证据。")],
    [localized("Deney bağlantısında ne paylaşılır?", "What does an experiment link share?", "Was enthält ein Experimentlink?", "实验链接分享哪些内容？"), localized("Bağlantı seçilen deney ile iki sayısal ayarı içerir. Örnekler kurmacadır. Sonucu bir ürün ölçümü olarak kullanmayın.", "The link contains the experiment and two numeric settings. Examples are fictional. They do not measure a real product.", "Der Link enthält das Experiment und zwei Zahlenwerte. Die Beispiele sind fiktiv und messen kein reales Produkt.", "链接只包含所选实验和两个数值。示例为虚构数据，不能代表产品实测结果。")],
    ...faqs[locale],
  ];
  const currentLanguage = languageTag(locale);
  const guideCards = locale === "de" || locale === "zh"
    ? localizedGuides.filter((guide) => guide.slug in exampleGuideTools).map((guide) => ({ slug: guide.slug, category: guide.copy[locale].category, readTime: guide.copy[locale].readTime, title: guide.copy[locale].title, excerpt: guide.copy[locale].excerpt, href: postPath(locale, guide.slug), hrefLang: locale }))
    : posts.filter((post) => post.slug in exampleGuideTools).map((post) => ({ slug: post.slug, category: post.category[editorialLocale], readTime: post.readTime[editorialLocale], title: post.title[editorialLocale], excerpt: post.excerpt[editorialLocale], href: postPath(editorialLocale, post.slug), hrefLang: editorialLocale }));
  const guides = locale === "de" || locale === "zh"
    ? localizedGuides.map(g => ({ title: g.copy[locale].title, topic: g.copy[locale].category, href: postPath(locale, g.slug) }))
    : posts.map(g => ({ title: g.title[editorialLocale], topic: g.category[editorialLocale], href: postPath(locale, g.slug) }));
  const alternateHref = locale === "tr" ? "/en" : "/";
  const homeUrl = absoluteUrl(pathFor(locale, "home"));
  const featuredTools = ["yuzde-degisim-hesaplayici", "yanit-suresi-yuzdelik-hesaplayici", "csv-inceleyici", "json-bicimlendirici", "metin-farki-diff", "kvkk-veri-maskeleyici"]
    .map((slug) => tools.find((tool) => tool.slug === slug))
    .filter((tool): tool is (typeof tools)[number] => Boolean(tool));
  const homeToolIndex = tools.map((tool) => ({ slug: tool.slug, category: tool.category, mark: tool.mark, title: tool.title[locale], short: tool.short[locale], categoryLabel: categories[tool.category].label[locale] }));
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${homeUrl}#page`,
    url: homeUrl,
    name: `ByteQuant · ${homeTitles[locale]}`,
    description: homeIntro[locale], isAccessibleForFree: true,
    inLanguage: currentLanguage,
    isPartOf: { "@id": websiteId },
    publisher: { "@id": organizationId },
    citation: homeDigest(locale).map(({item}) => ({
      "@type": "CreativeWork", url: item.url, name: item.title, inLanguage: item.sourceLanguage, datePublished: item.date,
    })),
    mainEntity: [
      {
        "@type": "ItemList", "@id": `${homeUrl}#knowledge-readings-title`,
        name: localized("Okuyarak öğren", "Learn with guides", "Mit Ratgebern lernen", "阅读指南"),
        numberOfItems: learningGuides.length,
        itemListElement: [...learningGuides].reverse().map((guide, index) => ({
          "@type": "ListItem", position: index + 1, name: guide.copy[locale].title, url: absoluteUrl(postPath(locale, guide.slug)),
        })),
      },
      {
        "@type": "ItemList", "@id": `${homeUrl}#tool-collection`,
        name: localized("Seçili araçlar", "Featured tools", "Werkzeugtipps", "精选工具"),
        numberOfItems: featuredTools.length,
        itemListElement: featuredTools.map((tool, index) => ({
          "@type": "ListItem", position: index + 1, name: tool.title[locale], url: absoluteUrl(toolPath(locale, tool.slug)),
        })),
      },
    ],
    hasPart: {
      "@type": "WebPageElement", "@id": `${homeUrl}#faq`,
      hasPart: readingFaqs.map(([name, text], index) => ({
        "@type": "Question", url: homeUrl + "#answer-" + (index + 1), name, acceptedAnswer: { "@type": "Answer", text },
      })),
    },
  };

  return (
    <SiteShell locale={locale} alternateHref={alternateHref} languageHrefs={{ tr: "/", en: "/en", de: "/de", zh: "/zh" }} includeGlobalSchema>
      <SchemaScript data={schema} />
      <div className="home-redesign">
      <KnowledgeStart locale={locale} tools={homeToolIndex} guides={guides}>
      <section className="home-library" aria-labelledby="workshop-title">
      <div className="workshop-intro">
        <h2 id="workshop-title">{localized("Kendin dene", "Try it yourself", "Selbst ausprobieren", "动手试一试")}</h2>
        <p>{localized("Örnek verilerle dene, sonucu kontrol et ve kendi işine uygula.", "Try sample data, check the result and apply it to your own work.", "Mit Beispieldaten üben, das Ergebnis prüfen und auf eigene Aufgaben übertragen.", "先用示例数据练习，检查结果，再用于自己的任务。")}</p>
        <WorkshopLayers />
      </div>
      <div className="workshop-panels">
      <details name="home-workshop" className="lab-more desk-quick-toggle"><summary><span className="workshop-icon"><LineIcon name="text" /></span><strong>{localized("Hızlı metin işlemleri", "Quick text tasks", "Schnelle Textaufgaben", "快速文本处理")}</strong><small>{localized("Listeleri karşılaştır veya boşlukları temizle", "Compare lists or clean up spaces", "Listen vergleichen oder Leerzeichen entfernen", "比较列表或清理空格")}</small></summary><div className="container"><QuickWork locale={locale} /></div></details>
      <details name="home-workshop" className="lab-more order-workshop"><summary>
        <span className="workshop-icon"><LineIcon name="flow" /></span>
        <strong>{localized("Sipariş toplamını kontrol et","Check an order total","Bestellsumme prüfen","核对订单金额")}</strong>
        <small>{localized("Aynı numaralı iki satırdan birini silersen toplam ne olur?","What changes if two rows share an order number?","Was passiert bei zwei Zeilen mit derselben Nummer?","两行订单号相同，删除一行会怎样？")}</small>
      </summary><OrderExample locale={locale} /></details>
      <details name="home-workshop" id="experiments" className="lab-more"><summary><span className="workshop-icon"><LineIcon name="lab" /></span><strong>{localized("Hız, oran ve gecikme", "Speed, rates and latency", "Tempo, Anteil und Latenz", "速度、比率与延迟")}</strong><small>{localized("Değerleri değiştirip etkisini gör", "Change a value and see the effect", "Werte ändern und Auswirkungen sehen", "调整数值并查看效果")}</small></summary><ExperimentLab locale={locale} /></details>
      <details name="home-workshop" className="lab-more"><summary><span className="workshop-icon"><LineIcon name="book" /></span><strong>{localized("Dosya okuma atölyesi", "File reading workshop", "Dateien verstehen", "文件解读练习")}</strong><small>{localized("CSV, JSON ve UTF-8 örneklerini incele", "Explore CSV, JSON and UTF-8 examples", "CSV, JSON und UTF-8 an Beispielen erkunden", "查看 CSV、JSON 和 UTF-8 示例")}</small></summary>
      <section className="section editorial-section">
        <div className="container"><div className="section-heading split-heading"><div><span className="kicker">{localized("REHBERLER", "GUIDES", "RATGEBER", "指南")}</span><h2>{localized("Bir dosyanın içini okuyun", "Read the data inside a file", "Daten in Dateien verstehen", "读懂文件里的数据")}</h2></div><p>{localized("CSV içindeki virgülleri, JSON veri türlerini ve metin kodlamalarını örnek üzerinden inceleyin. Girdi ile beklenen çıktıyı karşılaştırın; hangi durumda işlemi durdurmanız gerektiğini görün.", "Explore quoted CSV fields, JSON data types, and text encodings through examples. Compare the input with the expected output and learn which conditions should stop the operation.", "Untersuchen Sie CSV-Felder, JSON-Datentypen und Textkodierung anhand von Beispielen. Vergleichen Sie Eingabe und erwartete Ausgabe und erkennen Sie, wann der Vorgang stoppen sollte.", "通过示例理解带引号的 CSV 字段、JSON 数据类型与文本编码。对照输入和预期输出，了解什么情况下应停止处理。")}</p></div><div className="post-grid">{guideCards.map((guide, index) => <article className={`post-card post-card-${index + 1}`} key={guide.slug}><span>{guide.category} · {guide.readTime}</span><h3><Link prefetch={false} href={guide.href} hrefLang={guide.hrefLang}>{guide.title}</Link></h3><p>{guide.excerpt}</p><Link prefetch={false} className="text-link" href={guide.href} hrefLang={guide.hrefLang}>{localized("Rehberi oku", "Read guide", "Ratgeber lesen", "阅读指南")} →</Link></article>)}</div><div className="center-action"><Link prefetch={false} className="secondary-button" href={pathFor(locale, "blog")}>{localized("Tüm rehberleri görüntüle", "View all guides", "Alle Ratgeber", "查看全部指南")}</Link></div></div>
      </section>
      </details>
      <details name="home-workshop" className="lab-more"><summary><span className="workshop-icon"><LineIcon name="code" /></span><strong>{localized("Dört kısa uygulama", "Four quick exercises", "Vier kurze Übungen", "四个小练习")}</strong><small>{localized("JSON ve Base64 işlemlerini dene", "Try JSON and Base64 operations", "JSON und Base64 ausprobieren", "试用 JSON 和 Base64")}</small></summary>
        <InteractiveDemo locale={locale} />
      </details>
      </div>
      </section>
      </KnowledgeStart>
      <section className="home-library" aria-labelledby="home-library-title">
        <div className="workshop-intro">
          <h2 id="home-library-title">{localized("Kısayollar ve kurulum", "Shortcuts and installation", "Kurzbefehle und Installation", "快捷方式与安装")}</h2>
          <PwaInstall locale={locale} />
        </div>
      <div className="workshop-panels">
      <details name="home-workshop" className="lab-more"><summary><span className="workshop-icon"><LineIcon name="save" /></span><strong>{localized("Araçlarım ve kısayollar", "My tools and shortcuts", "Meine Werkzeuge und Shortcuts", "我的工具和快捷方式")}</strong><small>{localized("Sık kullandığın araçlara geri dön", "Return to frequently used tools", "Oft genutzte Werkzeuge wiederfinden", "回到常用工具")}</small></summary>
      <section className="section knowledge-tool-support" aria-labelledby="support-title"><div className="container">
        <div className="section-heading"><span className="kicker">{localized("ÖĞRENDİĞİNİZİ DENEYİN", "PUT LEARNING INTO PRACTICE", "GELERNTES AUSPROBIEREN", "把所学付诸实践")}</span><h2 id="support-title">{localized("İhtiyaç duyduğunuzda yardımcı araçlar", "Supporting tools when you need them", "Hilfreiche Werkzeuge bei Bedarf", "按需使用辅助工具")}</h2><p>{localized("Rehberdeki küçük örneği çalıştırın, çıktıyı karşılaştırın ve yöntemin sınırlarını görün. Temel araç işlemleri tarayıcınızda çalışır.", "Run a guide's small example, compare the output, and examine the method's limits. Core tool operations run in your browser.", "Das kleine Beispiel ausprobieren, Ausgaben vergleichen und Grenzen prüfen. Kernfunktionen laufen im Browser.", "运行指南中的小型示例，对照输出并了解方法的边界。核心工具操作在浏览器中完成。")}</p></div>

        <div className="knowledge-actions"><Link prefetch={false} className="secondary-button" href={pathFor(locale, "tools")}>{localized("Araç kütüphanesi", "Tool library", "Werkzeugbibliothek", "工具库")}</Link><Link prefetch={false} className="text-link" href={pathFor(locale, "agent")}>{AGENT_VERSION} →</Link><Link prefetch={false} className="text-link" href={pathFor(locale, "workstation")}>{localized("Görsel akışlar", "Visual flows", "Visuelle Abläufe", "可视化工作流")} →</Link></div>
        <p className="knowledge-policy">{localized("Uzak AI servisi yok: AI sohbeti cihazda çalışır; isteğe bağlı model indirmesi ayrıca onay ister.", "No remote AI service: AI chat runs on-device; optional model downloads require a separate choice.", "Kein entfernter KI-Dienst: Gespräche bleiben lokal; optionale Modelldownloads erfordern eine eigene Auswahl.", "无需远程 AI 服务：对话在设备端处理；可选模型下载需要单独选择。")} <Link prefetch={false} href={`${pathFor(locale, "agent")}#agent-visual`}>{localized("Görsel stüdyo", "Visual studio", "Bildstudio", "视觉工作室")} →</Link></p>
      </div></section>
      <PersonalToolsHub locale={locale} tools={homeToolIndex} />
      </details>
      <details name="home-workshop" className="lab-more"><summary><span className="workshop-icon"><LineIcon name="code" /></span><strong>{localized("Açık kaynak ve lisans", "Source code and licence", "Quellcode und Lizenz", "源代码与许可")}</strong><small>{localized("GitHub’da kodu ve son değişiklikleri incele", "Review code and recent changes on GitHub", "Code und Änderungen auf GitHub ansehen", "在 GitHub 查看代码和最近的更改")}</small></summary>

      <section className="section open-source-section" aria-labelledby="open-source-title">
        <div className="container open-source-grid">
          <div className="open-source-copy">
            <span className="open-source-badge">MIT · OPEN SOURCE · AUDITABLE</span>
            <h2 id="open-source-title">{localized("Kaynak kodunu görün, güvenlik iddialarını kendiniz doğrulayın", "See the source and verify the privacy claims yourself", "Quellcode einsehen und Datenschutzangaben selbst prüfen", "查看源代码，亲自核验隐私声明")}</h2>
            <p>{localized("ByteQuant'ın araç mantığı, üretim bağımlılıkları, testleri ve yayın geçmişi GitHub'da herkese açıktır. Böylece yalnızca bir güven sözü okumaz; hangi kodun tarayıcınızda çalıştığını ve her değişikliğin hangi kontrollerden geçtiğini inceleyebilirsiniz.", "ByteQuant's tool logic, production dependencies, tests, and release history are public on GitHub. You can inspect what runs in your browser and which checks guard every change instead of relying on a privacy promise alone.", "Werkzeuglogik, Produktionsabhängigkeiten, Tests und Veröffentlichungsverlauf sind auf GitHub öffentlich. So können Sie prüfen, welcher Code im Browser läuft und welche Kontrollen jede Änderung absichern.", "ByteQuant 的工具逻辑、生产依赖、测试与发布记录均在 GitHub 公开。您可以检查浏览器实际运行的代码，以及每项变更经过的质量检查，而不必只依赖隐私承诺。")}</p>
            <ul className="open-source-proof-list"><li>{localized("MIT lisansı ve sürüm sabitlemeli bağımlılıklar", "MIT licence and version-locked dependencies", "MIT-Lizenz und festgeschriebene Abhängigkeiten", "MIT 许可证与锁定版本的依赖")}</li><li>{localized("Her ana dal güncellemesinde test ve üretim derlemesi", "Tests and a production build on every main-branch update", "Tests und Produktions-Build bei jeder Hauptzweig-Aktualisierung", "主分支每次更新均执行测试与生产构建")}</li><li>{localized("Hata bildirimi ve katkı için açık proje geçmişi", "Open project history for issue review and contributions", "Offener Projektverlauf für Fehlerprüfung und Beiträge", "开放的项目历史，便于问题审查与贡献")}</li></ul>
            <div className="open-source-actions"><Link prefetch={false} className="primary-button" href="https://github.com/byte-quant/bytequant" target="_blank" rel="noreferrer noopener" aria-label={localized("ByteQuant kaynak kodunu GitHub'da incele; yeni sekmede açılır", "Inspect ByteQuant source on GitHub; opens in a new tab", "ByteQuant-Quellcode auf GitHub prüfen; öffnet in neuem Tab", "在 GitHub 查看 ByteQuant 源代码；将在新标签页打开")}>{localized("Kaynak kodunu GitHub'da incele", "Inspect the source on GitHub", "Quellcode auf GitHub prüfen", "在 GitHub 查看源代码")} <span className="link-arrow" aria-hidden="true" /></Link><Link prefetch={false} className="secondary-button" href={pathFor(locale, "community")}>{localized("Topluluğa katıl", "Join the community", "Community öffnen", "加入社区")} →</Link></div>
          </div>
          <GitHubActivity locale={locale} />
        </div>
      </section>

      </details>
      <details name="home-workshop" className="lab-more"><summary><span className="workshop-icon"><LineIcon name="tools" /></span><strong>{localized("Seçili araçlar", "Featured tools", "Werkzeugtipps", "精选工具")}</strong><small>{localized("Öne çıkan araçları keşfet", "Explore selected tools", "Ausgewählte Werkzeuge entdecken", "探索精选工具")}</small></summary>
      <section className="section category-section home-tool-discovery" id="tool-collection">
        <div className="container">
          <div className="section-heading split-heading"><div><span className="kicker">{localized("ARAÇLARI KEŞFEDİN", "DISCOVER TOOLS", "WERKZEUGE ENTDECKEN", "发现工具")}</span><h2>{localized("Önce ihtiyacınızı seçin", "Start with what you need", "Beginnen Sie mit Ihrem Bedarf", "先选择您的需求")}</h2></div><p>{localized("Başlangıç için farklı işlerden araçlar seçtik. Kütüphanede arama yapabilir veya on kategoriden birini seçerek tüm araçlara ulaşabilirsiniz.", "We selected starting points for different everyday tasks. Search the full library or choose one of ten categories to reach every tool.", "Hier finden Sie ausgewählte Einstiege für unterschiedliche Aufgaben. Durchsuchen Sie die vollständige Bibliothek oder wählen Sie eine von zehn Kategorien.", "这里精选了不同日常任务的入口。您可以搜索完整工具库，也可以从十个类别中进行选择。")}</p></div>
          <div className="home-featured-tools tool-grid">{featuredTools.map((tool) => <ToolCard key={tool.slug} tool={tool} locale={locale} />)}</div>
          <div className="center-action"><Link prefetch={false} className="primary-button" href={pathFor(locale, "tools")}>{localized(`Tüm ${tools.length} aracı görüntüle`, `View all ${tools.length} tools`, `Alle ${tools.length} Werkzeuge anzeigen`, `查看全部 ${tools.length} 个工具`)} →</Link></div>
        </div>
      </section>
      </details>
      </div>
      </section>
      <ReadingQuestions id="faq" locale={locale} items={readingFaqs} />

      </div>
    </SiteShell>
  );
}

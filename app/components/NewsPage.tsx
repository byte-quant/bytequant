import { PageChapters } from "./PageChapters";
import { HubArt } from "./HubArt";
import "./NewsReader.css";
import { editorialNewsNote, withVerifiedEditorialNews } from "../lib/editorial-news-notes";
import { editorialNews } from "../lib/validated-news";
import Link from "next/link";
import { learningGuides } from "../lib/learning-guides";
import { newsGeneratedAt, newsItems as feed } from "../lib/generated-news";
import { absoluteUrl, languageTag, organizationId, websiteId, pathFor, postPath, type Locale } from "../lib/site";
import { NewsFeedClient } from "./NewsFeedClient";
import { SchemaScript } from "./SchemaScript";
import { SiteShell } from "./SiteShell";

const copy = {
  tr: {
    eyebrow: "BYTEQUANT GÜNDEM", title: "Bilim, teknoloji ve güvenlikte gerçekten ne değişti?", intro: "Resmî duyuruları tarih sırasıyla okuyun. Seçili haberlerde Türkçe okuma notu vardır; diğerlerinde kaynak başlığını ve varsa alıntıyı özgün dilinde gösteriyoruz.", update: "Son kaynak taraması", sources: "resmî kaynak", records: "güncelleme", direct: "Kısa özeti okuyun, önemli olanı kaydedin ve ayrıntı için doğrudan resmî sayfaya gidin.",
    desk: "Bölgenizdeki resmî kaynaklar", deskIntro: "Yerel gelişmeleri kurumun kendi dili ve bağlamıyla izlemek için bu sayfaları açın. ByteQuant bu sayfaların içeriğini kopyalamaz.", method: "İçeriği nasıl hazırlıyoruz?", notes: ["Akışlar günlük otomatik derleme sırasında, izin verilen resmî HTTPS adreslerinden okunur; sayfa açılırken arka planda izleme yapılmaz.", "Kaynak tarihi ve bağlantısı korunur. Seçili haberlerde ByteQuant kendi okuma notunu yazar; akıştan gelen özgün alıntılar en fazla 24 kelimedir.", "Okuma notu ve akış açıklaması yoksa yalnızca başlık ve kaynak metadatasına dayalı sınırlı bir not gösterilir; ByteQuant haber ayrıntısı uydurmaz, ücretli içeriği aşmaz veya makale gövdesini yeniden yayımlamaz.", "Bir içeriğin görünmesi onay veya yatırım/güvenlik tavsiyesi değildir. Karar öncesinde özgün kaynağı okuyun."],
  },
  en: {
    eyebrow: "BYTEQUANT UPDATES", title: "What actually changed in science, technology, and security?", intro: "Browse official announcements in date order. Selected stories have ByteQuant reading notes; other cards retain the source headline and any excerpt in its original language.", update: "Latest source scan", sources: "official sources", records: "updates", direct: "Read the brief, save what matters, and open the official page for detail.",
    desk: "Official sources for your region", deskIntro: "Open these pages to follow local developments in the institution’s own language and context. ByteQuant does not copy their pages.", method: "How this digest is prepared", notes: ["Feeds are read during the automated daily build from allowlisted official HTTPS endpoints; the page performs no background tracking.", "Source dates and links are retained. ByteQuant writes its own notes for selected announcements; original feed excerpts are attributed and limited to 24 words.", "Where neither a reading note nor a feed description is available, the card shows a limited note based only on headline and source metadata. ByteQuant does not invent reporting, bypass paid content, or republish article bodies.", "Inclusion is not an endorsement or investment/security advice. Read the original before making a decision."],
  },
  de: {
    eyebrow: "BYTEQUANT AKTUELL", title: "Was hat sich in Wissenschaft, Technik und Sicherheit wirklich geändert?", intro: "Offizielle Meldungen nach Datum lesen. Zu ausgewählten Meldungen gibt es deutsche Lesenotizen; sonst bleiben Titel und gegebenenfalls der Auszug in der Originalsprache.", update: "Letzter Quellenabruf", sources: "offizielle Quellen", records: "Meldungen", direct: "Kurztext lesen, Wichtiges speichern und für Details die offizielle Seite öffnen.",
    desk: "Offizielle Quellen Ihrer Region", deskIntro: "Lokale Entwicklungen direkt in Sprache und Kontext der Institution verfolgen. ByteQuant kopiert diese Seiten nicht.", method: "So entsteht der Überblick", notes: ["Feeds werden beim automatischen täglichen Build von erlaubten offiziellen HTTPS-Adressen gelesen; die Seite verfolgt nichts im Hintergrund.", "Datum und Link der Quelle bleiben erhalten. ByteQuant schreibt eigene Lesenotizen für ausgewählte Meldungen; Feed-Auszüge sind gekennzeichnet und auf 24 Wörter begrenzt.", "Fehlen Lesenotiz und Feed-Beschreibung, erscheint nur eine begrenzte Notiz aus Überschrift und Quellenmetadaten. ByteQuant erfindet keine Meldung, umgeht keine Bezahlinhalte und veröffentlicht keine Artikelkörper erneut.", "Aufnahme ist keine Empfehlung und keine Anlage- oder Sicherheitsberatung. Vor Entscheidungen die Originalquelle lesen."],
  },
  zh: {
    eyebrow: "BYTEQUANT 动态", title: "科学、技术与安全领域究竟发生了什么变化？", intro: "按日期浏览官方公告。部分消息附有中文阅读笔记，其他消息保留原文标题及可用的原文摘录。", update: "最近来源扫描", sources: "个官方来源", records: "条动态", direct: "阅读简短摘要、收藏重要内容，再打开官方网站了解详情。",
    desk: "您所在地区的官方来源", deskIntro: "直接在机构自己的语言和语境中查看本地动态。ByteQuant 不复制这些页面。", method: "简报如何生成", notes: ["每日自动构建时读取白名单中的官方 HTTPS Feed；页面打开时不会后台跟踪。", "保留来源日期与链接。对部分公告，ByteQuant 独立撰写阅读笔记；标明来源的 Feed 摘录最多保留 24 个词。", "若既无阅读笔记，也无 Feed 说明，卡片只显示基于标题与来源元数据的受限备注。ByteQuant 不编造报道、不绕过付费内容，也不转载新闻正文。", "收录不代表背书，也不是投资或安全建议；做决定前请阅读原始来源。"],
  },
} as const;

const regionalSources = [
  { code: "TR", name: "TÜBİTAK Haberler", url: "https://tubitak.gov.tr/tr/haberler", descriptions: { tr: "Türkiye’den bilim, araştırma ve teknoloji duyuruları.", en: "Science, research, and technology announcements from Türkiye.", de: "Wissenschafts- und Technikmeldungen aus der Türkei.", zh: "来自土耳其的科学、研究与技术动态。" } },
  { code: "UK", name: "GOV.UK · AI & technology", url: "https://www.gov.uk/search/news-and-communications?keywords=artificial%20intelligence", descriptions: { tr: "Birleşik Krallık kamu kurumlarının AI ve teknoloji duyuruları.", en: "UK public-sector AI and technology announcements.", de: "KI- und Technikmeldungen des britischen öffentlichen Sektors.", zh: "英国公共部门的 AI 与技术公告。" } },
  { code: "DE", name: "BSI Meldungen", url: "https://www.bsi.bund.de/DE/Service-Navi/Presse/Alle-Meldungen-News/alle-meldungen-news_node.html", descriptions: { tr: "Almanya Federal Bilgi Güvenliği Dairesinin duyuruları.", en: "Updates from Germany’s Federal Office for Information Security.", de: "Aktuelle Meldungen des Bundesamts für Sicherheit in der Informationstechnik.", zh: "德国联邦信息安全办公室的最新动态。" } },
  { code: "CN", name: "中国科学院 · CAS", url: "https://www.cas.cn/cm/", descriptions: { tr: "Çin Bilimler Akademisinin araştırma ve bilim iletişimi.", en: "Research and science communication from the Chinese Academy of Sciences.", de: "Forschungsmeldungen der Chinesischen Akademie der Wissenschaften.", zh: "中国科学院的科研与科学传播动态。" } },
  { code: "EU", name: "European Commission · Research", url: "https://research-and-innovation.ec.europa.eu/news_en", descriptions: { tr: "Avrupa Birliği araştırma ve yenilik politikası gelişmeleri.", en: "European research and innovation policy developments.", de: "Europäische Forschungs- und Innovationspolitik.", zh: "欧洲研究与创新政策动态。" } },
  { code: "US", name: "NSF News", url: "https://www.nsf.gov/news", descriptions: { tr: "Bilimsel keşifler, araştırma ve yenilik duyuruları.", en: "Scientific discovery, research, and innovation news.", de: "Meldungen zu Forschung, Entdeckungen und Innovation.", zh: "科学发现、研究与创新动态。" } },
] as const;

export function NewsPage({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const url = absoluteUrl(pathFor(locale, "news"));
  const newsItems = withVerifiedEditorialNews(editorialNews(feed));
  const sourceCount = new Set(newsItems.map((item) => item.source)).size;
  const schema = { "@context": "https://schema.org", "@type": "CollectionPage", "@id": url + "#page", isAccessibleForFree: true, name: t.title,
    breadcrumb: { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: {tr:"Ana sayfa",en:"Home",de:"Startseite",zh:"首页"}[locale], item: absoluteUrl(pathFor(locale, "home")) },
      { "@type": "ListItem", position: 2, name: t.title, item: url },
    ] }, description: t.intro, url, inLanguage: languageTag(locale), isPartOf: { "@id": websiteId }, publisher: { "@id": organizationId }, mainEntity: { "@type": "ItemList", itemListElement: newsItems.slice(0, 12).map((item, index) => ({ "@type": "ListItem", position: index + 1, url: item.url, name: editorialNewsNote(item, locale)?.title ?? item.title,
    item: { "@type": "CreativeWork", url: item.url, name: item.title, datePublished: item.date, inLanguage: item.sourceLanguage, publisher: { "@type": "Organization", name: item.source } } })) } };
  return <SiteShell locale={locale} alternateHref={pathFor(locale === "tr" ? "en" : "tr", "news")} languageHrefs={{ tr: pathFor("tr", "news"), en: pathFor("en", "news"), de: pathFor("de", "news"), zh: pathFor("zh", "news") }}>
    <SchemaScript data={schema} />
    <div className="news-page">
      <section className="desk-head"><div className="container"><HubArt kind="news" /><div><p className="news-edition">{t.eyebrow}</p><h1>{({tr:"Bilim ve teknoloji gündemi",en:"Science & technology updates",de:"Wissenschaft und Technik",zh:"科技动态"})[locale]}</h1><p>{t.intro}</p></div><div className="news-edition-meta"><strong>{sourceCount} {t.sources} · {newsItems.length} {t.records}</strong><time dateTime={newsGeneratedAt}>{({tr:"Son otomatik akış taraması",en:"Last automated feed scan",de:"Letzter automatischer Feed-Abruf",zh:"最近一次自动抓取"})[locale]}: {new Date(newsGeneratedAt).toLocaleDateString(locale, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })}</time></div></div></section>
      <section className="section news-feed-section"><div className="container"><PageChapters locale={locale} page="news" /><NewsFeedClient locale={locale} items={newsItems} /></div></section>
      <details className="lab-more news-reading-example">
        <summary>{({tr:"İsteğe bağlı rehber: Bir teknoloji iddiası nasıl okunur?",en:"Optional guide: How to read a technology claim",de:"Optionaler Ratgeber: Technikbehauptungen richtig lesen",zh:"可选指南：如何阅读技术主张"})[locale]}</summary>
      <article className="container task-reading news-analysis">
        <div className="news-figures">
          <strong>20 → 10</strong>
          <span>{{tr:"Bin denemedeki hata sayısı",en:"Errors per thousand attempts",de:"Fehler je tausend Versuche",zh:"每千次测试的错误数"}[locale]}</span>
        </div>
        <div>
        <h2>{{tr:"Bir model hataları yarıya indirdi. Peki kaç hata kaldı?",en:"A model halved errors. How many were left?",de:"Ein Modell halbiert Fehler. Wie viele bleiben?",zh:"模型错误减半，还剩多少？"}[locale]}</h2>
        <p>{{tr:"Örnek hesap • 1.000 denemede 20 hata yapan bir sistem güncellemeden sonra 10 hata yapıyor. Göreli azalma %50. Aynı sonucu başarı oranıyla anlatınca %98’den %99’a çıkıyoruz. İki ifade de doğru, fakat günlük 100 işlem yapan biri için beklenen fark yalnızca bir işlem.",en:"Worked example • A system makes 20 mistakes in 1,000 trials and ten after an update. Errors fell 50%, while accuracy rose from 98% to 99%. Both headlines describe the same experiment. For someone running 100 tasks a day the expected difference is one task.",de:"Rechenbeispiel • Von 1.000 Versuchen scheitern erst 20, nach einem Update zehn. Die Fehlerzahl sinkt um 50 %, die Trefferquote steigt von 98 auf 99 %. Bei 100 Vorgängen täglich entspricht das im Mittel einem Fehler weniger.",zh:"演算示例 • 1,000 次测试中，更新前出错 20 次，更新后出错 10 次。错误数下降 50%，准确率则由 98% 上升至 99%。两种标题说的是同一组数据。每天处理 100 次任务，平均只少一次错误。"}[locale]}</p>
        <p>{{tr:"Şimdi ikinci testten en zor 100 örneğin çıkarıldığını düşün. Yeni oranı eskisiyle doğrudan kıyaslayamazsın. Bir duyuruyu açınca önce test kümesinin adını ve sürümünü, ardından kaç örneğin dışarıda bırakıldığını ara. Ortak 900 örnekte eski sonuç açıklanmıyorsa güncellemenin etkisini ayıramazsın.",en:"Now imagine the hardest 100 cases were dropped from the second test. Look for the dataset version and exclusions in the announcement. Without the old score on the same 900 cases, you cannot isolate the effect of the update.",de:"Fehlen im zweiten Test die 100 schwierigsten Fälle? Prüfe Version und Ausschlüsse des Datensatzes. Ohne das frühere Ergebnis für dieselben 900 Fälle bleibt offen, wie viel das Update bewirkt hat.",zh:"假如第二轮剔除了最难的 100 个案例，请先查看公告中的数据集版本和排除条件。没有旧模型在相同 900 个案例上的成绩，就无法判断改进来自更新还是题目变简单。"}[locale]}</p>
        </div>
      </article>
      </details>
      <div className="knowledge-news-reading"><div className="container"><p>{({ tr: "Bir başlıktaki iddiayı, ölçümü ve yorumu ayırmak için: ", en: "To separate a headline's claim, measurement, and interpretation: ", de: "Behauptung, Messung und Interpretation einer Meldung trennen: ", zh: "区分标题中的主张、测量与解读：" })[locale]}<Link href={postPath(locale, learningGuides[0].slug)}>{learningGuides[0].copy[locale].title} →</Link></p></div></div>
      <section className="section news-regional" id="news-sources"><div className="container"><div className="section-heading split-heading"><div><span className="kicker">{({tr:"KAYNAK DİZİNİ",en:"SOURCE DIRECTORY",de:"QUELLENVERZEICHNIS",zh:"来源目录"})[locale]}</span><h2>{t.desk}</h2></div><p>{t.deskIntro}</p></div><div className="news-regional-grid">{regionalSources.map((source) => <a key={source.code} href={source.url} target="_blank" rel="noreferrer noopener"><span>{source.code}</span><div><strong>{source.name}</strong><p>{source.descriptions[locale]}</p></div><b><i aria-hidden="true" className="link-arrow" /></b></a>)}</div></div></section>
      <section className="section news-method" id="news-method"><div className="container"><div><span className="kicker">{({tr:"KAYNAK ŞEFFAFLIĞI",en:"SOURCE TRANSPARENCY",de:"QUELLENTRANSPARENZ",zh:"来源透明度"})[locale]}</span><h2>{t.method}</h2></div><ul>{t.notes.map((note) => <li key={note}>✓ <span>{note}</span></li>)}</ul></div></section>
    </div>
  </SiteShell>;
}

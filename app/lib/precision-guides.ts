import { workedCases } from "./precision-worked-cases";
import type { Locale } from "./site";
import type { ArticleSection, Post } from "./posts";
import type { LocalizedGuide } from "./localized-guides";

type L = Record<Locale, string>;
type Guide = {
  slug: string;
  relatedTools: string[];
  title: L;
  excerpt: L;
  category: L;
  boundary: L;
  checks: Record<Locale, string[]>;
};

const l = (tr: string, en: string, de: string, zh: string): L => ({ tr, en, de, zh });

const guides: Guide[] = [
  {
    slug: "prompt-yonetisimi-degerlendirme-rehberi",
    relatedTools: ["talimat-cakisma-denetleyici", "few-shot-kapsama-analizoru", "degerlendirme-veri-seti-sablonu", "ajan-arac-yetki-matrisi"],
    title: l("Üretim Promptları İçin Yönetişim ve Değerlendirme Rehberi", "Governance and Evaluation for Production Prompts", "Governance und Evaluation für produktive Prompts", "生产提示词的治理与评估指南"),
    excerpt: l("Talimat çatışmalarını, örnek kapsamını, değerlendirme vakalarını ve ajan yetkilerini tek bir denetlenebilir süreçte yönetin.", "Manage instruction conflicts, example coverage, evaluation cases, and agent permissions in one auditable process.", "Verwalten Sie Anweisungskonflikte, Beispielabdeckung, Evaluationsfälle und Agentenrechte in einem prüfbaren Prozess.", "在一个可审计流程中管理指令冲突、示例覆盖、评估用例和智能体权限。"),
    category: l("Prompt yönetişimi", "Prompt governance", "Prompt-Governance", "提示词治理"),
    boundary: l("Kural tabanlı ön kontrol, bir modelin gerçek davranışını kanıtlamaz. Yetki matrisi de tarayıcı veya sunucu izinlerinin yerine geçmez; uygulama katmanında ayrıca zorlanmalıdır.", "A rule-based pre-check does not prove actual model behavior. A permission matrix does not replace browser or server enforcement and must be implemented separately.", "Eine regelbasierte Vorprüfung beweist kein reales Modellverhalten. Eine Berechtigungsmatrix ersetzt keine technische Durchsetzung.", "规则预检不能证明模型的真实行为；权限矩阵也不能替代浏览器或服务器中的技术强制。"),
    checks: {
      tr: ["Her talimatın kaynağı ve önceliği yazılı.", "En az bir sınır ve bir kötüye kullanım vakası var.", "Araç çağrıları varsayılan olarak en az yetkili.", "Sürüm farkı ve kabul eşiği kaydediliyor."],
      en: ["Every instruction has a source and priority.", "At least one boundary and misuse case exists.", "Tool calls are least-privileged by default.", "Version differences and acceptance thresholds are recorded."],
      de: ["Quelle und Priorität jeder Anweisung sind dokumentiert.", "Mindestens ein Grenz- und Missbrauchsfall ist vorhanden.", "Werkzeugaufrufe haben minimale Rechte.", "Versionsunterschiede und Schwellenwerte sind protokolliert."],
      zh: ["记录每条指令的来源和优先级。", "至少包含一个边界和滥用用例。", "工具调用默认遵循最小权限。", "记录版本差异和验收阈值。"],
    },
  },
  {
    slug: "gizlilik-saklama-anonimlestirme-rehberi",
    relatedTools: ["veri-saklama-suresi-planlayici", "anonimlestirme-risk-on-kontrolu", "cookie-ozellik-denetleyici", "kvkk-veri-maskeleyici"],
    title: l("Veri Saklama ve Anonimleştirme İçin Uygulamalı Gizlilik Rehberi", "A Practical Privacy Guide to Retention and Anonymisation", "Praxisleitfaden für Aufbewahrung und Anonymisierung", "数据保留与匿名化实用隐私指南"),
    excerpt: l("Hangi verinin neden tutulduğunu belgeleyin, silme tarihini görünür kılın ve yeniden tanımlama riskini maskelemeden önce değerlendirin.", "Document why data is retained, make deletion dates visible, and assess re-identification risk before treating masking as anonymisation.", "Dokumentieren Sie Zweck und Löschdatum und bewerten Sie Re-Identifikationsrisiken vor einer Anonymisierungsbehauptung.", "记录保留数据的目的和删除日期，并在将掩码视为匿名化之前评估重新识别风险。"),
    category: l("Gizlilik mühendisliği", "Privacy engineering", "Privacy Engineering", "隐私工程"),
    boundary: l("Bu araçlar hukuki görüş veya anonimlik garantisi vermez. Küçük gruplar, nadir özellikler ve dış veri kümeleri birlikte kullanıldığında maskelenmiş kayıtlar yeniden tanımlanabilir.", "These tools provide neither legal advice nor an anonymity guarantee. Small groups, rare attributes, and outside datasets can re-identify masked records.", "Diese Werkzeuge sind keine Rechtsberatung und garantieren keine Anonymität. Kleine Gruppen und externe Daten können maskierte Datensätze re-identifizieren.", "这些工具不构成法律意见，也不保证匿名；小群体、稀有属性和外部数据集可能重新识别掩码记录。"),
    checks: {
      tr: ["Her veri sınıfının açık amacı var.", "Süre sonunda otomatik veya sahipli silme adımı var.", "Doğrudan ve dolaylı tanımlayıcılar ayrı inceleniyor.", "Cookie güvenlik özellikleri bağlama göre doğrulanıyor."],
      en: ["Every data class has an explicit purpose.", "An owned or automated deletion step exists.", "Direct and indirect identifiers are reviewed separately.", "Cookie security attributes are verified in context."],
      de: ["Jede Datenklasse hat einen eindeutigen Zweck.", "Ein verantworteter oder automatisierter Löschschritt existiert.", "Direkte und indirekte Identifikatoren werden getrennt geprüft.", "Cookie-Attribute werden im Kontext verifiziert."],
      zh: ["每类数据都有明确目的。", "存在自动或指定负责人的删除步骤。", "分别审查直接和间接标识符。", "结合实际环境核验 Cookie 安全属性。"],
    },
  },
  {
    slug: "api-teslim-guvenlik-kontrol-listesi",
    relatedTools: ["graphql-degisken-dogrulayici", "http-cache-control-olusturucu", "content-disposition-olusturucu", "cors-politikasi-denetleyici", "oauth-yonlendirme-uri-denetleyici"],
    title: l("API Teslimi İçin Cache, CORS, OAuth ve İndirme Güvenliği", "API Delivery Security: Cache, CORS, OAuth, and Downloads", "Sichere API-Auslieferung mit Cache, CORS, OAuth und Downloads", "API 交付安全：缓存、CORS、OAuth 与下载"),
    excerpt: l("GraphQL değişkenlerinden indirme başlıklarına kadar istemci-sunucu sözleşmesini yayın öncesi açıklanabilir kontrollerle sınayın.", "Test the client-server contract from GraphQL variables to download headers with explainable pre-release checks.", "Prüfen Sie den Client-Server-Vertrag von GraphQL-Variablen bis Download-Headern nachvollziehbar vor dem Release.", "从 GraphQL 变量到下载响应头，以可解释的发布前检查验证客户端与服务器契约。"),
    category: l("API güvenliği", "API security", "API-Sicherheit", "API 安全"),
    boundary: l("Metin tabanlı denetim gerçek HTTP isteği göndermez, DNS veya TLS kontrol etmez ve kimlik doğrulamaz. Üretim davranışı entegrasyon testi, tarayıcı testi ve sunucu günlükleriyle doğrulanmalıdır.", "Text inspection sends no HTTP request, checks neither DNS nor TLS, and performs no authentication. Verify production behavior with integration tests, browser tests, and server logs.", "Textprüfung sendet keine HTTP-Anfrage, prüft weder DNS noch TLS und authentifiziert nicht. Produktionsverhalten braucht Integrations- und Browsertests.", "文本检查不会发送 HTTP 请求，也不会验证 DNS、TLS 或身份；生产行为必须通过集成测试、浏览器测试和服务器日志核验。"),
    checks: {
      tr: ["GraphQL değişkenleri tanımlı ad ve türlerle eşleşiyor.", "Hassas yanıtlar paylaşımlı önbelleğe girmiyor.", "Dosya adı CR/LF ve yol ayraçlarından arındırılıyor.", "Credential kullanan CORS politikası joker origin içermiyor.", "OAuth dönüş adresi tam eşleşiyor."],
      en: ["GraphQL variables match declared names and types.", "Sensitive responses avoid shared caches.", "Filenames reject CR/LF and path separators.", "Credentialed CORS never uses a wildcard origin.", "OAuth redirects match exactly."],
      de: ["GraphQL-Variablen entsprechen Namen und Typen.", "Sensible Antworten meiden gemeinsame Caches.", "Dateinamen enthalten kein CR/LF oder Pfadtrenner.", "CORS mit Credentials nutzt keinen Wildcard-Origin.", "OAuth-Redirects stimmen exakt überein."],
      zh: ["GraphQL 变量与声明的名称和类型一致。", "敏感响应不进入共享缓存。", "文件名拒绝 CR/LF 与路径分隔符。", "携带凭据的 CORS 不使用通配来源。", "OAuth 重定向地址完全匹配。"],
    },
  },
  {
    slug: "csv-json-veri-yeniden-sekillendirme-rehberi",
    relatedTools: ["json-anahtar-esleme-donusturucu", "json-dizi-sirala-filtrele", "csv-pivot-ozeti", "csv-uzun-genis-donusturucu", "csv-sabit-genislik-donusturucu"],
    title: l("CSV ve JSON Verisini Kayıpsız Yeniden Şekillendirme", "Reshape CSV and JSON Data Without Silent Loss", "CSV- und JSON-Daten ohne stillen Verlust umformen", "无静默丢失地重塑 CSV 与 JSON 数据"),
    excerpt: l("Anahtar eşleme, filtreleme, pivot, uzun-geniş dönüşümü ve sabit genişlik aktarımını denetlenebilir bir veri hattında birleştirin.", "Combine key mapping, filtering, pivoting, long-wide conversion, and fixed-width exchange in an auditable data pipeline.", "Verbinden Sie Key-Mapping, Filter, Pivot, Long-Wide-Umformung und Fixed-Width-Austausch in einer prüfbaren Pipeline.", "在可审计数据管道中组合键映射、筛选、透视、长宽转换和定宽交换。"),
    category: l("Veri kalitesi", "Data quality", "Datenqualität", "数据质量"),
    boundary: l("Tarayıcı içi dönüştürme girdiyi dışarı göndermez; ancak yanlış ayraç, ondalık biçimi, tarih yorumu veya yinelenen anahtar sessiz veri kaybına yol açabilir. Ham dosyayı değiştirmeyin.", "Browser processing keeps input local, but a wrong delimiter, decimal convention, date interpretation, or duplicate key can still cause silent loss. Preserve the raw file.", "Lokale Verarbeitung verhindert Uploads, doch falsche Trennzeichen, Dezimalformate, Datumsdeutung oder doppelte Schlüssel können Daten verlieren. Rohdatei behalten.", "浏览器内处理不会上传输入，但错误分隔符、小数格式、日期解释或重复键仍可能造成静默丢失；请保留原始文件。"),
    checks: {
      tr: ["Ham dosya salt okunur kopya olarak saklanıyor.", "Ayraç, kodlama ve ondalık biçimi açıkça seçiliyor.", "Her adımda satır, sütun ve boş değer sayısı karşılaştırılıyor.", "Pivot toplamı kaynak toplamla uzlaştırılıyor.", "Anahtar eşleme çakışmaları hata veriyor."],
      en: ["The raw file is preserved read-only.", "Delimiter, encoding, and decimal conventions are explicit.", "Rows, columns, and missing values are reconciled at each step.", "Pivot totals reconcile with source totals.", "Key mapping collisions fail visibly."],
      de: ["Rohdatei bleibt schreibgeschützt erhalten.", "Trennzeichen, Kodierung und Dezimalformat sind explizit.", "Zeilen, Spalten und Leerwerte werden je Schritt abgeglichen.", "Pivot-Summen stimmen mit der Quelle überein.", "Mapping-Konflikte erzeugen sichtbare Fehler."],
      zh: ["以只读副本保留原始文件。", "明确分隔符、编码和小数约定。", "每一步核对行数、列数和缺失值。", "透视总计与源数据一致。", "键映射冲突会明确报错。"],
    },
  },
  {
    slug: "kanit-odakli-arastirma-ve-guncellik-rehberi",
    relatedTools: ["pico-arastirma-sorusu-olusturucu", "boolean-arama-stratejisi-olusturucu", "iddia-kanit-boslugu-inceleyici", "kaynak-guncellik-takipcisi"],
    title: l("Kanıt Odaklı Araştırma: Sorudan Güncellik Takibine", "Evidence-Led Research: From Question to Freshness Review", "Evidenzbasierte Recherche von der Frage bis zur Aktualitätsprüfung", "循证研究：从问题构建到时效复核"),
    excerpt: l("PICO ile araştırılabilir soru kurun, Boolean sorguyu belgelendirin, iddia-kanıt boşluklarını bulun ve kaynakların güncelliğini izleyin.", "Build a researchable PICO question, document Boolean searches, find claim-evidence gaps, and track source freshness.", "Formulieren Sie eine PICO-Frage, dokumentieren Sie Boolesche Suchen, finden Sie Evidenzlücken und überwachen Sie Aktualität.", "用 PICO 构建可研究问题，记录布尔检索，识别主张与证据缺口，并跟踪来源时效。"),
    category: l("Araştırma yöntemi", "Research method", "Forschungsmethodik", "研究方法"),
    boundary: l("Araçlar yayın veri tabanlarını aramaz, kaynağın kalitesini otomatik doğrulamaz ve uzman sistematik incelemesinin yerini tutmaz. Arama dizimi her veri tabanında ayrıca uyarlanmalıdır.", "The tools do not search publication databases, automatically validate source quality, or replace an expert systematic review. Query syntax must be adapted per database.", "Die Werkzeuge durchsuchen keine Datenbanken, bewerten Quellen nicht automatisch und ersetzen kein systematisches Review. Suchsyntax muss je Datenbank angepasst werden.", "工具不会搜索文献数据库、自动验证来源质量，也不能替代专家系统综述；检索语法必须按数据库调整。"),
    checks: {
      tr: ["Soru, ölçülebilir öğelere ayrılmış.", "Arama blokları ve hariç tutmalar kaydedilmiş.", "Her önemli iddianın doğrudan kaynağı var.", "Kaynağın yayın ve son inceleme tarihi ayrı tutuluyor.", "Sonuç bulunamaması da raporlanıyor."],
      en: ["The question is split into measurable elements.", "Search blocks and exclusions are recorded.", "Every consequential claim has a direct source.", "Publication and last-review dates are separate.", "No-result searches are also reported."],
      de: ["Die Frage ist in messbare Elemente zerlegt.", "Suchblöcke und Ausschlüsse sind dokumentiert.", "Jede wichtige Aussage hat eine direkte Quelle.", "Publikations- und Prüfdatum sind getrennt.", "Ergebnislose Suchen werden ebenfalls berichtet."],
      zh: ["问题已拆分为可测量要素。", "记录检索块和排除条件。", "每项重要主张都有直接来源。", "区分发布日期与最近复核日期。", "也报告无结果的检索。"],
    },
  },
];

function sections(locale: Locale, guide: Guide): ArticleSection[] {
  const story = workedCases[guide.slug][locale];
  return story.map((part, index) => {
    if (index !== story.length - 1) return part;
    return { ...part, paragraphs: [...part.paragraphs, guide.boundary[locale]], bullets: guide.checks[locale] };
  });
}

function description(guide: Guide, locale: Locale) {
  const intro = sections(locale, guide)[0].paragraphs[0];
  return [guide.excerpt[locale], intro].join(locale === "zh" ? "" : " ");
}

export const precisionPosts: Post[] = guides.map((guide) => ({
  slug: guide.slug,
  relatedTools: guide.relatedTools,
  date: "2026-07-29",
  updated: "2026-12-29",
  readTime: { tr: "4 dk", en: "4 min" },
  title: { tr: guide.title.tr, en: guide.title.en },
  excerpt: { tr: guide.excerpt.tr, en: guide.excerpt.en },
  description: { tr: description(guide, "tr"), en: description(guide, "en") },
  category: { tr: guide.category.tr, en: guide.category.en },
  visualSuggestion: { tr: "Karar sorusundan denetlenebilir çıktıya uzanan, hata ve insan onayı kapıları bulunan yerel akış.", en: "A local flow from decision question to auditable output, including failure and human-approval gates." },
  sections: { tr: sections("tr", guide), en: sections("en", guide) },
}));

export const precisionLocalizedGuides: LocalizedGuide[] = guides.map((guide) => ({
  slug: guide.slug,
  relatedTools: guide.relatedTools,
  date: "2026-07-29",
  updated: "2026-12-29",
  copy: {
    de: { title: guide.title.de, excerpt: guide.excerpt.de, description: description(guide, "de"), category: guide.category.de, readTime: "4 Min.", sections: sections("de", guide) },
    zh: { title: guide.title.zh, excerpt: guide.excerpt.zh, description: description(guide, "zh"), category: guide.category.zh, readTime: "约 4 分钟", sections: sections("zh", guide) },
  },
}));

import { withEverydayPost, withEverydayLocalized } from "./everyday-calculation-guide";
import { chapters } from "./essential-chapters";
import type { Locale } from "./site";
import { dataCleaningExample } from "./data-cleaning-example";
import type { ArticleSection, Post } from "./posts";
import type { LocalizedGuide } from "./localized-guides";

type L = Record<Locale, string>;
type Guide = { slug: string; relatedTools: string[]; title: L; excerpt: L; category: L };
const l = (tr: string, en: string, de: string, zh: string): L => ({ tr, en, de, zh });

const guides: Guide[] = [
  { slug: "pwa-kurulum-cevrimdisi-gizlilik-kontrolu", relatedTools: ["dosya-adi-guvenli-donusturucu", "checksum-karsilastirici", "json-bicimlendirici"], title: l("PWA Kurulum ve Çevrimdışı Gizlilik Kontrolü", "PWA Install and Offline Privacy Checklist", "PWA-Installation und Offline-Datenschutz prüfen", "PWA 安装与离线隐私检查"), excerpt: l("Bir web uygulamasını güvenle kurun; APK, önbellek ve çevrimdışı erişim sınırlarını gerçekten test edin.", "Install a web app safely and genuinely test APK, cache, and offline-access boundaries.", "Web-App sicher installieren und APK-, Cache- sowie Offline-Grenzen wirklich testen.", "安全安装 Web 应用，并实际测试 APK、缓存与离线访问边界。"), category: l("PWA ve gizlilik", "PWA & privacy", "PWA & Datenschutz", "PWA 与隐私") },
  { slug: "yerel-ajan-is-istasyonu-uygulamali-akis", relatedTools: ["ajan-girdi-cikti-sozlesmesi", "kvkk-veri-maskeleyici", "json-bicimlendirici"], title: l("Yerel Ajandan İş İstasyonuna: Uygulanabilir Akış", "From Local Agent to Workstation: An Executable Flow", "Vom lokalen Agenten zur Workstation: ausführbarer Ablauf", "从本地助手到工作站：可执行流程"), excerpt: l("Bir hedefi araç planına çevirin, çıktıları kontrollü aktarın ve hatalı adımda güvenle geri dönün.", "Turn an outcome into a tool plan, pass outputs deliberately, and roll back safely after a failed step.", "Ziel in Werkzeugplan umwandeln, Ausgaben kontrolliert übergeben und sicher zurückrollen.", "将目标转换为工具计划，受控传递输出，并在失败后安全回退。"), category: l("Yerel otomasyon", "Local automation", "Lokale Automatisierung", "本地自动化") },
  { slug: "sunucusuz-topluluk-guvenli-paylasim", relatedTools: ["checksum-karsilastirici", "e-posta-listesi-temizleyici", "url-risk-on-taramasi"], title: l("Sunucusuz Toplulukta Güvenli Paylaşım", "Safe Sharing in a Serverless Community", "Sicher teilen in einer serverlosen Community", "无服务器社区中的安全分享"), excerpt: l("Yerel profil, içerik bağlantısı, taşınabilir paket ve P2P oturumu arasındaki farkı uygulamalı öğrenin.", "Practically distinguish a local profile, content link, portable pack, and direct P2P session.", "Lokales Profil, Inhaltslink, portables Paket und direkte P2P-Sitzung unterscheiden.", "通过实践区分本地资料、内容链接、便携包和直接 P2P 会话。"), category: l("Topluluk güvenliği", "Community safety", "Community-Sicherheit", "社区安全") },
  { slug: "resmi-gundem-kaynaklarini-dogrulama", relatedTools: ["kaynak-guvenilirlik-puanlayici", "iddia-kaynak-eslestirici", "tarih-sure-hesaplayici"], title: l("Resmî Teknoloji Gündemini Doğrulama Rehberi", "How to Verify Official Technology Updates", "Offizielle Technologie-Updates verifizieren", "如何核验官方科技动态"), excerpt: l("Kaynak özetini, yayın tarihini, özgün bağlantıyı ve editoryal bağlamı birbirine karıştırmadan okuyun.", "Read source summaries, publication dates, original links, and editorial context without conflating them.", "Quellenzusammenfassung, Datum, Originallink und redaktionellen Kontext getrennt lesen.", "区分阅读来源摘要、发布日期、原始链接和编辑语境。"), category: l("Kaynak doğrulama", "Source verification", "Quellenprüfung", "来源核验") },
  { slug: "gunluk-hesaplamalari-e-tablo-olmadan", relatedTools: ["bahsis-hesap-bolusturucu", "indirim-kdv-hesaplayici", "birim-fiyat-karsilastirici"], title: l("E-Tablo Açmadan Günlük Hesaplamalar", "Everyday Calculations Without a Spreadsheet", "Alltagsrechnungen ohne Tabellenkalkulation", "无需电子表格的日常计算"), excerpt: l("Bahşiş, indirim, KDV, birim fiyat ve paylaşım hesaplarında formülü görünür tutup giriş hatasını azaltın.", "Reduce input errors while keeping formulas visible for tips, discounts, VAT, unit prices, and splits.", "Eingabefehler reduzieren und Formeln bei Trinkgeld, Rabatt, Steuer und Aufteilung sichtbar halten.", "在小费、折扣、税费、单价和分摊计算中显示公式并减少输入错误。"), category: l("Günlük üretkenlik", "Everyday productivity", "Alltagsproduktivität", "日常效率") },
  { slug: "liste-csv-json-cihazda-temizleme", relatedTools: ["e-posta-listesi-temizleyici", "csv-sutun-secici", "json-yol-listeleyici"], title: l("Liste, CSV ve JSON Verisini Cihazda Temizleme", "Clean Lists, CSV, and JSON on Your Device", "Listen, CSV und JSON direkt auf dem Gerät bereinigen", "在设备上清理列表、CSV 与 JSON"), excerpt: l("Tekrarları, gereksiz sütunları ve iç içe alanları ham veriyi yüklemeden güvenli bir zincirle yönetin.", "Handle duplicates, unnecessary columns, and nested fields in a safe chain without uploading raw data.", "Duplikate, unnötige Spalten und verschachtelte Felder ohne Upload sicher bearbeiten.", "无需上传原始数据，安全处理重复项、不必要列和嵌套字段。"), category: l("Veri temizliği", "Data cleaning", "Datenbereinigung", "数据清理") },
  { slug: "web-projesi-guvenlik-on-kontrolu", relatedTools: ["csp-direktif-birlestirici", "sri-hash-olusturucu", "http-durum-kodu-rehberi"], title: l("Web Projesi İçin Güvenlik Ön Kontrolü", "A Security Preflight for Web Projects", "Sicherheits-Vorprüfung für Webprojekte", "Web 项目安全预检"), excerpt: l("CSP, SRI, checksum, HTTP davranışı ve gizli bilgi riskini yayın öncesi açıklanabilir kontrollerle tarayın.", "Review CSP, SRI, checksums, HTTP behavior, and secret exposure with explainable pre-release checks.", "CSP, SRI, Prüfsummen, HTTP-Verhalten und Geheimnisse vor Release nachvollziehbar prüfen.", "在发布前以可解释方式检查 CSP、SRI、校验和、HTTP 行为和机密泄露。"), category: l("Kod güvenliği", "Code security", "Codesicherheit", "代码安全") },
];

const workedCases: Record<string,ArticleSection> = {
  "sunucusuz-topluluk-guvenli-paylasim": {
    heading: "Was verrät ein zugeschnittenes Bildschirmfoto?",
    paragraphs: ["Ein Leser möchte zeigen, dass eine Tabelle die erste Null einer Postleitzahl verschluckt. Der Ausschnitt enthält nur zwei Zellen. Über der Tabelle ist aber noch der Name der Kundendatei zu sehen. Auch der Avatar in der Ecke würde das Arbeitskonto verraten.", "Für eine nachvollziehbare Frage reicht eine neu angelegte Datei. Schreiben Sie 00123 in die erste Spalte und 123 in die zweite, geben Sie den beiden Spalten die Namen Eingabe und Anzeige. Kopieren Sie diese zwei Zeilen als Text in den Entwurf. So können andere den Fehler nachstellen, ohne eine Datei zu öffnen. Prüfen Sie vor dem Senden auch den gewählten Profilnamen. Ein späteres Löschen des Entwurfs holt bereits verteilte Kopien nicht zurück."]
  },
  "resmi-gundem-kaynaklarini-dogrulama": {
    heading: "Eine Ankündigung ist noch kein Starttermin",
    paragraphs: ["Angenommen, die Überschrift vom Montag meldet eine neue Exportfunktion. Im verlinkten Änderungsprotokoll steht dagegen, dass die Verteilung am Mittwoch in der Testversion beginnt. Eine Person mit der stabilen Version findet am Freitag keinen neuen Menüpunkt. Alle drei Beobachtungen können gleichzeitig stimmen.", "Notieren Sie den genauen Namen der Ausgabe, die Versionsnummer und den Satz zum Beginn der Verteilung. Vergleichen Sie die Nummer mit der Anzeige in den Einstellungen. Wenn nur ein Testkanal genannt ist, lautet die belastbare Aussage zunächst, dass der Test begonnen hat. Einen Termin für alle Nutzer lässt die Quelle offen.", "Auch das Datum unter einer Meldung kann täuschen. Ein korrigierter Tippfehler ändert unter Umständen den Zeitstempel der Seite, aber weder die Versionsnummer noch den Kreis der Empfänger. Führen Sie Datum der Ankündigung und Datum der tatsächlichen Freigabe getrennt."]
  },
  "gunluk-hesaplamalari-e-tablo-olmadan": {
    heading: "Wem gehört der letzte Cent?",
    paragraphs: ["Eine Rechnung über 47,50 Euro soll einschließlich 4,50 Euro Trinkgeld auf drei Personen verteilt werden. Der Gesamtbetrag ist 52 Euro. Wer jeden Anteil einzeln auf 17,33 Euro rundet, kommt beim Addieren nur auf 51,99 Euro.", "Rechnen Sie für die Aufteilung in Cent. Bei 5200 geteilt durch drei bleiben nach drei Anteilen zu 1733 genau ein Cent übrig. Zwei Personen zahlen also 17,33 Euro und eine zahlt 17,34 Euro. Hat jemand bereits angezahlt, ziehen Sie die Anzahlung erst von dessen persönlichem Anteil ab."]
  },
  "web-projesi-guvenlik-on-kontrolu": {
    heading: "Was zeigt eine Vorschau außerhalb des eigenen Kontos?",
    paragraphs: ["Eine Vereinsseite zeigt im angemeldeten Browser einen Entwurf mit Bild und PDF. Vor dem Versand des Links öffnet die Redaktion ein privates Fenster ohne Anmeldung. Die Entwurfsseite verlangt wie erwartet eine Anmeldung. Die direkt verlinkte PDF lässt sich dort allerdings noch öffnen.", "Üben Sie diesen Vergleich ausschließlich an Ihrer eigenen Vorschau mit einer eigens dafür angelegten harmlosen Testdatei. Notieren Sie das erwartete Publikum für Seite und Anhang getrennt. Bleibt der Anhang trotz vorgesehener Beschränkung öffentlich, stellen Sie die Freigabe zurück. Lassen Sie die zuständige Person die Zugriffsrechte des Dateispeichers prüfen. Ein ausgeblendeter Downloadknopf allein ändert diese Rechte nicht."]
  }
};

function sections(locale: Locale, guide: Guide): ArticleSection[] {
  return [
    ...(locale === "de" && workedCases[guide.slug] ? [workedCases[guide.slug]] : []),
    ...(guide.slug === "liste-csv-json-cihazda-temizleme" ? [dataCleaningExample[locale]] : []),
    ...(chapters[guide.slug] ?? []).map(chapter => {
      const [heading,...paragraphs] = chapter[locale];
      return { heading, paragraphs };
    }),
  ];
}

function summary(guide: Guide, locale: Locale) {
  return chapters[guide.slug]?.[0][locale][1] ?? guide.excerpt[locale];
}

export const essentialPosts: Post[] = guides.map((guide) => ({ slug: guide.slug, relatedTools: guide.relatedTools, date: "2026-07-28", updated: "2026-12-18", readTime: { tr: "4 dk", en: "4 min" }, title: { tr: guide.title.tr, en: guide.title.en }, excerpt: { tr: guide.excerpt.tr, en: guide.excerpt.en }, description: { tr: summary(guide, "tr"), en: summary(guide, "en") }, category: { tr: guide.category.tr, en: guide.category.en }, visualSuggestion: { tr: "Girdi, cihaz içi işlem, doğrulama ve kontrollü teslimi gösteren sade akış.", en: "A clear flow from input through on-device processing, verification, and controlled handoff." }, sections: { tr: sections("tr", guide), en: sections("en", guide) } })).map(withEverydayPost);

export const essentialLocalizedGuides: LocalizedGuide[] = guides.map((guide) => ({ slug: guide.slug, relatedTools: guide.relatedTools, date: "2026-07-28", updated: "2026-12-18", copy: { de: { title: guide.title.de, excerpt: guide.excerpt.de, description: summary(guide, "de"), category: guide.category.de, readTime: "4 Min.", sections: sections("de", guide) }, zh: { title: guide.title.zh, excerpt: guide.excerpt.zh, description: summary(guide, "zh"), category: guide.category.zh, readTime: "约 4 分钟", sections: sections("zh", guide) } } })).map(withEverydayLocalized);

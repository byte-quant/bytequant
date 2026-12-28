import { agentShortcuts } from "../lib/agent-shortcuts";
import { AppChrome } from "./AppChrome";
import { AnswerTarget } from "./AnswerTarget";
import { SiteHeader } from "./SiteHeader";
import { LineIcon } from "./LineIcon";
import Link from "next/link";
import type { ReactNode } from "react";
import { copy, locales, organizationId, pageLanguageHrefs, pathFor, siteUrl, websiteId, type Locale } from "../lib/site";
import { ConsentManager, PrivacySettingsButton } from "./ConsentManager";
import { ThemeToggle } from "./ThemeToggle";
import { BrandLogo } from "./BrandLogo";
import { LazyCommandPalette } from "./LazyCommandPalette";
import { referencePath } from "../lib/references";
import { publicTools as tools } from "../lib/tools";
import { SchemaScript } from "./SchemaScript";
import { PwaInstall } from "./PwaInstall";
import { AmbientScene } from "./AmbientScene";

const localeNames = { tr: "Türkçe", en: "English", de: "Deutsch", zh: "简体中文" } as const;

export function SiteShell({ children, locale, alternateHref, languageHrefs, includeGlobalSchema = false }: { children: ReactNode; locale: Locale; alternateHref: string; languageHrefs?: Record<Locale, string>; includeGlobalSchema?: boolean }) {
  const t = copy[locale];
  const localized = (tr: string, en: string, de: string, zh: string) => ({ tr, en, de, zh })[locale];
  const hrefs = languageHrefs ?? {
    ...pageLanguageHrefs("home"),
    ...(locale === "tr" ? { en: alternateHref } : locale === "en" ? { tr: alternateHref } : {}),
  };
  const current = (key: Parameters<typeof pathFor>[1]) =>
    languageHrefs?.[locale]?.replace(/\/$/, "") === pathFor(locale, key).replace(/\/$/, "") ? "page" : undefined;
  const {href:studioHref,title:studioTitle}=agentShortcuts(locale).studio;
  const globalSchema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": organizationId, name: "ByteQuant", url: `${siteUrl}/`, logo: { "@type": "ImageObject", url: `${siteUrl}/favicon.png`, width: 512, height: 512 }, email: "bytequant@yahoo.com", description: "Practical technology and data literacy guides, sourced updates, community discussion, and supporting browser tools.", foundingDate: "2026", knowsLanguage: ["tr", "en", "de", "zh-CN"], knowsAbout: ["browser privacy", "local data processing", "developer tools", "document conversion", "prompt engineering"], contactPoint: { "@type": "ContactPoint", email: "bytequant@yahoo.com", contactType: "customer support and corrections", availableLanguage: ["Turkish", "English", "German", "Simplified Chinese"] }, ethicsPolicy: `${siteUrl}/gizlilik-politikasi/`, publishingPrinciples: `${siteUrl}/yayin-ilkeleri/`, sameAs: ["https://github.com/byte-quant/bytequant", "https://x.com/byte_quant", "https://www.instagram.com/byte.quant"] },
      { "@type": "WebSite", "@id": websiteId, name: "ByteQuant", alternateName: ["Teknoloji ve veri rehberleri", "Technology and data guides", "Technik- und Datenratgeber", "技术与数据指南"], url: `${siteUrl}/`, inLanguage: ["tr-TR", "en-US", "de-DE", "zh-CN"], publisher: { "@id": organizationId }, copyrightYear: 2026, license: "https://github.com/byte-quant/bytequant/blob/main/LICENSE", accessibilityFeature: ["highContrastDisplay", "keyboardNavigation", "structuralNavigation", "alternativeText"] },
    ],
  };
  return (
    <div className="site-shell experience-v2 experience-v3 desk">
      {/* Keep basic navigation and text usable even if an edge returns an empty stylesheet.
          Unlayered application CSS wins whenever it is available. */}
      <style>{`@layer shellFallback {
        body{margin:0;color:#212035;background:#fff;font:1rem/1.55 system-ui,sans-serif}
        .container{width:min(1120px,92%);margin-inline:auto}
        .header-inner,.main-nav,.header-actions,.brand,.desk-links,.tool-answer-card nav{display:flex;align-items:center;gap:1rem}.desk-links,.tool-answer-card nav{flex-wrap:wrap}
        .site-header{border-bottom:1px solid #ddd}
        .header-inner{justify-content:space-between}
        .mobile-menu{display:none}.skip-link:not(:focus){position:absolute;left:-9999px}main>canvas{position:absolute;width:0;height:0}
        .desk-lead,.tool-answer-card,.tool-editorial-review,.desk-quick{padding-block:1rem}
        .desk-quick,.case-reading,.tool-card,.desk-category{border:1px solid #dad9ea;border-radius:1rem;padding:1rem;margin-block:1rem}
        .desk main :where(p,h1,h2,h3,pre,code){overflow-wrap:anywhere}
        textarea,input,select,button,img{max-width:100%;box-sizing:border-box}
        textarea,button,input,select{font:inherit}
        @media(max-width:850px){.main-nav{display:none}.mobile-menu{display:block}.mobile-menu-panel a{display:block;padding:.5rem}}
      }`}</style>
      {includeGlobalSchema ? <SchemaScript data={globalSchema} /> : null}
      <a className="skip-link" href="#main-content">{localized("İçeriğe geç", "Skip to content", "Zum Inhalt", "跳到内容")}</a>
      <AnswerTarget />
      {!current("agent") && <SiteHeader>
        <div className="container header-inner">
          <Link prefetch={false} className="brand" href={pathFor(locale, "home")} aria-current={current("home")} aria-label={`${t.brand} ${t.nav.home}`}>
            <BrandLogo />
            <span><strong>{t.brand}</strong><small>{t.descriptor}</small></span>
          </Link>
          <nav className="main-nav" aria-label={localized("Ana menü", "Main navigation", "Hauptnavigation", "主导航") }>
            <Link prefetch={false} className="nav-product-link" href={pathFor(locale, "blog")} aria-current={current("blog")}><b>{t.nav.blog}</b></Link>
            <Link prefetch={false} className="nav-product-link" href={pathFor(locale, "news")} aria-current={current("news")}><b>{localized("Gündem", "Updates", "Aktuell", "动态")}</b></Link>
            <Link prefetch={false} className="nav-product-link" href={pathFor(locale, "community")} aria-current={current("community")}><b>{localized("Topluluk", "Community", "Community", "社区")}</b></Link>
            <Link prefetch={false} className="nav-product-link" href={pathFor(locale, "tools")} aria-current={current("tools")}><b>{t.nav.tools}</b></Link>
            <Link prefetch={false} className="nav-product-link" href={pathFor(locale, "agent")} aria-current={current("agent")}><b className="nav-ai-mark"><LineIcon name="spark"/>{localized("Ajan","AI","KI","AI")}</b></Link>
            <Link prefetch={false} className="nav-product-link" href={pathFor(locale, "workstation")} aria-current={current("workstation")}><b>{localized("Akışlar", "Flows", "Abläufe", "工作流")}</b></Link>
            <details className="nav-more-menu" name="site-menu"><summary>{localized("Diğer", "More", "Mehr", "更多")}</summary><div><a href={studioHref}><span><LineIcon name="studio"/></span><b>{studioTitle}</b></a><LazyCommandPalette locale={locale} /><PwaInstall locale={locale} compact /><Link prefetch={false} href={pathFor(locale, "about")}><span><i aria-hidden="true" className="link-arrow" /></span><b>{t.nav.about}</b></Link><Link prefetch={false} href={pathFor(locale, "standards")}><span>✓</span><b>{localized("Yayın ilkeleri", "Publishing standards", "Publikationsstandards", "发布标准")}</b></Link><Link prefetch={false} href={pathFor(locale, "faq")}><span>?</span><b>{t.nav.faq}</b></Link></div></details>
          </nav>
          <div className="header-actions">

            <details className="language-menu" name="site-menu"><summary aria-label={localized("Dili değiştir", "Change language", "Sprache ändern", "切换语言")}><span className="language-menu-code" aria-hidden="true">{locale.toUpperCase()}</span><span className="language-menu-label">{localeNames[locale]}</span><span className="language-menu-chevron" aria-hidden="true">⌄</span></summary><div>{locales.map((item) => <Link prefetch={false} key={item} className={item === locale ? "active" : ""} aria-current={item === locale ? "true" : undefined} href={hrefs[item]} hrefLang={item} lang={item === "zh" ? "zh-CN" : item}><span>{localeNames[item]}</span><small>{item === "zh" ? "ZH-CN" : item.toUpperCase()}</small>{item === locale ? <b aria-hidden="true">✓</b> : null}</Link>)}</div></details>
            <ThemeToggle locale={locale} />
            <details className="mobile-menu" name="site-menu">
              <summary aria-label={localized("Mobil menü", "Mobile menu", "Mobiles Menü", "移动菜单")}><span className="mobile-menu-open-icon" aria-hidden="true">☰</span><span className="mobile-menu-close-icon" aria-hidden="true">×</span></summary>
              <div className="mobile-menu-panel">
                <div className="mobile-menu-heading"><strong>{localized("Nereden başlamak istersiniz?", "Where would you like to start?", "Wo möchten Sie beginnen?", "您想从哪里开始？")}</strong><span>{localized("Bir bölüm seçin veya Ajan’a sorun.", "Read a guide, explore updates, or discuss a question.", "Ratgeber lesen, Meldungen einordnen oder Fragen diskutieren.", "阅读指南、探索动态或讨论问题。")}</span></div>
                <div className="mobile-menu-product-grid">
                  <Link prefetch={false} className="agent-nav-link" href={pathFor(locale,"agent")}><b><LineIcon name="spark"/></b><span><strong>ByteQuant AI</strong><small>{localized("Sor, araştır veya tasarla","Ask, research or design","Fragen, recherchieren, gestalten","提问、研究或设计")}</small></span></Link>
                  <Link prefetch={false} className="mobile-menu-primary" href={pathFor(locale, "blog")} aria-current={current("blog")}><b><LineIcon name="book" /></b><span><strong>{t.nav.blog}</strong><small>{localized("Örneklerle öğrenin", "Learn with examples", "An Beispielen lernen", "通过实例学习")}</small></span></Link>
                  <Link prefetch={false} href={pathFor(locale, "news")} aria-current={current("news")}><b><LineIcon name="news" /></b><span><strong>{localized("Gündem", "Updates", "Aktuell", "动态")}</strong><small>{localized("Asıl kaynağı keşfedin", "Explore original sources", "Originalquellen entdecken", "探索原始来源")}</small></span></Link>
                  <Link prefetch={false} href={pathFor(locale, "community")} aria-current={current("community")}><b><LineIcon name="chat" /></b><span><strong>{localized("Topluluk", "Community", "Community", "社区")}</strong><small>{localized("Sorun, tartışın, öğrenin", "Ask, discuss, learn", "Fragen, diskutieren, lernen", "提问、讨论、学习")}</small></span></Link>
                </div>
                <div className="mobile-menu-section"><strong>{localized("Yardımcı araçlar", "Supporting tools", "Hilfreiche Werkzeuge", "辅助工具")}</strong></div>
                <div className="mobile-menu-product-grid">
                  <Link prefetch={false} href={pathFor(locale, "tools")} aria-current={current("tools")}><b><LineIcon name="tools" /></b><span><strong>{t.nav.tools}</strong><small>{tools.length} · {localized("hemen kullan", "use now", "sofort nutzen", "立即使用")}</small></span></Link>
                  <a href={studioHref}><b><LineIcon name="studio"/></b><span><strong>{studioTitle}</strong><small>{localized("Afiş, hikâye ve kapak","Posters, stories and covers","Plakate, Storys und Titelbilder","海报、故事和封面")}</small></span></a>
                  <Link prefetch={false} className="workstation-nav-link" href={pathFor(locale, "workstation")} aria-current={current("workstation")}><b><LineIcon name="flow" /></b><span><strong>{localized("Görsel akışlar", "Visual flows", "Visuelle Abläufe", "可视化工作流")}</strong><small>{localized("Birden fazla aracı sırayla kullan", "Run several tools in order", "Mehrere Werkzeuge nacheinander nutzen", "按顺序使用多个工具")}</small></span></Link>
                </div>
                <div className="mobile-menu-section"><strong>{localized("Keşfet", "Explore", "Entdecken", "探索")}</strong><div><Link prefetch={false} href={pathFor(locale, "about")}>{t.nav.about}</Link><Link prefetch={false} href={pathFor(locale, "standards")}>✓ {localized("Yayın ilkeleri", "Publishing standards", "Publikationsstandards", "发布标准")}</Link><Link prefetch={false} href={pathFor(locale, "faq")}>? {t.nav.faq}</Link><Link prefetch={false} href={pathFor(locale, "contact")}>@ {t.nav.contact}</Link></div></div>
                <div className="mobile-menu-section mobile-language-section"><strong>{localized("Dil", "Language", "Sprache", "语言")}</strong><div>{locales.map((item) => <Link prefetch={false} key={item} className={item === locale ? "active" : ""} aria-current={item === locale ? "true" : undefined} href={hrefs[item]} hrefLang={item} lang={item === "zh" ? "zh-CN" : item}><span>{localeNames[item]}</span><small>{item === locale ? "✓" : item.toUpperCase()}</small></Link>)}</div></div>
                <div className="mobile-install-row"><PwaInstall locale={locale} compact /><small>{localized("Tarayıcınız destekliyorsa ana ekrana eklenir.", "Adds to your home screen when supported.", "Wird bei Unterstützung zum Startbildschirm hinzugefügt.", "浏览器支持时可添加到主屏幕。")}</small></div>
              </div>
            </details>
          </div>
        </div>
      </SiteHeader>}
      <main id="main-content" tabIndex={-1}><AmbientScene />{children}</main>
      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-intro">
            <div className="brand footer-brand"><BrandLogo /><span><strong>ByteQuant</strong><small>{t.descriptor}</small></span></div>
            <p>{localized("Teknolojiyi rehberlerle anlayın, gündemi kaynaklarıyla takip edin ve sorularınızı toplulukla tartışın. Yardımcı araçlarla öğrendiklerinizi deneyin.", "Understand technology through guides, follow updates to their sources, and discuss questions with the community. Use supporting tools to put learning into practice.", "Technik mit Ratgebern verstehen, Meldungen an der Quelle verfolgen und Fragen gemeinsam diskutieren. Werkzeuge helfen beim Ausprobieren.", "通过指南理解技术，追溯动态来源，在社区讨论疑问，并用辅助工具实践所学。")}</p>
            <span className="privacy-pill"><span aria-hidden="true">●</span> {localized("Araç girdileri tarayıcıda işlenir", "Tools process input in your browser", "Werkzeuge verarbeiten Eingaben im Browser", "工具输入在浏览器内处理")}</span>
            <div className="footer-install"><PwaInstall locale={locale} compact /><AppChrome locale={locale} /></div>
          </div>
          <div><h2>{localized("Keşfet", "Explore", "Entdecken", "探索")}</h2><Link prefetch={false} href={pathFor(locale, "blog")}>{t.nav.blog}</Link><Link prefetch={false} href={pathFor(locale, "news")}>{localized("Gündem", "Updates", "Aktuell", "动态")}</Link><Link prefetch={false} href={pathFor(locale, "community")}>{localized("Topluluk", "Community", "Community", "社区")}</Link><Link prefetch={false} href={pathFor(locale, "tools")}>{t.nav.tools}</Link><Link prefetch={false} href={pathFor(locale, "agent")}>ByteQuant AI</Link><Link prefetch={false} href={pathFor(locale, "workstation")}>{localized("İş İstasyonu", "Workstation", "Workstation", "工作站")}</Link><Link prefetch={false} href={referencePath(locale, "regex-cheat-sheet")}>{localized("Regex hızlı başvuru", "Regex cheat sheet", "Regex-Kurzreferenz", "正则表达式速查表")}</Link><Link prefetch={false} href={referencePath(locale, "cron-cheat-sheet")}>{localized("Cron hızlı başvuru", "Cron cheat sheet", "Cron-Kurzreferenz", "Cron 速查表")}</Link><Link prefetch={false} href={pathFor(locale, "faq")}>{t.nav.faq}</Link></div>
          <div><h2>{localized("Kurumsal", "Company", "Unternehmen", "公司信息")}</h2><Link prefetch={false} href={pathFor(locale, "about")}>{t.nav.about}</Link><Link prefetch={false} href={pathFor(locale, "standards")}>{localized("Yayıncılık ve güven standartları", "Publishing and trust standards", "Publikations- und Vertrauensstandards", "发布与信任标准")}</Link><Link prefetch={false} href={pathFor(locale, "contact")}>{t.nav.contact}</Link><Link prefetch={false} href={pathFor(locale, "privacy")}>{localized("Gizlilik politikası", "Privacy policy", "Datenschutz", "隐私政策")}</Link><Link prefetch={false} href={pathFor(locale, "cookies")}>{localized("Çerez ve yerel depolama", "Cookies & local storage", "Cookies & lokaler Speicher", "Cookie 与本地存储")}</Link><PrivacySettingsButton locale={locale} /><Link prefetch={false} href={pathFor(locale, "terms")}>{localized("Kullanım koşulları", "Terms of use", "Nutzungsbedingungen", "使用条款")}</Link>
            <a href="/ads.txt" type="text/plain">{localized("Yetkili reklam satıcıları", "Authorized ad sellers", "Autorisierte Anzeigenverkäufer", "授权广告销售商")} (ads.txt)</a>
          </div>
          <div><h2>{localized("Sosyal", "Social", "Social Media", "社交媒体")}</h2><a href="https://github.com/byte-quant/bytequant" rel="me noopener noreferrer">GitHub · byte-quant</a><a href="https://x.com/byte_quant" rel="me noopener noreferrer">X · @byte_quant</a><a href="https://www.instagram.com/byte.quant" rel="me noopener noreferrer">Instagram · @byte.quant</a><a href="mailto:bytequant@yahoo.com">bytequant@yahoo.com</a></div>
        </div>
        <div className="container footer-bottom"><a className="return-to-start" href="#main-content">{localized("Başa dön", "Back to top", "Nach oben", "返回顶部")} ↑</a><span>© 2026 ByteQuant. {localized("Tüm hakları saklıdır.", "All rights reserved.", "Alle Rechte vorbehalten.", "保留所有权利。")}</span><span>{localized("Ücretsiz araçlar · Açıkça etiketli reklamlarla desteklenir", "Free tools · Supported by clearly labelled advertising", "Kostenlose Werkzeuge · Unterstützt durch klar gekennzeichnete Werbung", "免费工具 · 由明确标注的广告支持")}</span></div>
      </footer>
      <ConsentManager locale={locale} />
    </div>
  );
}

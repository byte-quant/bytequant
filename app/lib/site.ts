import type { Metadata } from "next";
import { BYTEQUANT_CANONICAL_ORIGIN } from "./brand-integrity";

export const locales = ["tr", "en", "de", "zh"] as const;
export type Locale = (typeof locales)[number];

export const siteUrl = BYTEQUANT_CANONICAL_ORIGIN;
export const contactEmail = "bytequant@yahoo.com";
export const organizationId = `${siteUrl}/#organization`;
export const websiteId = `${siteUrl}/#website`;
export const ogImageUrl = `${siteUrl}/og.png`;

export const copy = {
  tr: {
    brand: "ByteQuant",
    descriptor: "Veri ve teknoloji atölyesi",
    nav: {
      home: "Ana sayfa",
      tools: "Araçlar",
      blog: "Rehberler",
      about: "Hakkımızda",
      faq: "SSS",
      contact: "İletişim",
    },
    toolCta: "Aracı aç",
    allTools: "Tüm araçları keşfet",
    blogCta: "Rehberleri oku",
    free: "Ücretsiz · Üyelik yok · Veriler cihazınızda",
    adLabel: "Reklam alanı",
    language: "English",
  },
  en: {
    brand: "ByteQuant",
    descriptor: "Data & technology lab",
    nav: {
      home: "Home",
      tools: "Tools",
      blog: "Guides",
      about: "About",
      faq: "FAQ",
      contact: "Contact",
    },
    toolCta: "Open tool",
    allTools: "Explore all tools",
    blogCta: "Read the guides",
    free: "Free · No account · Data stays on your device",
    adLabel: "Advertisement",
    language: "Türkçe",
  },
  de: {
    brand: "ByteQuant",
    descriptor: "Daten- und Techniklabor",
    nav: {
      home: "Startseite",
      tools: "Werkzeuge",
      blog: "Ratgeber",
      about: "Über uns",
      faq: "FAQ",
      contact: "Kontakt",
    },
    toolCta: "Werkzeug öffnen",
    allTools: "Alle Werkzeuge entdecken",
    blogCta: "Ratgeber lesen",
    free: "Kostenlos · Kein Konto · Daten bleiben auf Ihrem Gerät",
    adLabel: "Werbefläche",
    language: "Sprache",
  },
  zh: {
    brand: "ByteQuant",
    descriptor: "数据与技术实验室",
    nav: {
      home: "首页",
      tools: "工具",
      blog: "指南",
      about: "关于我们",
      faq: "常见问题",
      contact: "联系",
    },
    toolCta: "打开工具",
    allTools: "浏览全部工具",
    blogCta: "阅读指南",
    free: "免费 · 无需账户 · 数据保留在您的设备上",
    adLabel: "广告位",
    language: "语言",
  },
} as const;

export type SitePageKey = "home" | "tools" | "agent" | "workstation" | "community" | "news" | "blog" | "about" | "standards" | "privacy" | "cookies" | "terms" | "contact" | "faq";

export function pathFor(locale: Locale, key: SitePageKey) {
  const routes = {
    tr: { home: "/", tools: "/araclar", agent: "/ajan", workstation: "/is-istasyonu", community: "/topluluk", news: "/guncel", blog: "/blog", about: "/hakkimizda", standards: "/yayin-ilkeleri", privacy: "/gizlilik-politikasi", cookies: "/cerez-politikasi", terms: "/kullanim-kosullari", contact: "/iletisim", faq: "/sss" },
    en: { home: "/en", tools: "/en/tools", agent: "/en/agent", workstation: "/en/workstation", community: "/en/community", news: "/en/updates", blog: "/en/blog", about: "/en/about", standards: "/en/publishing-standards", privacy: "/en/privacy", cookies: "/en/cookies", terms: "/en/terms", contact: "/en/contact", faq: "/en/faq" },
    de: { home: "/de", tools: "/de/tools", agent: "/de/agent", workstation: "/de/workstation", community: "/de/community", news: "/de/updates", blog: "/de/blog", about: "/de/about", standards: "/de/publishing-standards", privacy: "/de/privacy", cookies: "/de/cookies", terms: "/de/terms", contact: "/de/contact", faq: "/de/faq" },
    zh: { home: "/zh", tools: "/zh/tools", agent: "/zh/agent", workstation: "/zh/workstation", community: "/zh/community", news: "/zh/updates", blog: "/zh/blog", about: "/zh/about", standards: "/zh/publishing-standards", privacy: "/zh/privacy", cookies: "/zh/cookies", terms: "/zh/terms", contact: "/zh/contact", faq: "/zh/faq" },
  } as const;
  return routes[locale][key];
}

export function toolPath(locale: Locale, slug: string) {
  return locale === "tr" ? `/araclar/${slug}` : `/${locale}/tools/${slug}`;
}

export function postPath(locale: Locale, slug: string) {
  return locale === "tr" ? `/blog/${slug}` : `/${locale}/blog/${slug}`;
}

export function pageLanguageHrefs(key: SitePageKey): Record<Locale, string> {
  return { tr: pathFor("tr", key), en: pathFor("en", key), de: pathFor("de", key), zh: pathFor("zh", key) };
}

export function postLanguageHrefs(slug: string, fullyLocalized: boolean): Record<Locale, string> {
  if (fullyLocalized) {
    return { tr: postPath("tr", slug), en: postPath("en", slug), de: postPath("de", slug), zh: postPath("zh", slug) };
  }
  return {
    tr: postPath("tr", slug),
    en: postPath("en", slug),
    de: pathFor("de", "blog"),
    zh: pathFor("zh", "blog"),
  };
}

export function languageTag(locale: Locale) {
  return { tr: "tr-TR", en: "en-US", de: "de-DE", zh: "zh-CN" }[locale];
}

export function schemaDate(date: string) {
  return `${date}T09:00:00+03:00`;
}

export function absoluteUrl(path: string) {
  const pathname = path.split(/[?#]/, 1)[0] || "/";
  const isFilePath = /\/[^/]+\.[a-z0-9]+$/i.test(pathname);
  const finalPath = pathname === "/" || pathname.endsWith("/") || isFilePath ? pathname : `${pathname}/`;
  return `${siteUrl}${finalPath}`;
}

export function localizedLanguageUrls(trPath: string, enPath: string) {
  if (/^\/en\/blog\//.test(enPath)) return bilingualLanguageUrls(trPath, enPath);
  return fourLanguageUrls(trPath, enPath);
}

// Only use after confirming that all four destinations are published.
export function fourLanguageUrls(trPath: string, enPath: string) {
  const trUrl = absoluteUrl(trPath);
  const enUrl = absoluteUrl(enPath);
  const deUrl = absoluteUrl(localizedPath("de", trPath, enPath));
  const zhUrl = absoluteUrl(localizedPath("zh", trPath, enPath));
  return {
    tr: trUrl,
    "tr-TR": trUrl,
    en: enUrl,
    "en-US": enUrl,
    de: deUrl,
    "de-DE": deUrl,
    zh: zhUrl,
    "zh-CN": zhUrl,
    "x-default": enUrl,
  };
}

export function bilingualLanguageUrls(trPath: string, enPath: string) {
  const trUrl = absoluteUrl(trPath);
  const enUrl = absoluteUrl(enPath);
  return { tr: trUrl, "tr-TR": trUrl, en: enUrl, "en-US": enUrl, "x-default": enUrl };
}

export function bilingualAlternates(locale: "tr" | "en", trPath: string, enPath: string) {
  return { canonical: absoluteUrl(locale === "tr" ? trPath : enPath), languages: bilingualLanguageUrls(trPath, enPath) };
}

export function localizedPath(locale: Locale, trPath: string, enPath: string) {
  if (locale === "tr") return trPath;
  if (locale === "en") return enPath;
  const [pathname, hash = ""] = enPath.split("#", 2);
  const localized = pathname === "/en" ? `/${locale}` : pathname.replace(/^\/en(?=\/)/, `/${locale}`);
  return hash ? `${localized}#${hash}` : localized;
}

/**
 * Keeps canonical and hreflang declarations identical across every localized
 * route. Generic language entries serve global speakers, regional aliases
 * preserve the established Turkey/US signals, and x-default points to the
 * global English fallback for languages ByteQuant does not yet translate.
 */
export function localizedAlternates(locale: Locale, trPath: string, enPath: string) {
  return {
    canonical: absoluteUrl(localizedPath(locale, trPath, enPath)),
    languages: localizedLanguageUrls(trPath, enPath),
  };
}

export function localizedSocialMetadata(locale: Locale, title: string, description: string, path: string): Pick<Metadata, "openGraph" | "twitter"> {
  const fullTitle = title.includes("ByteQuant") ? title : `ByteQuant · ${title}`;
  return {
    openGraph: {
      type: "website",
      siteName: "ByteQuant",
      locale: { tr: "tr_TR", en: "en_US", de: "de_DE", zh: "zh_CN" }[locale],
      alternateLocale: locales.filter((item) => item !== locale).map((item) => ({ tr: "tr_TR", en: "en_US", de: "de_DE", zh: "zh_CN" })[item]),
      url: absoluteUrl(path),
      title: fullTitle,
      description,
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: fullTitle }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [ogImageUrl] },
  };
}

import { guideTopics } from "../lib/guide-topics";
import Link from "next/link";
import { posts } from "../lib/posts";
import { absoluteUrl, languageTag, pathFor, postPath, websiteId } from "../lib/site";
import { SchemaScript } from "./SchemaScript";
import { SiteShell } from "./SiteShell";
import { localizedGuides } from "../lib/localized-guides";
import { GuideExplorer, type GuideExplorerItem } from "./GuideExplorer";

export function LocalizedBlogIndex({ locale }: { locale: "de" | "zh" }) {
  const isDe = locale === "de";
  const url = absoluteUrl(pathFor(locale, "blog"));
  const ordered = posts.map((post, index) => ({ post, index })).sort((a, b) => b.post.date.localeCompare(a.post.date) || b.index - a.index).map(({ post }) => post);
  const englishOnly = ordered.filter((post) => !localizedGuides.some((guide) => guide.slug === post.slug));
  const format = new Intl.DateTimeFormat(languageTag(locale), { dateStyle: "medium", timeZone: "UTC" });
  const explorerItems: GuideExplorerItem[] = [
    ...[...localizedGuides].sort((a, b) => b.date.localeCompare(a.date)).map((guide) => ({
      slug: guide.slug,
      topics: guideTopics(guide, locale),
      date: guide.date,
      formattedDate: format.format(new Date(guide.date)),
      title: guide.copy[locale].title,
      excerpt: guide.copy[locale].excerpt,
      category: guide.copy[locale].category,
      readTime: guide.copy[locale].readTime,
      href: postPath(locale, guide.slug),
      kind: "localized" as const,
      languageLabel: isDe ? "DE" : "简中",
    })),
    ...englishOnly.map((post) => ({
      slug: post.slug,
      topics: guideTopics(post, locale),
      date: post.date,
      formattedDate: format.format(new Date(post.date)),
      title: post.title.en,
      excerpt: post.excerpt.en,
      category: post.category.en,
      readTime: post.readTime.en,
      href: postPath("en", post.slug),
      hrefLang: "en",
      kind: "english" as const,
      languageLabel: "EN",
    })),
  ];
  const schema = [{ "@context": "https://schema.org", "@type": "CollectionPage", "@id": url + "#page", name: isDe ? "ByteQuant Ratgeber" : "ByteQuant 指南", description: isDe ? "Redaktionell lokalisierte und klar gekennzeichnete englische Ratgeber zu Browser-Werkzeugen, Datenschutz und Sicherheit." : "关于浏览器工具、隐私与安全的编辑本地化指南及清晰标注的英文资料。", url, inLanguage: languageTag(locale), isPartOf: { "@id": websiteId }, mainEntity: { "@type": "ItemList", numberOfItems: explorerItems.length, itemListElement: explorerItems.map((item, index) => ({ "@type": "ListItem", position: index + 1, url: absoluteUrl(item.href), name: item.title })) } }, { "@context": "https://schema.org", "@type": "BreadcrumbList", "@id": `${url}#breadcrumb`, itemListElement: [{ "@type": "ListItem", position: 1, name: isDe ? "Startseite" : "首页", item: absoluteUrl(pathFor(locale, "home")) }, { "@type": "ListItem", position: 2, name: isDe ? "Ratgeber" : "指南", item: url }] }];
  return (
    <SiteShell locale={locale} alternateHref="/en/blog" languageHrefs={{ tr: "/blog", en: "/en/blog", de: "/de/blog", zh: "/zh/blog" }}>
      <SchemaScript data={schema} />
      <section className="page-hero editorial-hero"><div className="container"><nav className="breadcrumbs" aria-label={isDe ? "Brotkrumen" : "面包屑导航"}><Link href={pathFor(locale, "home")}>{isDe ? "Startseite" : "首页"}</Link><span aria-hidden="true">/</span><span aria-current="page">{isDe ? "Ratgeber" : "指南"}</span></nav><span className="eyebrow"><i />{isDe ? "Methoden, Grenzen und Beispiele" : "方法、限制与实例"}</span><h1>{isDe ? "Daten und Technik verstehen" : "数据与技术指南"}</h1><p>{isDe ? "Prozentwerte einordnen, Datenverluste finden und KI-Antworten prüfen." : "解读百分比、找出转换时丢失的数据，核对 AI 回答。"}</p><div className="blog-proof"><span><strong>{localizedGuides.length}</strong>{isDe ? " redaktionell lokalisierte Ratgeber" : " 篇编辑本地化指南"}</span><span><strong>{englishOnly.length}</strong>{isDe ? " klar markierte englische Originale" : " 篇清晰标注的英文原文"}</span><span><strong>RSS</strong><a className="text-link" href={locale === "de" ? "/de/feed.xml" : "/zh/feed.xml"} aria-label={isDe ? "Ratgeber-RSS-Feed öffnen" : "打开指南 RSS 订阅源"}>{isDe ? "Feed öffnen" : "打开订阅源"} ↗</a></span></div></div></section>
      <section className="section localized-guide-library"><div className="container"><h2 className="sr-only">{isDe ? "DURCHSUCHBARE BIBLIOTHEK" : "可搜索指南库"}</h2><GuideExplorer items={explorerItems} locale={locale} /></div></section>
    </SiteShell>
  );
}

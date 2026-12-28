import { publicRobots } from "../../../lib/content-quality";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocalizedGuidePage } from "../../../components/LocalizedGuidePage";
import { getLocalizedGuide, legacyLocalizedGuideSlugs, localizedGuides } from "../../../lib/localized-guides";
import { absoluteUrl, fourLanguageUrls, ogImageUrl, postPath } from "../../../lib/site";

export const dynamicParams = false;
export function generateStaticParams() { return [...localizedGuides.map((guide) => ({ slug: guide.slug })), ...Object.keys(legacyLocalizedGuideSlugs).map((slug) => ({ slug }))]; }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const guide = getLocalizedGuide(slug); if (!guide) return {};
  const copy = guide.copy.zh; const title = `ByteQuant · ${copy.title}`; const description = copy.description.length >= 45 ? copy.description : `${copy.description} 本指南进一步说明可重复的方法、适用边界、失败条件与核验步骤。`;
  const canonicalSlug = guide.slug;
  return { title: copy.title, description, robots: slug === canonicalSlug ? publicRobots : { index: false, follow: true }, alternates: { canonical: absoluteUrl(postPath("zh", canonicalSlug)), languages: fourLanguageUrls(postPath("tr", canonicalSlug), postPath("en", canonicalSlug)) }, openGraph: { type: "article", siteName: "ByteQuant", locale: "zh_CN", alternateLocale: ["tr_TR", "en_US", "de_DE"], url: absoluteUrl(postPath("zh", canonicalSlug)), title, description, publishedTime: guide.date, modifiedTime: guide.updated ?? guide.date, images: [{ url: ogImageUrl, width: 1200, height: 630, alt: title }] }, twitter: { card: "summary_large_image", title, description, images: [ogImageUrl] } };
}
export default async function ChineseGuide({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const guide = getLocalizedGuide(slug); if (!guide) notFound(); return <LocalizedGuidePage guide={guide} locale="zh" />; }

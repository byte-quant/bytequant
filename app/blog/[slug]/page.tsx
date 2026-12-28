import { publicRobots } from "../../lib/content-quality";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticlePage } from "../../components/ArticlePage";
import { getPost, legacyPostSlugs, posts } from "../../lib/posts";
import { getLocalizedGuide } from "../../lib/localized-guides";
import { absoluteUrl, fourLanguageUrls, localizedAlternates, ogImageUrl, postPath, schemaDate } from "../../lib/site";

export const dynamicParams = false;
export function generateStaticParams() { return [...posts.map((post) => ({ slug: post.slug })), ...Object.keys(legacyPostSlugs).map((slug) => ({ slug }))]; }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { const { slug } = await params; const post = getPost(slug); if (!post) return {}; const canonicalSlug = post.slug; const title = `ByteQuant · ${post.title.tr}`; const localized = Boolean(getLocalizedGuide(canonicalSlug)); const alternates = localized ? { canonical: absoluteUrl(postPath("tr", canonicalSlug)), languages: fourLanguageUrls(postPath("tr", canonicalSlug), postPath("en", canonicalSlug)) } : localizedAlternates("tr", postPath("tr", canonicalSlug), postPath("en", canonicalSlug)); return { title: post.title.tr, description: post.description.tr, keywords: [post.title.tr, post.category.tr, ...post.sections.tr.slice(0, 3).map(section => section.heading)], robots: slug === canonicalSlug ? publicRobots : { index: false, follow: true }, alternates, openGraph: { type: "article", siteName: "ByteQuant", locale: "tr_TR", alternateLocale: localized ? ["en_US", "de_DE", "zh_CN"] : "en_US", url: absoluteUrl(postPath("tr", canonicalSlug)), title, description: post.excerpt.tr, publishedTime: schemaDate(post.date), modifiedTime: schemaDate(post.updated ?? post.date), authors: ["ByteQuant Editorial"], section: post.category.tr, images: [{ url: ogImageUrl, width: 1200, height: 630, alt: title }] }, twitter: { card: "summary_large_image", title, description: post.excerpt.tr, images: [ogImageUrl] } }; }
export default async function TurkishArticle({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const post = getPost(slug); if (!post) notFound(); return <ArticlePage post={post} locale="tr" />; }

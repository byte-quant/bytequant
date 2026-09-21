import type { Metadata } from "next";
import { HomePage } from "../components/HomePage";
import { localizedAlternates, localizedSocialMetadata } from "../lib/site";

const title = "技术指南、动态与社区";
const description = "通过原创实例学习技术与数据素养。探索带来源的动态、实用指南和社区讨论，并使用免费的浏览器辅助工具实践所学。";
export const metadata: Metadata = {
  title: { absolute: `ByteQuant · ${title}` }, description,
  alternates: localizedAlternates("zh", "/", "/en"),
  ...localizedSocialMetadata("zh", title, description, "/zh"),
};
export default function Home() { return <HomePage locale="zh" />; }

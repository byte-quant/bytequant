import { homeTitles } from "../lib/home-content";
import type { Metadata } from "next";
import { HomePage } from "../components/HomePage";
import { localizedAlternates, localizedSocialMetadata } from "../lib/site";

const title = homeTitles.zh;
const description = "合并 PDF、压缩图片或检查 CSV 文件。使用免费浏览器工具，阅读实用指南，了解附有原始来源的科技动态。";
export const metadata: Metadata = {
  title: { absolute: `ByteQuant · ${title}` }, description,
  alternates: localizedAlternates("zh", "/", "/en"),
  ...localizedSocialMetadata("zh", title, description, "/zh"),
};
export default function Home() { return <HomePage locale="zh" />; }

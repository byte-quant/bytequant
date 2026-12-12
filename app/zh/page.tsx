import type { Metadata } from "next";
import { HomePage } from "../components/HomePage";
import { localizedAlternates, localizedSocialMetadata } from "../lib/site";

const title = "技术指南与免费在线工具";
const description = "合并 PDF、压缩图片、比较列表并从会议记录中提取任务。探索实用指南、科技动态和社区讨论。";
export const metadata: Metadata = {
  title: { absolute: `ByteQuant · ${title}` }, description,
  alternates: localizedAlternates("zh", "/", "/en"),
  ...localizedSocialMetadata("zh", title, description, "/zh"),
};
export default function Home() { return <HomePage locale="zh" />; }

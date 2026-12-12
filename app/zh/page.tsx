import type { Metadata } from "next";
import { HomePage } from "../components/HomePage";
import { localizedAlternates, localizedSocialMetadata } from "../lib/site";

const title = "互动数据实验与技术指南";
const description = "通过交互图表检验速度、百分比与平均数的说法。调整数字、分享示例、回溯原始来源，并通过分步指南学习如何解读自己的数据。";
export const metadata: Metadata = {
  title: { absolute: `ByteQuant · ${title}` }, description,
  alternates: localizedAlternates("zh", "/", "/en"),
  ...localizedSocialMetadata("zh", title, description, "/zh"),
};
export default function Home() { return <HomePage locale="zh" />; }

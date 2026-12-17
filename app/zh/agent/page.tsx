import type { Metadata } from "next";
import { AgentPage } from "../../components/AgentPage";
import { localizedAlternates, localizedSocialMetadata, pathFor } from "../../lib/site";
const title = "ByteQuant AI · 私密设备端对话与工具自动化";
const description = "用 ByteQuant AI 计算折扣、比较列表、定位 JSON 错误。通过分步示例在设备上试用快速模式并核对结果。";
export const metadata: Metadata = { title: { absolute: title }, description, alternates: localizedAlternates("zh", pathFor("tr", "agent"), pathFor("en", "agent")), ...localizedSocialMetadata("zh", title, description, pathFor("zh", "agent")) };
export default function Page() { return <AgentPage locale="zh" />; }

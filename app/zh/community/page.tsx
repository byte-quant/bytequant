import type { Metadata } from "next";
import { CommunityPage } from "../../components/CommunityPage";
import { localizedAlternates, localizedSocialMetadata, pathFor } from "../../lib/site";

const title = "ByteQuant 社区 · 工作流、问题与想法";
const description = "起草技术问题，探索工作流，查找待回复的问题。离线浏览编辑示例，或连接全球社区动态。";

export const metadata: Metadata = { title: { absolute: title }, description, alternates: localizedAlternates("zh", pathFor("tr", "community"), pathFor("en", "community")), ...localizedSocialMetadata("zh", title, description, pathFor("zh", "community")) };
export default function Page() { return <CommunityPage locale="zh" />; }

import type { Metadata } from "next";
import { WorkstationPage } from "../../components/WorkstationPage";
import { localizedAlternates, localizedSocialMetadata, pathFor } from "../../lib/site";
const title = "可视化工作流生成器 · 工作站";
const description = "用示例 CSV 核对表格、遮蔽邮箱并转换为 JSON。免费创建可视化工作流，进度保存在本设备上。";
export const metadata: Metadata = { title, description, alternates: localizedAlternates("zh", pathFor("tr", "workstation"), pathFor("en", "workstation")), ...localizedSocialMetadata("zh", title, description, pathFor("zh", "workstation")) };
export default function Page() { return <WorkstationPage locale="zh" />; }

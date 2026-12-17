import type { Metadata } from "next";
import { AgentPage } from "../components/AgentPage";
import { localizedAlternates, localizedSocialMetadata, pathFor } from "../lib/site";
const title = "ByteQuant AI · Cihaz İçi Sohbet ve Araç Otomasyonu";
const description = "Yüzde ve indirim hesapla, iki listeyi karşılaştır, JSON hatalarını incele. ByteQuant AI hızlı modda cihazında çalışır. Adım adım çözümleri örneklerle dene.";
export const metadata: Metadata = { title: { absolute: title }, description, alternates: localizedAlternates("tr", pathFor("tr", "agent"), pathFor("en", "agent")), ...localizedSocialMetadata("tr", title, description, pathFor("tr", "agent")) };
export default function Page() { return <AgentPage locale="tr" />; }

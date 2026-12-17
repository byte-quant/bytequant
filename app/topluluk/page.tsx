import type { Metadata } from "next";
import { CommunityPage } from "../components/CommunityPage";
import { localizedAlternates, localizedSocialMetadata, pathFor } from "../lib/site";

const title = "ByteQuant Topluluğu · İş Akışları, Sorular ve Fikirler";
const description = "Teknoloji sorularını örneklerle hazırla, iş akışlarını keşfet ve yanıt bekleyen soruları bul. Editör örneklerini çevrimdışı incele veya global akışa bağlan.";

export const metadata: Metadata = { title: { absolute: title }, description, alternates: localizedAlternates("tr", pathFor("tr", "community"), pathFor("en", "community")), ...localizedSocialMetadata("tr", title, description, pathFor("tr", "community")) };
export default function Page() { return <CommunityPage locale="tr" />; }

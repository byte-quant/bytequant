import type { Metadata } from "next";
import { CommunityPage } from "../../components/CommunityPage";
import { localizedAlternates, localizedSocialMetadata, pathFor } from "../../lib/site";

const title = "ByteQuant-Community · Abläufe, Fragen und Ideen";
const description = "Technikfragen vorbereiten, Arbeitsabläufe entdecken und offene Fragen finden. Beispiele offline durchsuchen oder den globalen Feed verbinden.";

export const metadata: Metadata = { title: { absolute: title }, description, alternates: localizedAlternates("de", pathFor("tr", "community"), pathFor("en", "community")), ...localizedSocialMetadata("de", title, description, pathFor("de", "community")) };
export default function Page() { return <CommunityPage locale="de" />; }

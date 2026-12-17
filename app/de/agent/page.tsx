import type { Metadata } from "next";
import { AgentPage } from "../../components/AgentPage";
import { localizedAlternates, localizedSocialMetadata, pathFor } from "../../lib/site";
const title = "ByteQuant AI · Privater Geräte-Chat und Werkzeugautomatisierung";
const description = "Rabatte berechnen, Listen vergleichen und JSON-Fehler finden. ByteQuant AI mit nachvollziehbaren Beispielen direkt auf dem Gerät ausprobieren.";
export const metadata: Metadata = { title: { absolute: title }, description, alternates: localizedAlternates("de", pathFor("tr", "agent"), pathFor("en", "agent")), ...localizedSocialMetadata("de", title, description, pathFor("de", "agent")) };
export default function Page() { return <AgentPage locale="de" />; }

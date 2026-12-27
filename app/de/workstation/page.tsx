import type { Metadata } from "next";
import { WorkstationPage } from "../../components/WorkstationPage";
import { localizedAlternates, localizedSocialMetadata, pathFor } from "../../lib/site";
const title = "Visueller Workflow-Builder · Workstation";
const description = "Beispiel-CSV prüfen, E-Mail-Adressen maskieren und in JSON umwandeln. Kostenlose visuelle Abläufe erstellen und den Fortschritt lokal speichern.";
export const metadata: Metadata = { title, description, alternates: localizedAlternates("de", pathFor("tr", "workstation"), pathFor("en", "workstation")), ...localizedSocialMetadata("de", title, description, pathFor("de", "workstation")) };
export default function Page() { return <WorkstationPage locale="de" />; }

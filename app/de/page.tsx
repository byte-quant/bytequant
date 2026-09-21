import type { Metadata } from "next";
import { HomePage } from "../components/HomePage";
import { localizedAlternates, localizedSocialMetadata } from "../lib/site";

const title = "Technikratgeber, Aktuelles & Community";
const description = "Technik und Daten mit eigenen Beispielen verstehen. Ratgeber, Meldungen mit Quellen, Community und kostenlose Browser-Werkzeuge zum Ausprobieren.";
export const metadata: Metadata = {
  title: { absolute: `ByteQuant · ${title}` }, description,
  alternates: localizedAlternates("de", "/", "/en"),
  ...localizedSocialMetadata("de", title, description, "/de"),
};
export default function Home() { return <HomePage locale="de" />; }

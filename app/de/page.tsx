import { homeTitles } from "../lib/home-content";
import type { Metadata } from "next";
import { HomePage } from "../components/HomePage";
import { localizedAlternates, localizedSocialMetadata } from "../lib/site";

const title = homeTitles.de;
const description = "PDFs verbinden, Fotos komprimieren oder CSV-Dateien prüfen. Entdecke kostenlose Browser-Werkzeuge, Praxisratgeber und Technikmeldungen mit Originalquellen.";
export const metadata: Metadata = {
  title: { absolute: `ByteQuant · ${title}` }, description,
  alternates: localizedAlternates("de", "/", "/en"),
  ...localizedSocialMetadata("de", title, description, "/de"),
};
export default function Home() { return <HomePage locale="de" />; }

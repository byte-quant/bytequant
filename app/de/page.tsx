import type { Metadata } from "next";
import { HomePage } from "../components/HomePage";
import { localizedAlternates, localizedSocialMetadata } from "../lib/site";

const title = "Technikratgeber und kostenlose Werkzeuge";
const description = "PDFs verbinden, Fotos verkleinern, Listen vergleichen und Aufgaben aus Notizen filtern. Praxisratgeber, Wissenschaft, Technik und Community entdecken.";
export const metadata: Metadata = {
  title: { absolute: `ByteQuant · ${title}` }, description,
  alternates: localizedAlternates("de", "/", "/en"),
  ...localizedSocialMetadata("de", title, description, "/de"),
};
export default function Home() { return <HomePage locale="de" />; }

import type { Metadata } from "next";
import { HomePage } from "../components/HomePage";
import { localizedAlternates, localizedSocialMetadata } from "../lib/site";

const title = "Datenexperimente und Technikratgeber";
const description = "Prüfen Sie Aussagen über Tempo, Prozent und Mittelwerte mit interaktiven Grafiken. Werte ändern, Beispiele teilen und Belege nachvollziehen.";
export const metadata: Metadata = {
  title: { absolute: `ByteQuant · ${title}` }, description,
  alternates: localizedAlternates("de", "/", "/en"),
  ...localizedSocialMetadata("de", title, description, "/de"),
};
export default function Home() { return <HomePage locale="de" />; }

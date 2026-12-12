import type { Metadata } from "next";
import { HomePage } from "./components/HomePage";
import { localizedAlternates, localizedSocialMetadata } from "./lib/site";

const title = "Teknoloji rehberleri ve ücretsiz araçlar";
const description = "PDF birleştir, fotoğraf küçült, iki listeyi karşılaştır ve toplantı notlarından görev çıkar. Uygulamalı rehberler, bilim ve teknoloji gündemi ve topluluk.";
export const metadata: Metadata = {
  title: { absolute: `ByteQuant · ${title}` }, description,
  alternates: localizedAlternates("tr", "/", "/en"),
  ...localizedSocialMetadata("tr", title, description, "/"),
};
export default function Home() { return <HomePage locale="tr" />; }

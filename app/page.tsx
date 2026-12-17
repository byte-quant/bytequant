import { homeTitles } from "./lib/home-content";
import type { Metadata } from "next";
import { HomePage } from "./components/HomePage";
import { localizedAlternates, localizedSocialMetadata } from "./lib/site";

const title = homeTitles.tr;
const description = "PDF birleştir, fotoğraf sıkıştır veya CSV dosyasını incele. Ücretsiz tarayıcı araçlarını, uygulamalı rehberleri ve kaynaklı bilim ve teknoloji gündemini keşfet.";
export const metadata: Metadata = {
  title: { absolute: `ByteQuant · ${title}` }, description,
  alternates: localizedAlternates("tr", "/", "/en"),
  ...localizedSocialMetadata("tr", title, description, "/"),
};
export default function Home() { return <HomePage locale="tr" />; }

import type { Metadata } from "next";
import { HomePage } from "./components/HomePage";
import { localizedAlternates, localizedSocialMetadata } from "./lib/site";

const title = "Veri Deneyleri ve Teknoloji Rehberleri";
const description = "Hız, yüzde ve ortalama iddialarını canlı grafiklerle sına. Örnek hesapları değiştir, sonucu paylaş, kaynağına git ve rehberlerle kendi verini yorumla.";
export const metadata: Metadata = {
  title: { absolute: `ByteQuant · ${title}` }, description,
  alternates: localizedAlternates("tr", "/", "/en"),
  ...localizedSocialMetadata("tr", title, description, "/"),
};
export default function Home() { return <HomePage locale="tr" />; }

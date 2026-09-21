import type { Metadata } from "next";
import { HomePage } from "./components/HomePage";
import { localizedAlternates, localizedSocialMetadata } from "./lib/site";

const title = "Teknoloji Rehberleri, Gündem ve Topluluk";
const description = "Teknoloji ve veri okuryazarlığını özgün örneklerle öğrenin. Kaynaklı gündem, açıklayıcı rehberler, topluluk ve öğrendiklerinizi deneyeceğiniz ücretsiz araçlar.";
export const metadata: Metadata = {
  title: { absolute: `ByteQuant · ${title}` }, description,
  alternates: localizedAlternates("tr", "/", "/en"),
  ...localizedSocialMetadata("tr", title, description, "/"),
};
export default function Home() { return <HomePage locale="tr" />; }

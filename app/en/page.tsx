import { homeTitles } from "../lib/home-content";
import type { Metadata } from "next";
import { HomePage } from "../components/HomePage";
import { localizedAlternates, localizedSocialMetadata } from "../lib/site";

const title = homeTitles.en;
const description = "Merge PDFs, compress photos or inspect CSV files. Explore free browser tools, practical guides and science and technology updates with original sources.";
export const metadata: Metadata = {
  title: { absolute: `ByteQuant · ${title}` }, description,
  alternates: localizedAlternates("en", "/", "/en"),
  ...localizedSocialMetadata("en", title, description, "/en"),
};
export default function Home() { return <HomePage locale="en" />; }

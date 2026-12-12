import type { Metadata } from "next";
import { HomePage } from "../components/HomePage";
import { localizedAlternates, localizedSocialMetadata } from "../lib/site";

const title = "Technology guides & free browser tools";
const description = "Merge PDFs, compress photos, compare lists and turn notes into tasks. Explore practical guides, science and technology updates and community discussions.";
export const metadata: Metadata = {
  title: { absolute: `ByteQuant · ${title}` }, description,
  alternates: localizedAlternates("en", "/", "/en"),
  ...localizedSocialMetadata("en", title, description, "/en"),
};
export default function Home() { return <HomePage locale="en" />; }

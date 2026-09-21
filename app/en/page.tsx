import type { Metadata } from "next";
import { HomePage } from "../components/HomePage";
import { localizedAlternates, localizedSocialMetadata } from "../lib/site";

const title = "Technology Guides, Updates & Community";
const description = "Learn technology and data literacy through original examples. Explore sourced updates, practical guides, community discussion, and free supporting browser tools.";
export const metadata: Metadata = {
  title: { absolute: `ByteQuant · ${title}` }, description,
  alternates: localizedAlternates("en", "/", "/en"),
  ...localizedSocialMetadata("en", title, description, "/en"),
};
export default function Home() { return <HomePage locale="en" />; }

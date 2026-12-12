import type { Metadata } from "next";
import { HomePage } from "../components/HomePage";
import { localizedAlternates, localizedSocialMetadata } from "../lib/site";

const title = "Data Experiments & Technology Guides";
const description = "Test claims about speed, rates and averages with interactive charts. Change the numbers, share an example and learn how to check the original evidence.";
export const metadata: Metadata = {
  title: { absolute: `ByteQuant · ${title}` }, description,
  alternates: localizedAlternates("en", "/", "/en"),
  ...localizedSocialMetadata("en", title, description, "/en"),
};
export default function Home() { return <HomePage locale="en" />; }

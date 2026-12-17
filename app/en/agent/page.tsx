import type { Metadata } from "next";
import { AgentPage } from "../../components/AgentPage";
import { localizedAlternates, localizedSocialMetadata, pathFor } from "../../lib/site";
const title = "ByteQuant AI · Private on-device chat and tool automation";
const description = "Calculate discounts, compare lists and diagnose JSON errors with ByteQuant AI. Try worked examples and check the results on your device.";
export const metadata: Metadata = { title: { absolute: title }, description, alternates: localizedAlternates("en", pathFor("tr", "agent"), pathFor("en", "agent")), ...localizedSocialMetadata("en", title, description, pathFor("en", "agent")) };
export default function Page() { return <AgentPage locale="en" />; }

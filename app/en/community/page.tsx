import type { Metadata } from "next";
import { CommunityPage } from "../../components/CommunityPage";
import { localizedAlternates, localizedSocialMetadata, pathFor } from "../../lib/site";

const title = "ByteQuant Community · Workflows, Questions, and Ideas";
const description = "Draft a technology question, explore workflows and find unanswered questions. Browse editorial examples offline or connect to the global community feed.";

export const metadata: Metadata = { title: { absolute: title }, description, alternates: localizedAlternates("en", pathFor("tr", "community"), pathFor("en", "community")), ...localizedSocialMetadata("en", title, description, pathFor("en", "community")) };
export default function Page() { return <CommunityPage locale="en" />; }

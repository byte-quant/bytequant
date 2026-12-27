import type { Metadata } from "next";
import { WorkstationPage } from "../../components/WorkstationPage";
import { localizedAlternates, localizedSocialMetadata, pathFor } from "../../lib/site";
const title = "Visual Workflow Builder · Workstation";
const description = "Inspect a sample CSV, mask email addresses and convert the result to JSON. Build a free visual workflow and keep your progress on this device.";
export const metadata: Metadata = { title, description, alternates: localizedAlternates("en", pathFor("tr", "workstation"), pathFor("en", "workstation")), ...localizedSocialMetadata("en", title, description, pathFor("en", "workstation")) };
export default function Page() { return <WorkstationPage locale="en" />; }

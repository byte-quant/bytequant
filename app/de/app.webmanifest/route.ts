import { buildManifest } from "../../manifest";

export const dynamic = "force-static";
export function GET() {
  return Response.json(buildManifest("de"), { headers: { "Content-Type": "application/manifest+json" } });
}

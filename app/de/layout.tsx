import type { ReactNode } from "react";

export const metadata = { manifest: "/de/app.webmanifest" };
export default function Layout({ children }: { children: ReactNode }) {
  return children;
}

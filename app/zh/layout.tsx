import type { ReactNode } from "react";

export const metadata = { manifest: "/zh/app.webmanifest" };
export default function Layout({ children }: { children: ReactNode }) {
  return children;
}

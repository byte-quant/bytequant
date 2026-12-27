import type { MetadataRoute } from "next";
import { pathFor, type Locale } from "./lib/site";

export const dynamic = "force-static";
const copy = {
  tr: ["Tarayıcı araçları", "PDF ve görsellerle çalışın, verileri inceleyin ve adımları görsel akışlarda birleştirin.", "Görsel akışlar", "ByteQuant AI", "Topluluk", "Gündem"],
  en: ["Browser tools", "Work with PDFs and images, inspect data and combine steps in visual workflows.", "Visual flows", "ByteQuant AI", "Community", "Updates"],
  de: ["Browser-Werkzeuge", "PDFs und Bilder bearbeiten, Daten prüfen und Schritte in visuellen Abläufen verbinden.", "Visuelle Abläufe", "ByteQuant AI", "Community", "Aktuell"],
  zh: ["浏览器工具", "处理 PDF 和图片，检查数据，将各步骤组合为可视化工作流。", "可视化工作流", "ByteQuant AI", "社区", "动态"],
} as const;

export function buildManifest(locale: Locale): MetadataRoute.Manifest {
  const labels = copy[locale];
  const icon = { src: "/app-192.png", sizes: "192x192", type: "image/png" };
  const local = (page: "home" | "workstation" | "agent" | "community" | "news") =>
    pathFor(locale, page).replace(/\/?$/, "/");
  return {
    id: "/",
    name: "ByteQuant · " + labels[0],
    short_name: "ByteQuant",
    description: labels[1],
    start_url: local("home") + "?source=pwa",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "any",
    background_color: "#f5f7fb",
    theme_color: "#0a6c74",
    lang: locale === "zh" ? "zh-CN" : locale,
    dir: "ltr",
    prefer_related_applications: false,
    categories: ["productivity", "utilities", "developer tools", "security"],
    icons: [
      { ...icon, purpose: "any" },
      { src: "/favicon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/app-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/app-icon-maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
    shortcuts: (["workstation", "agent", "community", "news"] as const).map((page, i) => ({
      name: labels[i + 2], url: local(page) + "?source=pwa-shortcut", icons: [icon],
    })),
  };
}

export default function manifest() {
  return buildManifest("tr");
}

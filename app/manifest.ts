import type { MetadataRoute } from "next";
import { pathFor, type Locale } from "./lib/site";

export const dynamic = "force-static";
const copy = {
  tr: ["Tarayıcı araçları", "PDF ve görsellerle çalışın, verileri inceleyin ve adımları görsel akışlarda birleştirin.", "Görsel akışlar", "ByteQuant AI", "Araçlar", "Rehberler"],
  en: ["Browser tools", "Work with PDFs and images, inspect data and combine steps in visual workflows.", "Visual flows", "ByteQuant AI", "Tools", "Guides"],
  de: ["Browser-Werkzeuge", "PDFs und Bilder bearbeiten, Daten prüfen und Schritte in visuellen Abläufen verbinden.", "Visuelle Abläufe", "ByteQuant AI", "Werkzeuge", "Ratgeber"],
  zh: ["浏览器工具", "处理 PDF 和图片，检查数据，将各步骤组合为可视化工作流。", "可视化工作流", "ByteQuant AI", "工具", "指南"],
} as const;

export function buildManifest(locale: Locale): MetadataRoute.Manifest {
  const labels = copy[locale];
  const icon = { src: "/app-192.png", sizes: "192x192", type: "image/png" };
  const accept = {
    "text/plain": [".txt"], "text/markdown": [".md"], "text/csv": [".csv"],
    "application/json": [".json"], "application/xml": [".xml"], "application/yaml": [".yaml", ".yml"],
    "image/png": [".png"], "image/jpeg": [".jpg", ".jpeg"], "image/webp": [".webp"],
  };
  const local = (page: "home" | "workstation" | "agent" | "tools" | "blog") =>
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
    // Never replace an open editor or a conversation with an OS launch.
    launch_handler: {client_mode: "navigate-new"},
    file_handlers: [{action: local("agent"), accept}],
    share_target: {
      action: "/share-target/?lang=" + locale, method: "POST", enctype: "multipart/form-data",
      params: {title: "title", text: "text", url: "url", files: [{name: "file", accept: Object.keys(accept)}]},
    },
    screenshots: [
      {src: "/pwa/" + locale + "-narrow.jpg", type: "image/jpeg", sizes: "412x890", form_factor: "narrow", label: labels[0]},
      {src: "/pwa/" + locale + "-wide.jpg", type: "image/jpeg", sizes: "1440x900", form_factor: "wide", label: labels[2]},
    ],
    icons: [
      { src: "/pwa/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { ...icon, purpose: "any" },
      { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/app-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/app-icon-maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
    shortcuts: (["workstation", "agent", "tools", "blog"] as const).map((page, i) => ({
      name: labels[i + 2], url: local(page) + "?source=pwa-shortcut", icons: [{src: "/pwa/" + page + ".png", sizes: "96x96", type: "image/png"}],
    })),
  };
}

export default function manifest() {
  return buildManifest("tr");
}

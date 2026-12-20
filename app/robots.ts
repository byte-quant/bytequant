import type { MetadataRoute } from "next";
export const dynamic = "force-static";

const aiCrawlers = [
  "Google-Extended",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-Web",
  "PerplexityBot",
  "Applebot-Extended",
  "CCBot",
  "Mediapartners-Google",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: ["/", "/ads.txt"], disallow: ["/__debug"] },
      ...aiCrawlers.map((userAgent) => ({ userAgent, allow: userAgent === "Mediapartners-Google" ? ["/", "/ads.txt"] : "/", disallow: ["/__debug"] })),
    ],
    sitemap: "https://bytequant.org/sitemap.xml",
    host: "https://bytequant.org",
  };
}

import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const allowedBots = ["OAI-SearchBot", "ChatGPT-User", "Claude-Web", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Googlebot", "Bingbot", "DuckDuckBot", "BraveBot", "YandexBot", "Applebot"];
  return {
    rules: [
      ...allowedBots.map((userAgent) => ({ userAgent, allow: "/", disallow: ["/api/", "/promote/success"] })),
      { userAgent: ["GPTBot", "ClaudeBot", "Google-Extended", "CCBot"], disallow: "/" },
      { userAgent: "*", allow: "/", disallow: ["/api/", "/promote/success"] },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}

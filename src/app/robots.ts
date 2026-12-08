import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: ["OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Googlebot", "Google-Extended"], allow: "/", disallow: ["/api/", "/promote/success"] },
      { userAgent: ["GPTBot", "ClaudeBot"], disallow: "/" },
      { userAgent: "*", allow: "/", disallow: ["/api/", "/promote/success"] },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}

import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: ["OAI-SearchBot", "Claude-SearchBot", "Claude-User", "Googlebot"], allow: "/", disallow: ["/api/", "/promote/success"] },
      { userAgent: ["GPTBot", "ClaudeBot", "Google-Extended"], disallow: "/" },
      { userAgent: "*", allow: "/", disallow: ["/api/", "/promote/success"] },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}

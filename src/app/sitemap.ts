import type { MetadataRoute } from "next";
import {
  getAgentCollections,
  getGoalCollections,
  getHarnessCollections,
  getPlaybooks,
  getUseCases,
} from "@/lib/content";
import { SITE } from "@/lib/site";

const LAST_CHECK = new Date("2026-12-30T00:00:00Z");
const canonicalPath = (path: string) => path === "/" || path.endsWith("/") ? path : `${path}/`;
export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "/",
    "/use-cases",
    "/compare-harnesses",
    "/goals",
    "/agents",
    "/harnesses",
    "/playbooks",
    "/showcase",
    "/submit",
    "/promote",
    "/methodology",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/disclosures",
    "/ai-info/",
    "/compare/",
    "/compare/agent-harnesses/",
    "/compare/browser-workflows/",
    "/compare/solo-builder-stacks/",
  ].map((path) => ({
    url: `${SITE.url}${canonicalPath(path)}`,
    lastModified: LAST_CHECK,
    changeFrequency: "weekly" as const,
    priority: path === "/" ? 1 : 0.7,
  }));

  const useCases = getUseCases().map((item) => ({ url: `${SITE.url}/use-cases/${item.slug}/`, lastModified: LAST_CHECK, changeFrequency: "monthly" as const, priority: 0.8 }));

  const goals = getGoalCollections().map((goal) => ({ url: `${SITE.url}/goals/${goal.slug}/`, lastModified: LAST_CHECK, changeFrequency: "weekly" as const, priority: 0.6 }));

  const agents = getAgentCollections().map((agent) => ({ url: `${SITE.url}/agents/${agent.slug}/`, lastModified: LAST_CHECK, changeFrequency: "monthly" as const, priority: 0.5 }));

  const harnesses = getHarnessCollections().map((harness) => ({ url: `${SITE.url}/harnesses/${harness.slug}/`, lastModified: LAST_CHECK, changeFrequency: "monthly" as const, priority: 0.5 }));

  const playbooks = getPlaybooks().map((playbook) => ({ url: `${SITE.url}/playbooks/${playbook.slug}/`, lastModified: LAST_CHECK, changeFrequency: "monthly" as const, priority: 0.6 }));

  return [...staticRoutes, ...goals, ...agents, ...harnesses, ...playbooks, ...useCases];
}

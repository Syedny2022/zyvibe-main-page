import type { MetadataRoute } from "next";
import {
  getAgentCollections,
  getGoalCollections,
  getHarnessCollections,
  getPlaybooks,
  getUseCases,
} from "@/lib/content";
import { SITE } from "@/lib/site";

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
  ].map((path) => `${SITE.url}${path}`);

  const useCases = getUseCases().map((item) => `${SITE.url}/use-cases/${item.slug}`);

  const goals = getGoalCollections().map((goal) => `${SITE.url}/goals/${goal.slug}`);

  const agents = getAgentCollections().map((agent) => `${SITE.url}/agents/${agent.slug}`);

  const harnesses = getHarnessCollections().map((harness) => `${SITE.url}/harnesses/${harness.slug}`);

  const playbooks = getPlaybooks().map((playbook) => `${SITE.url}/playbooks/${playbook.slug}`);

  return [...staticRoutes, ...goals, ...agents, ...harnesses, ...playbooks, ...useCases].map(
    (url) => ({ url })
  );
}

import fs from "node:fs";
import path from "node:path";
import type { ManualTestCluster, ManualTestTracker } from "./manual-tests-schema";

export { MANUAL_TEST_ENGINES } from "./manual-tests-schema";
export type {
  ManualTestCluster,
  ManualTestEngineId,
  ManualTestPrompt,
  ManualTestScore,
  ManualTestTracker,
} from "./manual-tests-schema";

let trackerCache: ManualTestTracker | null = null;

type RawManualTestTracker = Omit<ManualTestTracker, "clusters"> & {
  clusters: Record<string, {
    name: string;
    description?: string;
    targetRoute?: string;
    possibleDomains?: string[];
  }>;
};

export function getManualTestTracker(): ManualTestTracker {
  if (trackerCache) return trackerCache;

  const filePath = path.join(process.cwd(), "content", "manual-tests", "tracker.json");
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = JSON.parse(raw) as RawManualTestTracker;
  trackerCache = {
    ...parsed,
    clusters: Object.entries(parsed.clusters).map(([id, cluster]) => ({
      id: id as ManualTestCluster["id"],
      label: cluster.name,
      description: cluster.description,
      targetRoute: cluster.targetRoute ?? null,
      possibleTargets: cluster.possibleDomains ?? [],
    })),
    prompts: [...parsed.prompts].sort((a, b) => a.number - b.number),
  };
  return trackerCache;
}

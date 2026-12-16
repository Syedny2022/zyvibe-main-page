export const MANUAL_TEST_ENGINES = [
  { id: "chatgpt", label: "ChatGPT" },
  { id: "claude", label: "Claude" },
  { id: "gemini", label: "Gemini" },
  { id: "perplexity", label: "Perplexity" },
] as const;

export type ManualTestEngineId = (typeof MANUAL_TEST_ENGINES)[number]["id"];
export type ManualTestScore = 0 | 1 | 2 | null;

export type ManualTestPrompt = {
  number: number;
  clusterId: "1" | "2" | "3";
  topic: string;
  prompt: string;
  targetRoute: string | null;
  runDate: string | null;
  status: string;
  scores: Record<ManualTestEngineId, ManualTestScore>;
  evidence: Record<ManualTestEngineId, string>;
  remediationNotes: string;
  retestDate: string | null;
  retestScores: Record<ManualTestEngineId, ManualTestScore>;
  retestEvidence: string;
};

export type ManualTestCluster = {
  id: "1" | "2" | "3";
  label: string;
  description?: string;
  targetRoute?: string | null;
  possibleTargets?: string[];
};

export type ManualTestTracker = {
  schemaVersion: number;
  title: string;
  engines?: string[];
  clusters: ManualTestCluster[];
  prompts: ManualTestPrompt[];
};

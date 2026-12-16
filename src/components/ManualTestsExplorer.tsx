"use client";

import { useMemo, useState } from "react";
import { writeClipboard } from "@/lib/clipboard";
import {
  MANUAL_TEST_ENGINES,
  type ManualTestEngineId,
  type ManualTestPrompt,
  type ManualTestTracker,
} from "@/lib/manual-tests-schema";

const STATUS_OPTIONS = [
  "Not run",
  "Run in progress",
  "Run logged",
  "Remediation needed",
  "Content updated",
  "IndexNow + GSC",
  "30-day retest due",
  "Retested",
];

function hasScore(scores: Record<ManualTestEngineId, number | null>) {
  return MANUAL_TEST_ENGINES.some(({ id }) => scores[id] !== null);
}

function ScoreMark({ score, label }: { score: number | null; label: string }) {
  return (
    <span className="manual-score" data-score={score === null ? "empty" : score} aria-label={`${label}: ${score ?? "not recorded"}`}>
      {score === null ? "—" : score}
    </span>
  );
}

function PromptCard({
  item,
  clusterLabel,
  copied,
  onCopy,
}: {
  item: ManualTestPrompt;
  clusterLabel: string;
  copied: boolean;
  onCopy: () => void;
}) {
  const evidenceEntries = MANUAL_TEST_ENGINES.filter(({ id }) => item.evidence[id].trim());
  const hasDetails = Boolean(
    item.runDate || item.retestDate || item.remediationNotes.trim() || item.retestEvidence.trim() || evidenceEntries.length
  );

  return (
    <article className="manual-test-card" id={`prompt-${item.number}`}>
      <div className="manual-test-card-head">
        <span className="manual-test-number mono">{String(item.number).padStart(3, "0")}</span>
        <div className="manual-test-card-taxonomy">
          <span>{item.topic}</span>
          <span className="manual-test-cluster-label">{clusterLabel}</span>
        </div>
        <span className="manual-test-status" data-status={item.status.toLowerCase().replace(/[^a-z0-9]+/g, "-")}>{item.status}</span>
      </div>

      <p className="manual-test-prompt">{item.prompt}</p>

      <div className="manual-test-target-row">
        <span className="label-caps">Target route</span>
        {item.targetRoute ? (
          <a href={item.targetRoute} target="_blank" rel="noopener noreferrer" className="mono">
            {item.targetRoute.replace(/^https:\/\//, "")}
          </a>
        ) : (
          <span className="manual-test-unassigned">Unassigned · choose blog.zyvibe.com or zyvibe.me before scoring</span>
        )}
        <button type="button" className="manual-copy-button mono" onClick={onCopy}>
          {copied ? "Copied" : "Copy prompt"}
        </button>
      </div>

      <div className="manual-engine-grid" aria-label={`Recorded scores for prompt ${item.number}`}>
        {MANUAL_TEST_ENGINES.map(({ id, label }) => (
          <div className="manual-engine-cell" key={id}>
            <span className="manual-engine-name label-caps">{label}</span>
            <span className="manual-engine-scoreline">
              <span className="manual-score-label">Run</span>
              <ScoreMark score={item.scores[id]} label={`${label} run score`} />
              <span className="manual-score-label">Retest</span>
              <ScoreMark score={item.retestScores[id]} label={`${label} retest score`} />
            </span>
          </div>
        ))}
      </div>

      <details className="manual-test-details">
        <summary>{hasDetails ? "Evidence, notes & dates" : "Evidence, notes & dates · none recorded"}</summary>
        <div className="manual-detail-grid">
          <div className="manual-detail-section">
            <h3>Run evidence</h3>
            <p className="manual-detail-meta">Run date: {item.runDate || "Not recorded"}</p>
            {evidenceEntries.length ? (
              <ul>
                {evidenceEntries.map(({ id, label }) => (
                  <li key={id}><strong>{label}:</strong> {item.evidence[id]}</li>
                ))}
              </ul>
            ) : (
              <p>No answer excerpts or cited URLs recorded yet.</p>
            )}
          </div>
          <div className="manual-detail-section">
            <h3>Remediation &amp; retest</h3>
            <p>{item.remediationNotes || "No remediation note recorded."}</p>
            <p className="manual-detail-meta">Retest date: {item.retestDate || "Not recorded"}</p>
            <p>{item.retestEvidence || "No retest evidence recorded."}</p>
          </div>
        </div>
      </details>
    </article>
  );
}

export function ManualTestsExplorer({ tracker }: { tracker: ManualTestTracker }) {
  const [query, setQuery] = useState("");
  const [clusterFilter, setClusterFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [copiedNumber, setCopiedNumber] = useState<number | null>(null);

  const clusterLabels = useMemo(
    () => new Map(tracker.clusters.map((cluster) => [cluster.id, cluster.label])),
    [tracker.clusters]
  );
  const statuses = useMemo(
    () => Array.from(new Set([...STATUS_OPTIONS, ...tracker.prompts.map((item) => item.status)])),
    [tracker.prompts]
  );
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return tracker.prompts.filter((item) => {
      if (clusterFilter !== "all" && item.clusterId !== clusterFilter) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!needle) return true;
      return [String(item.number), item.prompt, item.topic, clusterLabels.get(item.clusterId) ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [clusterFilter, clusterLabels, query, statusFilter, tracker.prompts]);

  const runCount = tracker.prompts.filter((item) => item.runDate || item.status !== "Not run").length;
  const scoredCount = tracker.prompts.filter((item) => hasScore(item.scores)).length;
  const retestedCount = tracker.prompts.filter((item) => item.retestDate || hasScore(item.retestScores)).length;
  const engineScores = tracker.prompts.reduce(
    (total, item) => total + MANUAL_TEST_ENGINES.filter(({ id }) => item.scores[id] !== null).length,
    0
  );

  async function copyPrompt(item: ManualTestPrompt) {
    if (!(await writeClipboard(item.prompt))) return;
    setCopiedNumber(item.number);
    window.setTimeout(() => setCopiedNumber((current) => current === item.number ? null : current), 1600);
  }

  function clearFilters() {
    setQuery("");
    setClusterFilter("all");
    setStatusFilter("all");
  }

  return (
    <div className="manual-tests-explorer">
      <div className="manual-tests-stats" aria-label="Tracker summary">
        <div><strong>{runCount}</strong><span>of {tracker.prompts.length} started</span></div>
        <div><strong>{engineScores}</strong><span>engine scores recorded</span></div>
        <div><strong>{retestedCount}</strong><span>prompts retested</span></div>
        <div><strong>{scoredCount}</strong><span>prompts with a score</span></div>
      </div>

      <div className="manual-tests-controls">
        <label className="search-box manual-search-box">
          <span className="search-prefix mono">Find</span>
          <span className="sr-only">Search prompts, topics, or prompt number</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Prompt, topic, or number…"
          />
        </label>
        <label className="select-box">
          <span className="label-caps">Cluster</span>
          <select value={clusterFilter} onChange={(event) => setClusterFilter(event.target.value)}>
            <option value="all">All clusters</option>
            {tracker.clusters.map((cluster) => (
              <option key={cluster.id} value={cluster.id}>Cluster {cluster.id}</option>
            ))}
          </select>
        </label>
        <label className="select-box">
          <span className="label-caps">Status</span>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">All statuses</option>
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </label>
      </div>

      <div className="explorer-meta">
        <p className="result-count mono" aria-live="polite">Showing {filtered.length} of {tracker.prompts.length} prompts</p>
        {(query || clusterFilter !== "all" || statusFilter !== "all") && (
          <button className="clear-filters mono" type="button" onClick={clearFilters}>Clear filters</button>
        )}
      </div>

      {filtered.length ? (
        <div className="manual-test-list">
          {filtered.map((item) => (
            <PromptCard
              key={item.number}
              item={item}
              clusterLabel={clusterLabels.get(item.clusterId) ?? `Cluster ${item.clusterId}`}
              copied={copiedNumber === item.number}
              onCopy={() => void copyPrompt(item)}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2 className="empty-title">No prompts match these filters</h2>
          <p>Try a different search term, cluster, or status.</p>
          <button className="clear-filters mono" type="button" onClick={clearFilters}>Reset filters</button>
        </div>
      )}
    </div>
  );
}

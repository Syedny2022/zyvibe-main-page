import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { ManualTestsExplorer } from "@/components/ManualTestsExplorer";
import { getManualTestTracker, MANUAL_TEST_ENGINES } from "@/lib/manual-tests";
import { breadcrumbSchema, graph, webPageSchema } from "@/lib/jsonld";
import { pageOpenGraph } from "@/lib/site";

const description =
  "A public, manually maintained log for Zyvibe's 225-prompt AI visibility checks across ChatGPT, Claude, Gemini, and Perplexity.";

export const metadata: Metadata = {
  title: "Manual AI Visibility Test Tracker",
  description,
  alternates: { canonical: "/manual-tests" },
  openGraph: pageOpenGraph({
    path: "/manual-tests",
    title: "Manual AI Visibility Test Tracker",
    description,
  }),
};

export default function ManualTestsPage() {
  const tracker = getManualTestTracker();
  const clusterCounts = new Map<string, number>();
  for (const item of tracker.prompts) {
    clusterCounts.set(item.clusterId, (clusterCounts.get(item.clusterId) ?? 0) + 1);
  }

  return (
    <>
      <JsonLd
        data={graph(
          webPageSchema({
            name: "Manual AI Visibility Test Tracker",
            description,
            path: "/manual-tests",
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Manual Tests", path: "/manual-tests" },
          ])
        )}
      />

      <section className="page-head">
        <div className="container">
          <nav className="crumbs mono" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Manual Tests</span>
          </nav>
          <p className="page-eyebrow label-caps">Public read-only log · manual runs</p>
          <h1 className="page-title">AI visibility test tracker</h1>
          <p className="page-lead">
            A public log of 225 exact prompts to run manually in ChatGPT, Claude, Gemini, and
            Perplexity. Results are entered in the repository JSON and shown here after deployment.
          </p>
          <p className="manual-tests-distinction">
            This is a separate manual testing log, not a ranking or an editorial evidence label in
            the <Link href="/methodology">Zyvibe directory</Link>.
          </p>
          <div className="meta-strip">
            <span><span className="label-caps">Prompts</span>{tracker.prompts.length}</span>
            <span><span className="label-caps">Clusters</span>{tracker.clusters.length} × 75</span>
            <span><span className="label-caps">Engines</span>{MANUAL_TEST_ENGINES.map((engine) => engine.label).join(" · ")}</span>
          </div>
        </div>
      </section>

      <section className="section section-tight" id="test-method">
        <div className="container">
          <div className="manual-cluster-grid">
            {tracker.clusters.map((cluster) => (
              <article className="manual-cluster-card" key={cluster.id}>
                <p className="label-caps">Cluster {cluster.id} · {clusterCounts.get(cluster.id) ?? 0} prompts</p>
                <h2>{cluster.label}</h2>
                {cluster.description && <p>{cluster.description}</p>}
                {cluster.targetRoute ? (
                  <p className="manual-cluster-target"><span className="label-caps">Target</span><a href={cluster.targetRoute}>{cluster.targetRoute.replace(/^https:\/\//, "")}</a></p>
                ) : cluster.possibleTargets?.length ? (
                  <p className="manual-cluster-target"><span className="label-caps">Target options</span>{cluster.possibleTargets.join(" · ")}<span className="manual-unassigned-note">Each prompt remains unassigned; select its target before scoring.</span></p>
                ) : (
                  <p className="manual-cluster-target"><span className="label-caps">Target</span>Unassigned</p>
                )}
              </article>
            ))}
          </div>

          <div className="manual-scoring-panel">
            <div>
              <p className="label-caps">Score each engine separately</p>
              <h2>One scale, three outcomes</h2>
            </div>
            <div className="manual-rubric-grid">
              <div><ScoreChip score={0} /><p>Absent, or the answer hallucinates Zyvibe or its offering.</p></div>
              <div><ScoreChip score={1} /><p>Zyvibe is mentioned, but no clickable canonical URL is cited.</p></div>
              <div><ScoreChip score={2} /><p>The exact canonical target URL is cited.</p></div>
            </div>
          </div>

          <ManualTestsExplorer tracker={tracker} />
        </div>
      </section>

      <section className="section section-tight manual-save-section">
        <div className="container">
          <div className="prose prose-wide">
            <h2>How to run and update this log</h2>
            <ol className="step-list">
              <li>Run the exact prompt in each listed assistant using a logged-out or incognito session with memory disabled. Work through one 75-prompt cluster per week.</li>
              <li>For Cluster 3, choose either <span className="mono">https://blog.zyvibe.com</span> or <span className="mono">https://zyvibe.me</span> for each prompt before scoring; no prompt-level route is preassigned.</li>
              <li>Record the run date, status, per-engine score, and short answer evidence including any cited URLs. Leave fields blank until you run the prompt. Retest failed prompts after 30 days and record the retest date, scores, and evidence.</li>
              <li>Edit <code>content/manual-tests/tracker.json</code> in the <span className="mono">zyvibe-landing-page</span> repository, validate the JSON, then commit and push to <span className="mono">main</span>. The connected Cloudflare Pages deployment publishes the updated public log.</li>
            </ol>
            <p>
              To add a score, update that prompt&apos;s <span className="mono">scores</span> object using the engine key shown below, and add the matching answer excerpt and cited URLs to <span className="mono">evidence</span>. Use score values <span className="mono">0</span>, <span className="mono">1</span>, or <span className="mono">2</span>; use <span className="mono">null</span> until tested. Retest values go in <span className="mono">retestScores</span> and <span className="mono">retestEvidence</span>.
            </p>
            <p className="manual-engine-keys"><span className="label-caps">Engine keys</span>{MANUAL_TEST_ENGINES.map((engine) => <span className="mono" key={engine.id}>{engine.label}: <code>{engine.id}</code></span>)}</p>
          </div>
        </div>
      </section>
    </>
  );
}

function ScoreChip({ score }: { score: 0 | 1 | 2 }) {
  return <span className="manual-score manual-rubric-score" data-score={score}>{score}</span>;
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { getUseCases, type UseCase } from "@/lib/content";
import { breadcrumbSchema, graph, webPageSchema } from "@/lib/jsonld";
import { goalBySlug, harnessBySlug } from "@/lib/taxonomy";
import { SITE } from "@/lib/site";

const VERIFIED_DATE = "December 30, 2026";
const GUIDE_CONFIG: Record<string, { title: string; answer: string; focus: string; pick: (item: UseCase) => boolean; rules: string[] }> = {
  "agent-harnesses": { title: "AI Agent Frameworks & Harnesses: How to Choose", answer: "Choose an agent workflow by the harness it requires: terminal, IDE, cloud, sandbox, or SDK. Zyvibe records the source and evidence type so you can separate documented setup from a reproduced result.", focus: "agent frameworks and execution harnesses", pick: (item) => ["terminal-cli", "ide-extension", "cloud-agent", "docker-sandbox", "python-sdk", "typescript-sdk"].includes(item.harness), rules: ["Consider a terminal or IDE pattern when the source expects a local repository and reviewable edits.", "Best if you need isolation: compare records using the Docker sandbox harness.", "Consider a cloud harness when the source describes remote execution or a returned branch/artifact."] },
  "browser-workflows": { title: "Browser Automation Workflows for Solo Builders", answer: "Browser workflows fit tasks where an API is missing and a real interface must be driven. The catalog distinguishes browser SDKs, desktop/browser apps, and API services instead of claiming a universal best tool.", focus: "browser and computer-use workflows", pick: (item) => ["browser-sdk", "desktop-app", "api-service", "no-code-builder"].includes(item.harness) || item.goal === "browser-and-computer-use", rules: ["Consider a browser SDK when you need programmable navigation or extraction.", "Best if the operator must stay in the browser: compare desktop and browser app records.", "Consider an API service when the source exposes a capability without requiring a full browser session."] },
  "solo-builder-stacks": { title: "Solo-Builder AI Agent Stacks", answer: "A practical solo-builder stack starts with the goal, then chooses a harness that matches the work and the evidence available. These records cover code changes, testing, orchestration, and content operations without inventing performance scores.", focus: "solo-builder AI agent stacks", pick: (item) => ["code-and-repo-automation", "testing-and-qa", "workflow-orchestration", "seo-and-content-ops"].includes(item.goal), rules: ["Consider code-and-repo automation when the output must be a diff or pull request.", "Best if reliability is the bottleneck: choose a testing and QA record with explicit verification steps.", "Consider workflow orchestration when multiple agents, tools, or durable steps must be coordinated."] },
};

export function generateStaticParams() { return Object.keys(GUIDE_CONFIG).map((slug) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = GUIDE_CONFIG[slug];
  return guide ? { title: guide.title, description: guide.answer, alternates: { canonical: `/compare/${slug}/` } } : {};
}

function pickItems(config: (typeof GUIDE_CONFIG)[string]) { return getUseCases().filter(config.pick).slice(0, 6); }

export default async function ComparisonGuide({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const config = GUIDE_CONFIG[slug];
  if (!config) notFound();
  const items = pickItems(config);
  const faqs = [
    [`What is this ${config.focus} guide based on?`, "It uses only existing Zyvibe records, their category fields, source URLs, and evidence labels. It does not add ratings, prices, or benchmark results."],
    ["Does Zyvibe claim to have tested every workflow?", "No. The evidence label on each linked record states whether it is reported, documented, or reproduced by Zyvibe."],
    ["How should I choose between the rows?", "Match your goal and execution environment to the record, then open its source link and review the requirements and limitations."],
    ["Are the source links endorsements?", "No. A source link documents where the record came from; paid placements remain separate and labeled Advertisement."],
    ["Can this guide guarantee a result?", "No. Workflows depend on your model, permissions, dependencies, and environment, so validate the source and run a controlled test."],
  ];
  const itemList = items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.title, url: `${SITE.url}/use-cases/${item.slug}` }));
  return <>
    <JsonLd data={graph(webPageSchema({ name: config.title, description: config.answer, path: `/compare/${slug}/` }), breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Compare", path: "/compare/" }, { name: config.title, path: `/compare/${slug}/` }]), { "@type": "ItemList", itemListElement: itemList }, { "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) })} />
    <section className="page-head"><div className="container"><nav className="crumbs mono" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/compare/">Compare</Link><span>/</span><span>{config.title}</span></nav><p className="page-eyebrow label-caps">COMPARISON · {config.focus.toUpperCase()}</p><h1 className="page-title">{config.title}</h1><p className="page-lead">{config.answer}</p><p className="page-eyebrow label-caps">By Syed Moh · Last Verified: {VERIFIED_DATE}</p></div></section>
    <section className="section"><div className="container prose prose-wide"><p><strong>Answer first:</strong> {config.answer}</p><div className="compare-table-wrap"><table className="compare-table"><caption>Catalog records and their documented proof type</caption><thead><tr><th>Name / Pattern</th><th>Focus / Category</th><th>Source / Proof Type</th><th>Best For</th></tr></thead><tbody>{items.map((item) => <tr key={item.slug}><th><Link href={`/use-cases/${item.slug}`}>{item.title}</Link></th><td>{goalBySlug(item.goal)?.label ?? item.goal} · {harnessBySlug(item.harness)?.label ?? item.harness}</td><td><a href={item.source.url} rel="noopener">{item.source.platform}</a> · {item.evidence}</td><td>{item.role}</td></tr>)}</tbody></table></div><h2>How to use this guide</h2><ul className="check-list">{config.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul><h2>Who Should Choose What</h2><ul className="check-list">{items.slice(0, 5).map((item) => <li key={item.slug}>If you need {goalBySlug(item.goal)?.label.toLowerCase() ?? item.goal}, choose <Link href={`/use-cases/${item.slug}`}>{item.title}</Link> and review its source before implementing.</li>)}</ul><h2>Frequently Asked Questions</h2>{faqs.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}</div></section>
  </>;
}

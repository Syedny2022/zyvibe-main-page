import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, graph, webPageSchema } from "@/lib/jsonld";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Comparison & Workflow Guides", description: "Answer-first comparisons grounded in Zyvibe's existing AI agent use-case catalog.", alternates: { canonical: "/compare/" } };

const guides = [
  { slug: "agent-harnesses", title: "AI Agent Frameworks & Harnesses: How to Choose", text: "Compare the catalog's agent and harness patterns by where the work runs and what the source documents." },
  { slug: "browser-workflows", title: "Browser Automation Workflows for Solo Builders", text: "Choose browser and computer-use patterns without treating a source description as a benchmark." },
  { slug: "solo-builder-stacks", title: "Solo-Builder AI Agent Stacks", text: "Map code, testing, orchestration, and publishing goals to the existing workflow records." },
];

export default function ComparePage() {
  return <>
    <JsonLd data={graph(webPageSchema({ name: "Comparison & Workflow Guides", description: metadata.description as string, path: "/compare/" }), breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Compare", path: "/compare/" }]))} />
    <section className="page-head"><div className="container"><nav className="crumbs mono" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>Compare</span></nav><p className="page-eyebrow label-caps">COMPARE · CATALOG GUIDES</p><h1 className="page-title">Comparison &amp; Workflow Guides</h1><p className="page-lead">Answer-first guides grounded only in the source-backed records already published in the Zyvibe directory.</p><p className="page-eyebrow label-caps">By Syed Moh · Last Verified: December 30, 2026</p></div></section>
    <section className="section"><div className="container card-grid">{guides.map((guide) => <Link className="card" key={guide.slug} href={`/compare/${guide.slug}/`}><span className="card-kicker mono">GUIDE</span><span className="card-title">{guide.title}</span><span className="card-body">{guide.text}</span><span className="card-meta mono">Read guide →</span></Link>)}</div></section>
  </>;
}

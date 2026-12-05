import type { Metadata } from "next";
import Link from "next/link";
import blueprints from "../../../content/blueprints.json";
export const metadata: Metadata = { title: "Blueprints", description: "Practical blueprints for independent software creators." };
export default function BlueprintsPage() { return <><section className="page-head"><div className="container"><p className="page-eyebrow label-caps">Zyvibe field guides</p><h1 className="page-title">Blueprints</h1><p className="page-lead">Reusable operating plans for shipping AI, SEO, and automation systems with evidence.</p></div></section><section className="section"><div className="container"><div className="card-grid">{blueprints.map((item) => <article className="info-card" key={item.slug}><p className="label-caps">{item.tags.join(" · ")}</p><h2>{item.title}</h2><p>{item.summary}</p><Link className="btn-secondary" href={`/submit?blueprint=${item.slug}`}>Use this blueprint →</Link></article>)}</div></div></section></>; }

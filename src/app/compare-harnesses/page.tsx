import type {Metadata} from 'next';
import Link from 'next/link';
import rows from '../../../content/verified-priority.json';
import {JsonLd} from '@/components/JsonLd';
import {breadcrumbSchema,graph} from '@/lib/jsonld';
export const metadata:Metadata={title:'Agent Harness Cost & Capability Comparison',description:'Compare documented agent software costs, included limits and practical constraints across ten existing Zyvibe workflows.',alternates:{canonical:'/compare-harnesses'}};
const faq=[
  {q:'Does free agent software include model usage?',a:'Usually not. Software licenses, model inference, hosting and browser traffic are separate cost dimensions. Read the included limits for each entry.'},
  {q:'Is this a hands-on performance benchmark?',a:'No. This is a documentation-checked cost and capability comparison, verified on December 10, 2026. It contains no measured speed or success-rate claims.'},
  {q:'Which agent should I choose?',a:'Start with your workflow, execution environment and review requirements. The Best for and Not for assessments are editorial guidance, not endorsements or rankings.'}
];
export default function Page(){return <section className="section"><div className="container prose">
  <JsonLd data={graph(breadcrumbSchema([{name:'Home',path:'/'},{name:'Agent comparison',path:'/compare-harnesses'}]),{'@type':'ItemList',itemListElement:rows.map((r,i)=>({'@type':'ListItem',position:i+1,name:r.name,url:`https://zyvibe.com/use-cases/${r.slug}`}))},{'@type':'FAQPage',mainEntity:faq.map(f=>({'@type':'Question',name:f.q,acceptedAnswer:{'@type':'Answer',text:f.a}}))})}/>
  <p><Link href="/">Home</Link> / Agent comparison</p><h1>Agent Harness Cost &amp; Capability Matrix</h1>
  <p>Ten existing workflows compared using official documentation. Last verified: <time dateTime="2026-12-10">December 10, 2026</time>. Documentation checked; not hands-on tested. This is a decision matrix, not a performance benchmark.</p>
  <p>Amounts retain the vendor currency and billing period. Taxes, inference and infrastructure can add costs. Selection follows the catalog’s first ten ordered workflows, not a claim about traffic or popularity.</p>
  <div style={{overflowX:'auto'}}><table><caption>Documented costs, limits and use-case fit</caption><thead><tr>{['Workflow','Pricing','Free limits / costs excluded','Best for','Not for','Source'].map(h=><th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.slug}><th scope="row"><Link href={`/use-cases/${r.slug}`}>{r.name}</Link></th><td>{r.pricing}</td><td>{r.freeLimits}</td><td>{r.bestFor}</td><td>{r.notFor}</td><td><a href={r.source}>Official source</a></td></tr>)}</tbody></table></div>
  <h2>Questions about agent costs</h2>{faq.map(f=><section key={f.q}><h3>{f.q}</h3><p>{f.a}</p></section>)}
  </div></section>;}

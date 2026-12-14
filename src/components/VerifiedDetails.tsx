import rows from '../../content/verified-priority.json';
import Link from 'next/link';
export function VerifiedDetails({slug}:{slug:string}) {
  const row=rows.find(r=>r.slug===slug); if(!row)return null;
  return <section aria-label="Verified pricing and fit"><h2>Pricing, Limits &amp; Fit</h2>
    <p><strong>{row.evidence}</strong> · Last verified: <time dateTime={row.verifiedOn}>{row.verifiedOn}</time>. No hands-on test is claimed.</p>
    <p>{row.pricing}</p><p><strong>Free limits and exclusions:</strong> {row.freeLimits}</p>
    <p><strong>Best for:</strong> {row.bestFor}</p><p><strong>Not for:</strong> {row.notFor}</p>
    <p>Fit assessments are Zyvibe editorial judgments based on the linked documentation.</p>
    <p><a href={row.source} rel="noopener noreferrer">Official documentation and pricing</a> · <Link href="/compare-harnesses">Compare agent costs and capabilities</Link></p>
  </section>;
}

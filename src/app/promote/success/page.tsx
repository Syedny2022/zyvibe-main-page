export const runtime = "edge";

export default function PromoteSuccessPage() {
  return (
    <section className="page-head">
      <div className="container">
        <p className="page-eyebrow label-caps">Stripe return</p>
        <h1 className="page-title">Payment submitted for verification</h1>
        <p className="page-lead">This was a one-time payment for 30 days with no auto-renewal. We only activate a sponsor placement after a verified paid webhook and manual editorial/link review. Watch your receipt email for the final status.</p>
      </div>
    </section>
  );
}

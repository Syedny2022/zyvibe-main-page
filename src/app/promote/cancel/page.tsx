export const runtime = "edge";

export default function PromoteCancelPage() {
  return (
    <section className="page-head">
      <div className="container">
        <p className="page-eyebrow label-caps">Stripe return</p>
        <h1 className="page-title">Checkout canceled</h1>
        <p className="page-lead">No sponsor placement was activated. You can return to the promotion page whenever you are ready.</p>
        <a className="btn-primary" href="/promote">Back to promotion options</a>
      </div>
    </section>
  );
}

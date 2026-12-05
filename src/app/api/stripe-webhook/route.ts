import { NextResponse } from "next/server";
import { claimStripeEvent, readSponsorRecords, writeSponsorRecords } from "@/lib/sponsors";

export const runtime = "edge";

const SITE = "zyvibe.com";
const PLAN = "$49 / 30 days Builder Showcase Sponsor";
const CAP = "2 active slots";
const FROM = "Zyvibe <receipts@mail.zyvibe.com>";
const ADMIN = "moh@zyvibe.com";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Webhook is not configured" }, { status: 503 });
  const signature = request.headers.get("stripe-signature");
  const raw = await request.text();
  if (!(await verifySignature(raw, signature, secret))) {
    return NextResponse.json({ error: "Invalid Stripe signature" }, { status: 400 });
  }

  let event: StripeEvent;
  try { event = JSON.parse(raw) as StripeEvent; } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  if (event.id && !(await claimStripeEvent(event.id))) return NextResponse.json({ received: true, duplicate: true });
  const object = event.data?.object ?? {};
  const buyer = String(object.customer_details?.email ?? object.customer_email ?? object.email ?? "").trim();
  const paid = event.type === "checkout.session.completed"
    && object.mode === "payment"
    && object.payment_status === "paid";

  if (paid) {
    const amount = formatAmount(object.amount_total ?? object.amount_paid ?? object.total, object.currency);
    const id = String(object.id ?? event.id ?? "unknown");
    const receipt = `<h2>Zyvibe payment received</h2><p>Your <strong>${PLAN}</strong> payment for ${SITE} was received (${amount}).</p><p>Your placement is queued for manual editorial and link verification. ${CAP} are available, and approval is required before publication. This is a one-time 30-day placement with no auto-renewal.</p><p>Reference: ${escapeHtml(id)}</p>`;
    const fields = customFields(object.custom_fields);
    const targetUrl = fields.targeturl || fields.websiteurl || fields.target_url || "";
    const validUrl = await checkUrl(targetUrl);
    const records = await readSponsorRecords();
    const active = records.filter((r) => r.status === "active" && r.expiresAt && Date.now() < new Date(r.expiresAt).getTime());
    const existingIndex = records.findIndex((r) => r.projectUrl === targetUrl && r.status === "active" && r.expiresAt && Date.now() < new Date(r.expiresAt).getTime());
    const capacityAvailable = active.length < 2 || existingIndex >= 0;
    if (!validUrl.ok || !capacityAvailable) {
      await sendEmail({ to: [ADMIN], subject: `[review required] ${SITE} sponsor quarantined`, html: `<h2>Sponsor checkout quarantined</h2><p>No active placement was created. Reason: ${escapeHtml(!validUrl.ok ? "invalid or unreachable URL" : "active slot cap reached")}</p><p>Buyer: ${escapeHtml(buyer || "not provided")}</p><p>Target: ${escapeHtml(targetUrl || "not provided")}</p><p>Reference: ${escapeHtml(id)}</p>` });
    } else if (existingIndex >= 0) {
      const existing = records[existingIndex];
      const expiresAt = new Date(Math.max(Date.now(), new Date(existing.expiresAt || 0).getTime()) + 30 * 86400000).toISOString();
      records[existingIndex] = { ...existing, stripeSessionId: id, amountTotal: Number(object.amount_total ?? object.amount_paid ?? 0) || null, expiresAt };
      await writeSponsorRecords(records.slice(-200));
      await sendEmail({ to: buyer ? [buyer] : [ADMIN], subject: `[paid] ${SITE} sponsor renewed`, html: receipt, replyTo: ADMIN });
      await sendEmail({ to: [ADMIN], subject: `[paid] ${SITE} sponsor renewal alert`, html: `<h2>Paid sponsor renewal</h2><p>Site: ${SITE}</p><p>Buyer: ${escapeHtml(buyer || "not provided")}</p><p>Stripe object: ${escapeHtml(id)}</p>` });
    } else {
      const expiresAt = new Date(Date.now() + 30 * 86400000).toISOString();
      records.push({ id: crypto.randomUUID(), placement: "showcase-30-day", projectName: fields.toolbrandname || fields.brandoragentname || "Pending sponsor", projectUrl: targetUrl, builderName: fields.toolbrandname || fields.brandoragentname || "Pending", email: buyer, stripeSessionId: id, amountTotal: Number(object.amount_total ?? object.amount_paid ?? 0) || null, currency: String(object.currency || "usd"), status: "active", urlCheck: validUrl, activatedAt: new Date().toISOString(), expiresAt, createdAt: new Date().toISOString() });
      await writeSponsorRecords(records.slice(-200));
      await sendEmail({ to: buyer ? [buyer] : [ADMIN], subject: `[paid] ${SITE} sponsor queued`, html: receipt, replyTo: ADMIN });
      await sendEmail({ to: [ADMIN], subject: `[paid] ${SITE} sponsor fulfillment alert`, html: `<h2>Paid sponsor fulfillment alert</h2><p>Site: ${SITE}</p><p>Plan: ${PLAN}</p><p>Amount: ${amount}</p><p>Buyer: ${escapeHtml(buyer || "not provided")}</p><p>Stripe event/object: ${escapeHtml(String(event.id))} / ${escapeHtml(id)}</p>` });
    }
  } else if (["invoice.payment_failed", "payment_intent.payment_failed", "checkout.session.expired", "customer.subscription.deleted"].includes(event.type)) {
    const id = String(object.id ?? event.id ?? "unknown");
    const title = event.type === "customer.subscription.deleted" ? "subscription canceled" : event.type === "invoice.payment_failed" ? "payment failed" : "checkout expired";
    const notice = `<h2>Zyvibe sponsor ${title}</h2><p>No paid placement was activated or renewed for ${SITE}.</p><p>Reference: ${escapeHtml(id)}</p>`;
    if (buyer) await sendEmail({ to: [buyer], subject: `[action required] ${SITE} sponsor ${title}`, html: notice, replyTo: ADMIN });
    await sendEmail({ to: [ADMIN], subject: `[action required] ${SITE} sponsor ${title}`, html: `${notice}<p>Buyer: ${escapeHtml(buyer || "not provided")}</p>` });
  }
  return NextResponse.json({ received: true, event: event.type });
}

type StripeObject = Record<string, any>;
type StripeEvent = { id?: string; type: string; data?: { object?: StripeObject } };

async function sendEmail(input: { to: string[]; subject: string; html: string; replyTo?: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY is not configured");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ from: FROM, to: input.to, reply_to: input.replyTo || undefined, subject: input.subject, html: input.html }),
  });
  if (!response.ok) throw new Error(`Resend returned ${response.status}`);
}

async function verifySignature(payload: string, header: string | null, secret: string) {
  if (!header) return false;
  const values = Object.fromEntries(header.split(",").map((part) => part.split("=", 2) as [string, string]));
  const timestamp = Number(values.t);
  if (!Number.isFinite(timestamp) || Math.abs(Math.floor(Date.now() / 1000) - timestamp) > 300 || !values.v1) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${timestamp}.${payload}`)));
  const expected = Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return expected.length === values.v1.length && [...expected].every((char, index) => char === values.v1[index]);
}

function formatAmount(value: unknown, currency: unknown) {
  const amount = Number(value);
  return Number.isFinite(amount) ? `${(amount / 100).toFixed(2)} ${(String(currency || "usd")).toUpperCase()}` : "amount unavailable";
}

function escapeHtml(value: string) { return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;").replace(/'/g, "&#39;"); }
function customFields(fields: any[] = []) { return Object.fromEntries(fields.map((f) => [String(f.key || f.label || "").toLowerCase().replace(/[^a-z0-9]/g, ""), String(f.text?.value || f.value || "").trim()])); }
async function checkUrl(value: string) { try { const url = new URL(value); if (url.protocol !== "https:") return { ok: false, status: null, finalUrl: null, reason: "https required" }; const response = await fetch(url, { method: "HEAD", redirect: "manual" }); return { ok: response.status >= 200 && response.status < 400, status: response.status, finalUrl: url.toString(), reason: response.status >= 200 && response.status < 400 ? "ok" : "non-2xx" }; } catch { return { ok: false, status: null, finalUrl: null, reason: "unreachable" }; } }

const TO = "syedmohnyc@gmail.com";
const FROM = "Zyvibe <receipts@mail.zyvibe.com>";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

const text = (value, max) => String(value ?? "").trim().slice(0, max);

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ status: "error", message: "Send the form as JSON." }, 400);
  }

  if (text(body.website, 200)) {
    return json({ status: "pending_review", message: "Received for review." });
  }

  const title = text(body.title, 120);
  const sourceUrl = text(body.sourceUrl, 500);
  const agentName = text(body.agentName, 80);
  const summary = text(body.summary, 600);
  const steps = text(body.steps, 3000);
  const configSnippet = text(body.configSnippet, 2000);
  const limitations = text(body.limitations, 1000);
  const contactEmail = text(body.contactEmail, 200);
  const issues = [];

  if (title.length < 12) issues.push("Add a workflow title of at least 12 characters.");
  try {
    const url = new URL(sourceUrl);
    if (url.protocol !== "https:") throw new Error("https only");
  } catch {
    issues.push("Add a public https source URL.");
  }
  if (agentName.length < 2) issues.push("Name the agent or framework used.");
  if (summary.length < 40) issues.push("Describe the workflow in at least 40 characters.");
  if (steps.split(/\r?\n/).filter(Boolean).length < 3) issues.push("Add at least three reproducible steps.");
  if (configSnippet.length < 8) issues.push("Include the command, config, or prompt pattern.");
  if (limitations.length < 20) issues.push("State the limitations or what broke.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) issues.push("Add a valid contact email.");
  if (body.consent !== true) issues.push("Confirm the submission is accurate and contactable.");
  if (issues.length) return json({ status: "error", message: "A few fields need attention.", issues }, 400);
  if (!env.RESEND_API_KEY) return json({ status: "error", message: "Submission service is not configured yet." }, 503);

  const html = `<h2>New Zyvibe use-case submission</h2><p><strong>Status:</strong> pending_review</p><ul><li><strong>Title:</strong> ${escapeHtml(title)}</li><li><strong>Source:</strong> ${escapeHtml(sourceUrl)}</li><li><strong>Agent:</strong> ${escapeHtml(agentName)}</li><li><strong>Goal:</strong> ${escapeHtml(text(body.goal, 120))}</li><li><strong>Harness:</strong> ${escapeHtml(text(body.harness, 120))}</li><li><strong>Evidence:</strong> ${escapeHtml(text(body.evidence, 120))}</li><li><strong>Contact:</strong> ${escapeHtml(contactEmail)}</li></ul><h3>Summary</h3><p>${escapeHtml(summary)}</p><h3>Steps</h3><pre>${escapeHtml(steps)}</pre><h3>Config</h3><pre>${escapeHtml(configSnippet)}</pre><h3>Limitations</h3><p>${escapeHtml(limitations)}</p>`;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [TO], reply_to: contactEmail, subject: `[pending_review] Use-case submission: ${title}`, html }),
  });
  if (!response.ok) return json({ status: "error", message: "The submission could not be sent. Please try again." }, 502);
  return json({ status: "pending_review", message: "Received. Your submission is pending_review and will be checked by a human before publication." });
}

export async function onRequest({ request, ...context }) {
  if (request.method === "POST") return onRequestPost({ request, ...context });
  return json({ status: "error", message: "Method not allowed." }, 405);
}

function escapeHtml(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;").replace(/'/g, "&#39;");
}

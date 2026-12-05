import assert from "node:assert/strict";

const DAY = 86_400_000;
function apply(records, { url, valid = true, paid = true, now = Date.now(), cap = 2 }) {
  if (!paid) return { records, receipt: false, alert: false };
  const active = records.filter((r) => r.status === "active" && r.expiresAt > now);
  const index = records.findIndex((r) => r.status === "active" && r.projectUrl === url && r.expiresAt > now);
  if (!valid || (active.length >= cap && index < 0)) return { records, receipt: false, alert: true };
  if (index >= 0) {
    records[index] = { ...records[index], expiresAt: Math.max(now, records[index].expiresAt) + 30 * DAY };
  } else {
    records.push({ projectUrl: url, status: "active", expiresAt: now + 30 * DAY });
  }
  return { records, receipt: true, alert: true };
}

for (const cap of [2, 3]) {
  const now = Date.parse("2026-12-05T00:00:00Z");
  let rows = [];
  let result = apply(rows, { url: "https://tool.test", now, cap });
  rows = result.records;
  assert.equal(rows.length, 1); assert.equal(result.receipt, true);
  const firstExpiry = rows[0].expiresAt;
  result = apply(rows, { url: "https://tool.test", now: now + DAY, cap });
  assert.equal(rows.length, 1); assert.equal(rows[0].expiresAt, firstExpiry + 30 * DAY);
  rows[0].expiresAt = now - 1;
  result = apply(rows, { url: "https://new.test", now, cap });
  assert.equal(rows.length, 2); assert.equal(result.receipt, true);
  result = apply(rows, { url: "http://invalid", valid: false, now, cap });
  assert.equal(rows.length, 2); assert.equal(result.receipt, false); assert.equal(result.alert, true);
  rows = Array.from({ length: cap }, (_, i) => ({ projectUrl: `https://full-${i}.test`, status: "active", expiresAt: now + DAY }));
  result = apply(rows, { url: "https://over-cap.test", now, cap });
  assert.equal(rows.length, cap); assert.equal(result.receipt, false);
  result = apply(rows, { url: "https://expired.test", paid: false, now, cap });
  assert.equal(rows.length, cap); assert.equal(result.receipt, false);
}
console.log("Sponsor lifecycle simulation passed for caps 2 and 3: activation, renewal, expiry, quarantine/cap, and failed payment.");

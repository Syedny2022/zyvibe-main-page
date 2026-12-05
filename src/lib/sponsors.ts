import { getOptionalRequestContext } from "@cloudflare/next-on-pages";
import type { PlacementRecord } from "@/lib/store";

type KV = { get(key: string, type?: "text"): Promise<string | null>; put(key: string, value: string): Promise<void> };
function kv(): KV | null {
  try { return ((getOptionalRequestContext()?.env as unknown as { SPONSORS_KV?: KV } | undefined)?.SPONSORS_KV) ?? null; } catch { return null; }
}
export async function readSponsorRecords(): Promise<PlacementRecord[]> {
  const binding = kv();
  if (binding) { try { const raw = await binding.get("sponsors", "text"); if (raw) return JSON.parse(raw) as PlacementRecord[]; } catch {} }
  return [];
}
export async function writeSponsorRecords(records: PlacementRecord[]) { const binding = kv(); if (!binding) return false; await binding.put("sponsors", JSON.stringify(records)); return true; }
export async function claimStripeEvent(eventId: string) { const binding = kv(); if (!binding) return true; const key = `stripe-event:${eventId}`; if (await binding.get(key, "text")) return false; await binding.put(key, new Date().toISOString()); return true; }

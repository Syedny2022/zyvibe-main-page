import { goneResponse } from "@/lib/gone";

export const runtime = "edge";

export function GET() {
  return goneResponse();
}

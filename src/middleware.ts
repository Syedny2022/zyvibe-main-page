import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Keep the requested public guide URLs slash-stable without changing the
// existing no-slash canonical policy for the rest of the directory.
const slashRoutes = new Set([
  "/ai-info/",
  "/compare/",
  "/compare/agent-harnesses/",
  "/compare/browser-workflows/",
  "/compare/solo-builder-stacks/",
]);

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (slashRoutes.has(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(0, -1);
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/ai-info/", "/compare/:path*"] };

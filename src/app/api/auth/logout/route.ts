import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session";

export function POST(request: NextRequest) {
  const site = new URL(process.env.SITE_URL || request.url);
  const origin = request.headers.get("origin");
  // Refuse sign-out requests posted from another website.
  if (origin && origin !== site.origin) return new NextResponse("Forbidden", { status: 403 });
  const response = NextResponse.redirect(new URL("/", site), 303);
  response.cookies.delete(SESSION_COOKIE);
  return response;
}

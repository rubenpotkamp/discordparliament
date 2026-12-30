import { NextResponse } from "next/server";
import { oauthConfig, STATE_COOKIE } from "@/lib/session";

export function GET() {
  const config = oauthConfig();
  if (!config) return new NextResponse("Discord sign-in is not configured.", { status: 503 });

  const state = crypto.randomUUID();
  const url = new URL("https://discord.com/oauth2/authorize");
  url.search = new URLSearchParams({
    client_id: config.clientId,
    response_type: "code",
    redirect_uri: config.redirectUri,
    scope: "identify",
    state,
  }).toString();

  const response = NextResponse.redirect(url);
  response.cookies.set(STATE_COOKIE, state, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 600 });
  return response;
}

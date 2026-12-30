import { NextResponse, type NextRequest } from "next/server";
import { oauthConfig, SESSION_COOKIE, signSession, STATE_COOKIE, type User } from "@/lib/session";

const WEEK = 60 * 60 * 24 * 7;

export async function GET(request: NextRequest) {
  const config = oauthConfig();
  if (!config) return new NextResponse("Discord sign-in is not configured.", { status: 503 });

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const expected = request.cookies.get(STATE_COOKIE)?.value;
  const go = (path: string) => {
    const response = NextResponse.redirect(`${config.site}${path}`);
    response.cookies.delete(STATE_COOKIE);
    return response;
  };
  if (!code || !state || !expected || state !== expected) return go("/?signin=failed");

  const tokenResponse = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      grant_type: "authorization_code",
      code,
      redirect_uri: config.redirectUri,
    }),
  });
  if (!tokenResponse.ok) return go("/?signin=failed");
  const { access_token } = (await tokenResponse.json()) as { access_token: string };

  const userResponse = await fetch("https://discord.com/api/users/@me", {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  if (!userResponse.ok) return go("/?signin=failed");
  const user = (await userResponse.json()) as User;

  const session = await signSession(
    { id: user.id, username: user.username, global_name: user.global_name ?? null, avatar: user.avatar ?? null, exp: Date.now() + WEEK * 1000 },
    config.secret,
  );
  const response = go("/account");
  response.cookies.set(SESSION_COOKIE, session, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: WEEK });
  return response;
}

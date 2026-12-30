// Signed, stateless session cookie using Web Crypto (available on Workers).
export const SESSION_COOKIE = "dp_session";
export const STATE_COOKIE = "dp_oauth_state";

export interface User { id: string; username: string; global_name: string | null; avatar: string | null }
export type Session = User & { exp: number };

const encoder = new TextEncoder();
const toBase64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromBase64Url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

const key = (secret: string) =>
  crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);

export async function signSession(session: Session, secret: string) {
  const payload = toBase64Url(encoder.encode(JSON.stringify(session)));
  const signature = await crypto.subtle.sign("HMAC", await key(secret), encoder.encode(payload));
  return `${payload}.${toBase64Url(new Uint8Array(signature))}`;
}

export async function readSession(value: string | undefined, secret: string, now = Date.now()): Promise<Session | null> {
  if (!value) return null;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return null;
  try {
    const ok = await crypto.subtle.verify("HMAC", await key(secret), fromBase64Url(signature), encoder.encode(payload));
    if (!ok) return null;
    const session = JSON.parse(new TextDecoder().decode(fromBase64Url(payload))) as Session;
    return session.exp > now ? session : null;
  } catch {
    return null;
  }
}

export function oauthConfig() {
  const { DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, SESSION_SECRET, SITE_URL } = process.env;
  if (!DISCORD_CLIENT_ID || !DISCORD_CLIENT_SECRET || !SESSION_SECRET || SESSION_SECRET.length < 32 || !SITE_URL) return null;
  const site = SITE_URL.replace(/\/$/, "");
  return {
    clientId: DISCORD_CLIENT_ID,
    clientSecret: DISCORD_CLIENT_SECRET,
    secret: SESSION_SECRET,
    site,
    redirectUri: `${site}/api/auth/callback`
  };
}

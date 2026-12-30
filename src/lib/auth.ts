// Server only: imports next/headers.
import { cookies } from "next/headers";
import { oauthConfig, readSession, SESSION_COOKIE, type User } from "./session";

export async function getSession(): Promise<User | null> {
  const config = oauthConfig();
  if (!config) return null;
  const session = await readSession((await cookies()).get(SESSION_COOKIE)?.value, config.secret);
  if (!session) return null;
  const { id, username, global_name, avatar } = session;
  return { id, username, global_name, avatar };
}

export const displayName = (user: User) =>
  user.global_name ? `${user.global_name} (@${user.username})` : `@${user.username}`;

export function avatarUrl(user: User) {
  return user.avatar
    ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=256`
    : `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(user.id) >> BigInt(22)) % BigInt(6))}.png`;
}

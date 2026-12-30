// Server only. The single place where parliamentary privileges are decided.

export const ROLES = [
  "Verified Citizen", "Member of Parliament", "Party Leader", "Cabinet Minister",
  "Speaker of the House", "Supreme Court Judge", "Electoral Council", "Civil Servant",
] as const;
export type Role = (typeof ROLES)[number];

/**
 * TODO(bot): look up live role flags by Discord user ID from the bot or database.
 * Until then nobody holds a role, so any check built on this denies access.
 */
export async function getRoles(_discordId: string): Promise<ReadonlySet<Role>> {
  return new Set();
}

/** TODO(bot): call this inside every future role-restricted route or server action. */
export async function hasRole(discordId: string, role: Role) {
  return (await getRoles(discordId)).has(role);
}

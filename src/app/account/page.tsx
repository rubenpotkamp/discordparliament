/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { avatarUrl, getSession } from "@/lib/auth";
import { getRoles, ROLES } from "@/lib/roles";
import { oauthConfig } from "@/lib/session";

export const metadata: Metadata = { title: "Member Profile" };

export default async function AccountPage() {
  const user = await getSession();
  const roles = user ? await getRoles(user.id) : null;

  return (
    <div className="wrap max-w-3xl py-12">
      <p className="eyebrow">Registry</p>
      <h1 className="mt-2">Member Profile</h1>

      {!user || !roles ? (
        <div className="mt-8 border-t border-gold pt-6">
          {oauthConfig() ? (
            <>
              <p className="mb-5 text-muted">Sign in to confirm your Discord identity. Only your basic profile is requested.</p>
              <a href="/api/auth/login" className="btn-solid">Sign in with Discord</a>
            </>
          ) : (
            <p className="text-muted">Discord sign-in is not yet configured for this site.</p>
          )}
        </div>
      ) : (
        <>
          <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-gold pt-6">
            <img src={avatarUrl(user)} alt="" width={96} height={96} className="rounded-full border border-gold" />
            <div>
              <h2>{user.global_name || user.username}</h2>
              <p className="text-muted">@{user.username}</p>
              <p className="docket-id mt-1 break-all">Discord ID {user.id}</p>
            </div>
          </div>
          <p className="mt-6">Identity confirmed through Discord. This does not by itself confirm citizenship or any office.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href="/api/auth/login" className="btn">Verify again</a>
            <form action="/api/auth/logout" method="post"><button className="btn">Sign out</button></form>
          </div>

          <h2 className="mt-14">Parliamentary roles</h2>
          <p className="mt-2 text-muted">Role synchronisation is not yet connected.</p>
          <ul className="mt-5 grid gap-px border border-line bg-line sm:grid-cols-2">
            {ROLES.map((role) => (
              <li key={role} className="flex justify-between gap-3 bg-ground p-4">
                <span>{role}</span>
                <span className="text-sm text-muted">{roles.has(role) ? "Held" : "Not synced"}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

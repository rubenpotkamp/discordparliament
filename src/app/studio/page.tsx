import type { Metadata } from "next";
import { Studio } from "@/components/Studio";
import { cabinet, term } from "@/data/parliament";
import { displayName, getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Filing Studio" };

export default async function StudioPage() {
  const session = await getSession();
  return (
    <div className="wrap py-12">
      <p className="eyebrow">Table Office</p>
      <h1 className="mt-2">Filing Studio</h1>
      <p className="mt-3 max-w-prose text-muted">
        Complete the template, copy the Markdown and post it in the chamber. Drafts stay in this browser; nothing is submitted from this page.
      </p>
      <Studio term={term.code} offices={cabinet.map((o) => o.title)} identity={session ? displayName(session) : null} />
    </div>
  );
}

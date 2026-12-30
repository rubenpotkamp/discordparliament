"use client";

import Link from "next/link";
import { useState } from "react";
import { entryMarkdown, entryTitle } from "@/lib/markdown";
import { formatDate } from "@/lib/term";
import type { DocketEntry } from "@/lib/types";

export function DocketList({ entries }: { entries: DocketEntry[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const statuses = ["All", ...new Set(entries.map((e) => e.status))];
  const needle = query.trim().toLowerCase();
  const shown = entries
    .filter((e) => (status === "All" || e.status === status) && (!needle || entryMarkdown(e).toLowerCase().includes(needle)))
    .sort((a, b) => b.filed.localeCompare(a.filed));

  return (
    <>
      <div className="mt-8 grid gap-4 sm:grid-cols-[1fr_14rem]">
        <label className="label">Search
          <input type="search" className="field font-normal" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="ID, title, member or wording" />
        </label>
        <label className="label">Status
          <select className="field font-normal" value={status} onChange={(e) => setStatus(e.target.value)}>
            {statuses.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
      </div>
      <p role="status" className="mt-4 text-sm text-muted">{shown.length} of {entries.length} filings</p>
      <ul className="mt-2 border-t border-gold">
        {shown.map((e) => (
          <li key={e.id} className="border-b border-line">
            <Link href={`/docket/${e.id}`} className="grid gap-1 px-2 py-4 hover:bg-deep sm:grid-cols-[10rem_1fr_9rem] sm:items-baseline">
              <span className="docket-id">{e.id}</span>
              <span>
                <span className="block font-serif text-xl">{entryTitle(e)}</span>
                <span className="text-sm text-muted">Filed {formatDate(e.filed)}</span>
              </span>
              <span className="text-sm sm:text-right">{e.status}</span>
            </Link>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="py-8 text-muted">No filings match. Clear the search or choose another status.</p>}
    </>
  );
}

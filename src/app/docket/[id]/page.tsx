import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyMarkdown } from "@/components/CopyMarkdown";
import { docket } from "@/data/docket";
import { entryMarkdown, entryTitle } from "@/lib/markdown";
import { formatDate } from "@/lib/term";
import type { DocketEntry } from "@/lib/types";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const entry = docket.find((e) => e.id === id);
  return { title: entry ? `${entry.id}: ${entryTitle(entry)}` : "Filing not found" };
}

function sections(e: DocketEntry): [string, string][] {
  if (e.kind === "bill") {
    const b = e.body;
    return [["Sponsor(s)", b.sponsors], ["Co-Sponsor(s)", b.coSponsors || "None"], ["Bill Type", b.billType],
      ["Fiscal Impact", b.fiscalImpact], ["Preamble", b.preamble], ["Definitions", b.definitions],
      ["Operative Clauses", b.clauses], ["Funding & Implementation", b.funding], ["Effective Date", b.effectiveDate]];
  }
  if (e.kind === "amendment") {
    const a = e.body;
    return [["Mover", a.mover], ["Target Clause", a.targetClause], ["Action", a.action],
      ...(a.action !== "INSERT" ? [["Current Text", a.currentText] as [string, string]] : []),
      ...(a.action !== "STRIKE" ? [["Proposed Text", a.proposedText] as [string, string]] : []),
      ["Rationale", a.rationale]];
  }
  const m = e.body;
  return [["Mover", m.mover], ["Seconders", m.seconders], ["Target", m.target], ["Constitutional Basis", m.basis],
    ["Formal Resolution", m.resolution], ["Grounds", m.grounds], ["Requested Remedy", m.remedy]];
}

export default async function FilingPage({ params }: Props) {
  const { id } = await params;
  const entry = docket.find((e) => e.id === id);
  if (!entry) notFound();
  const related = entry.kind === "amendment"
    ? docket.filter((e) => e.id === entry.body.parentBill)
    : docket.filter((e) => e.kind === "amendment" && e.body.parentBill === entry.id);

  return (
    <article className="wrap max-w-3xl py-12">
      <Link href="/docket" className="text-sm underline underline-offset-4 hover:text-gold">Back to the docket</Link>
      <p className="docket-id mt-8">{entry.id} · {entry.status}</p>
      <h1 className="mt-2">{entryTitle(entry)}</h1>
      <p className="mt-2 text-muted">Filed {formatDate(entry.filed)}</p>
      <dl className="mt-8 border-t border-gold">
        {sections(entry).map(([label, value]) => (
          <div key={label} className="border-b border-line py-4">
            <dt className="eyebrow">{label}</dt>
            <dd className="mt-2 whitespace-pre-wrap">{value}</dd>
          </div>
        ))}
      </dl>
      {related.length > 0 && (
        <p className="mt-6">Related: {related.map((r) => (
          <Link key={r.id} href={`/docket/${r.id}`} className="docket-id mr-4 underline underline-offset-4">{r.id}</Link>
        ))}</p>
      )}
      <div className="mt-8"><CopyMarkdown markdown={entryMarkdown(entry)} /></div>
      <details className="mt-4 border border-line p-4">
        <summary className="cursor-pointer">View the Markdown</summary>
        <pre className="mt-3 whitespace-pre-wrap font-mono text-sm">{entryMarkdown(entry)}</pre>
      </details>
    </article>
  );
}

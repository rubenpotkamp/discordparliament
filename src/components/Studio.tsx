"use client";

import { useEffect, useState } from "react";
import { CopyMarkdown } from "@/components/CopyMarkdown";
import { amendmentMarkdown, billMarkdown, countSeconders, noConfidenceDefaults, noConfidenceMarkdown } from "@/lib/markdown";
import type { AmendmentAction, DocketKind } from "@/lib/types";

type Values = Record<string, string>;
interface Field { key: string; label: string; hint?: string; long?: boolean; options?: string[]; optional?: boolean }

const STORAGE_KEY = "dp-studio-draft";

const templates: Record<DocketKind, { name: string; idHint: (term: string) => string; idPattern: RegExp; fields: Field[] }> = {
  bill: {
    name: "Legislative Bill",
    idHint: (t) => `DP-${t}-001`,
    idPattern: /^DP-[A-Z0-9]+-\d{3}$/,
    fields: [
      { key: "title", label: "Title" },
      { key: "sponsors", label: "Sponsor(s)" },
      { key: "coSponsors", label: "Co-Sponsor(s)", optional: true },
      { key: "billType", label: "Bill Type", options: ["Government Bill", "Private Member's Bill", "Money Bill", "Constitutional Amendment"] },
      { key: "fiscalImpact", label: "Fiscal Impact", hint: "State the cost or saving, or “None”." },
      { key: "preamble", label: "Preamble", long: true },
      { key: "definitions", label: "Definitions", long: true },
      { key: "clauses", label: "Operative Clauses", long: true, hint: "Number each clause on its own line." },
      { key: "funding", label: "Funding & Implementation", long: true },
      { key: "effectiveDate", label: "Effective Date", hint: "A date or a condition, such as “Upon passage”." },
    ],
  },
  amendment: {
    name: "Amendment",
    idHint: () => "A-01",
    idPattern: /^A-\d{2,}$/,
    fields: [
      { key: "parentBill", label: "Bill amended", hint: "For example DP-T03-002." },
      { key: "mover", label: "Mover" },
      { key: "targetClause", label: "Target Clause" },
      { key: "action", label: "Action", options: ["STRIKE", "INSERT", "REPLACE"] },
      { key: "currentText", label: "Current Text", long: true },
      { key: "proposedText", label: "Proposed Text", long: true },
      { key: "rationale", label: "Rationale", long: true },
    ],
  },
  "no-confidence": {
    name: "No Confidence Motion",
    idHint: (t) => `MNC-${t}-001`,
    idPattern: /^MNC-[A-Z0-9]+-\d{3}$/,
    fields: [
      { key: "mover", label: "Mover" },
      { key: "seconders", label: "Seconders", long: true, hint: "At least two, one per line." },
      { key: "target", label: "Target", options: [] },
      { key: "basis", label: "Constitutional Basis" },
      { key: "resolution", label: "Formal Resolution", long: true },
      { key: "grounds", label: "Grounds", long: true },
      { key: "remedy", label: "Requested Remedy", long: true },
    ],
  },
};

export function Studio({ term, offices, identity }: { term: string; offices: string[]; identity: string | null }) {
  const [kind, setKind] = useState<DocketKind>("bill");
  const [drafts, setDrafts] = useState<Partial<Record<DocketKind, Values>>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
      if (saved && typeof saved === "object") setDrafts(saved);
    } catch { /* storage unavailable: drafts last for this visit only */ }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts)); } catch { /* ignore */ }
  }, [drafts, loaded]);

  const template = templates[kind];
  const options = (f: Field) => (f.key === "target" ? ["The Cabinet", ...offices] : f.options);
  const defaults: Values = Object.fromEntries(template.fields.flatMap((f) => (options(f) ? [[f.key, options(f)![0]]] : [])));
  // Signed-in identity and Article V wording are starting values; anything typed replaces them.
  if (identity) defaults[kind === "bill" ? "sponsors" : "mover"] = identity;
  if (kind === "no-confidence") Object.assign(defaults, noConfidenceDefaults(drafts[kind]?.target ?? "The Cabinet"));
  const values: Values = { ...defaults, ...drafts[kind] };
  const v = (key: string) => values[key] ?? "";
  const set = (key: string, value: string) => setDrafts((d) => ({ ...d, [kind]: { ...d[kind], [key]: value } }));

  const action = v("action") as AmendmentAction;
  const visible = template.fields.filter((f) =>
    !(kind === "amendment" && ((f.key === "currentText" && action === "INSERT") || (f.key === "proposedText" && action === "STRIKE"))));

  const id = v("id").trim().toUpperCase();
  const idValid = template.idPattern.test(id);
  const missing = [
    ...(idValid ? [] : [`Docket ID (like ${template.idHint(term)})`]),
    ...visible.filter((f) => !f.optional && !v(f.key).trim()).map((f) => f.label),
    ...(kind === "no-confidence" && v("seconders").trim() && countSeconders(v("seconders"), v("mover")) < 2
      ? ["two different Seconders other than the Mover"] : []),
  ];
  const shownId = id || template.idHint(term).replace(/\d+$/, "___");

  const markdown =
    kind === "bill"
      ? billMarkdown(shownId, {
          title: v("title"), sponsors: v("sponsors"), coSponsors: v("coSponsors"), billType: v("billType"),
          fiscalImpact: v("fiscalImpact"), preamble: v("preamble"), definitions: v("definitions"), clauses: v("clauses"),
          funding: v("funding"), effectiveDate: v("effectiveDate"),
        })
      : kind === "amendment"
        ? amendmentMarkdown(shownId, {
            parentBill: v("parentBill"), mover: v("mover"), targetClause: v("targetClause"), action,
            currentText: v("currentText"), proposedText: v("proposedText"), rationale: v("rationale"),
          })
        : noConfidenceMarkdown(shownId, {
            mover: v("mover"), seconders: v("seconders"), target: v("target"), basis: v("basis"),
            resolution: v("resolution"), grounds: v("grounds"), remedy: v("remedy"),
          });

  return (
    <>
      <div role="group" aria-label="Template" className="mt-8 flex flex-wrap gap-3">
        {(Object.keys(templates) as DocketKind[]).map((k) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={kind === k ? "btn-solid" : "btn"}>
            {templates[k].name}
          </button>
        ))}
      </div>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-2">
        <form key={kind} onSubmit={(e) => e.preventDefault()} className="space-y-5">
          <label className="label">Docket ID
            <input className="field font-mono font-normal" value={v("id")} placeholder={template.idHint(term)}
              onChange={(e) => set("id", e.target.value)} aria-invalid={v("id") !== "" && !idValid} />
          </label>
          {visible.map((f) => (
            <label key={f.key} className="label">
              {f.label}{f.optional && <span className="font-normal text-muted"> (optional)</span>}
              {options(f) ? (
                <select className="field font-normal" value={v(f.key)} onChange={(e) => set(f.key, e.target.value)}>
                  {options(f)!.map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : f.long ? (
                <textarea className="field font-normal" rows={4} value={v(f.key)} onChange={(e) => set(f.key, e.target.value)} />
              ) : (
                <input className="field font-normal" value={v(f.key)} onChange={(e) => set(f.key, e.target.value)} />
              )}
              {f.hint && <span className="mt-1 block font-normal text-muted">{f.hint}</span>}
            </label>
          ))}
          <button type="button" className="text-sm underline underline-offset-4 hover:text-gold"
            onClick={() => { if (confirm(`Clear this ${template.name} draft?`)) setDrafts((d) => ({ ...d, [kind]: {} })); }}>
            Clear draft
          </button>
        </form>

        <section aria-label="Markdown preview" className="lg:sticky lg:top-6">
          <pre tabIndex={0} className="max-h-[60vh] overflow-auto whitespace-pre-wrap border border-line bg-deep p-5 font-mono text-sm">{markdown}</pre>
          <div className="mt-4"><CopyMarkdown markdown={markdown} disabled={missing.length > 0} /></div>
          {missing.length > 0 && <p className="text-sm text-muted">To enable copying, complete: {missing.join(", ")}.</p>}
        </section>
      </div>
    </>
  );
}

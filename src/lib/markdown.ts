import type { AmendmentBody, BillBody, DocketEntry, NoConfidenceBody } from "./types";

export const DISCORD_LIMIT = 2000;

/** Stops user text from pinging the server or whole roles. */
export function neutralisePings(text: string) {
  return text.replace(/@(everyone|here)/g, "@\u200b$1").replace(/<@(&?\d+|!\d+)>/g, "<@\u200b$1>");
}

const clean = (value: string, fallback = "—") => neutralisePings(value.trim()) || fallback;
const quote = (value: string) => clean(value).split("\n").map((line) => `> ${line}`).join("\n");
const field = (label: string, value: string) => `**${label}:** ${clean(value)}`;
const section = (label: string, value: string) => `## ${label}\n${clean(value)}`;

export function billMarkdown(id: string, b: BillBody) {
  return [
    `# ${id} · ${clean(b.title, "Untitled Bill")}`,
    [field("Sponsor(s)", b.sponsors), field("Co-Sponsor(s)", b.coSponsors || "None"),
     field("Bill Type", b.billType), field("Fiscal Impact", b.fiscalImpact)].join("\n"),
    section("Preamble", b.preamble),
    section("Definitions", b.definitions),
    section("Operative Clauses", b.clauses),
    section("Funding & Implementation", b.funding),
    section("Effective Date", b.effectiveDate),
  ].join("\n\n");
}

export function amendmentMarkdown(id: string, a: AmendmentBody) {
  return [
    `# Amendment ${id}${a.parentBill.trim() ? ` to ${clean(a.parentBill)}` : ""}`,
    [field("Mover", a.mover), field("Target Clause", a.targetClause), `**Action:** \`${a.action}\``].join("\n"),
    a.action !== "INSERT" ? `## Current Text\n${quote(a.currentText)}` : "",
    a.action !== "STRIKE" ? `## Proposed Text\n${quote(a.proposedText)}` : "",
    section("Rationale", a.rationale),
  ].filter(Boolean).join("\n\n");
}

export const NO_CONFIDENCE_BASIS = "Article V: Motions of No Confidence";

export function noConfidenceDefaults(target: string) {
  const cabinet = target === "The Cabinet";
  const name = cabinet ? "the Cabinet" : `the ${target}`;
  return {
    basis: NO_CONFIDENCE_BASIS,
    resolution: `That this Parliament has no confidence in ${name}.`,
    remedy: cabinet ? "That the Cabinet fall, leading to re-formation or an early election." : `That the ${target} resign.`,
  };
}

/** One seconder per line or comma; repeats and the mover do not count. */
export function countSeconders(seconders: string, mover: string) {
  const names = seconders.split(/[\n,;]+/).map((n) => n.trim().toLowerCase()).filter(Boolean);
  return new Set(names.filter((n) => n !== mover.trim().toLowerCase())).size;
}

export function noConfidenceMarkdown(id: string, m: NoConfidenceBody) {
  return [
    `# ${id} · Motion of No Confidence`,
    [field("Mover", m.mover), field("Seconders", m.seconders.split(/[\n,;]+/).map((n) => n.trim()).filter(Boolean).join(", ")),
     field("Target", m.target), field("Constitutional Basis", m.basis)].join("\n"),
    section("Formal Resolution", m.resolution),
    section("Grounds", m.grounds),
    section("Requested Remedy", m.remedy),
  ].join("\n\n");
}

export function entryMarkdown(entry: DocketEntry) {
  if (entry.kind === "bill") return billMarkdown(entry.id, entry.body);
  if (entry.kind === "amendment") return amendmentMarkdown(entry.id, entry.body);
  return noConfidenceMarkdown(entry.id, entry.body);
}

export function entryTitle(entry: DocketEntry) {
  if (entry.kind === "bill") return entry.body.title;
  if (entry.kind === "amendment") return `Amendment to ${entry.body.parentBill}, ${entry.body.targetClause}`;
  return `No confidence in ${entry.body.target.startsWith("The ") ? "the Cabinet" : `the ${entry.body.target}`}`;
}

/** Splits at paragraph, line or word boundaries so each part fits one Discord message. */
export function splitForDiscord(text: string, limit = DISCORD_LIMIT): string[] {
  const parts: string[] = [];
  let rest = text;
  while (rest.length > limit) {
    const window = rest.slice(0, limit + 1);
    let cut = window.lastIndexOf("\n\n");
    if (cut < limit / 2) cut = window.lastIndexOf("\n");
    if (cut < limit / 2) cut = window.lastIndexOf(" ");
    if (cut <= 0) cut = limit;
    let head = rest.slice(0, cut);
    let tail = rest.slice(cut).replace(/^[\n ]/, "").replace(/^\n+/, "");
    // Keep a block quote quoted when it continues into the next message.
    const lastLine = head.slice(head.lastIndexOf("\n") + 1);
    if (lastLine.startsWith("> ") && rest[cut] === " " && `> ${tail}`.length < rest.length) tail = `> ${tail}`;
    head = head.trimEnd();
    parts.push(head);
    rest = tail;
  }
  if (rest) parts.push(rest);
  return parts;
}

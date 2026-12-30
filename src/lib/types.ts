export type AllocationMethod = "dhondt" | "largest-remainder";

export interface Party {
  id: string;
  name: string;
  abbreviation: string;
  color: string;
  leader: string;
  platform: string;
  votes: number;
}

export interface Term {
  code: string; // e.g. "T03", used in docket IDs
  number: number;
  opens: string; // ISO date, inclusive
  closes: string; // ISO date, exclusive (next term opens)
  totalSeats: number;
  method: AllocationMethod;
  coalition: string[]; // party ids
  coalitionName: string;
}

export interface Office {
  title: string;
  holder: string;
}

export type DocketKind = "bill" | "amendment" | "no-confidence";

export type DocketStatus = "Tabled" | "In Debate" | "On the Floor" | "Passed" | "Rejected" | "Withdrawn";

export interface BillBody {
  title: string;
  sponsors: string;
  coSponsors: string;
  billType: string;
  fiscalImpact: string;
  preamble: string;
  definitions: string;
  clauses: string;
  funding: string;
  effectiveDate: string;
}

export type AmendmentAction = "STRIKE" | "INSERT" | "REPLACE";

export interface AmendmentBody {
  parentBill: string;
  mover: string;
  targetClause: string;
  action: AmendmentAction;
  currentText: string;
  proposedText: string;
  rationale: string;
}

export interface NoConfidenceBody {
  mover: string;
  seconders: string;
  target: string;
  basis: string;
  resolution: string;
  grounds: string;
  remedy: string;
}

interface EntryBase {
  id: string;
  status: DocketStatus;
  filed: string;
  term: string;
}

export type DocketEntry =
  | (EntryBase & { kind: "bill"; body: BillBody })
  | (EntryBase & { kind: "amendment"; body: AmendmentBody })
  | (EntryBase & { kind: "no-confidence"; body: NoConfidenceBody });

export interface Decree {
  id: string;
  date: string;
  title: string;
  summary: string;
}

export interface Article {
  numeral: string;
  title: string;
  provisions: string[];
}

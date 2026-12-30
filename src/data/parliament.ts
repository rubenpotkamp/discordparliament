// Typed loaders. Edit the .json files beside this one, not this file.
import type { Decree, Office, Party, Term } from "@/lib/types";
import decreesJson from "./decrees.json";
import officesJson from "./offices.json";
import partiesJson from "./parties.json";
import termJson from "./term.json";

export const term = termJson as Term & { isSampleData: boolean };
export const parties: Party[] = partiesJson;
export const cabinet: Office[] = officesJson;
export const decrees: Decree[] = decreesJson;
export const IS_SAMPLE_DATA = term.isSampleData;

export const legislature = [
  { title: "Speaker of the House", note: "Neutral presiding officer who enforces decorum." },
  { title: "Party Leaders", note: "Lead their parties in debate and in coalition negotiations." },
  { title: "Members of Parliament", note: "Table, debate, amend and vote on legislation." },
  { title: "Upper House (optional)", note: "A further stage of review when convened." },
];

export const stateBodies = [
  { title: "Supreme Court Judges", note: "Independent constitutional review." },
  { title: "Electoral Council", note: "Certifies parties and audits elections." },
  { title: "Civil Servants", note: "Moderators and technical operations." },
  { title: "Verified Citizens", note: "Register parties, campaign, vote and petition." },
];

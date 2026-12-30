import type { Term } from "./types";

const DAY = 86_400_000;

export function termStatus(term: Term, now: Date = new Date()) {
  const opens = Date.parse(`${term.opens}T00:00:00Z`);
  const closes = Date.parse(`${term.closes}T00:00:00Z`);
  const t = now.getTime();
  const progress = Math.min(1, Math.max(0, (t - opens) / (closes - opens)));
  const daysLeft = Math.max(0, Math.ceil((closes - t) / DAY));
  const state = t < opens ? "Not yet open" : t >= closes ? "Election due" : daysLeft <= 14 ? "Election approaching" : "In session";
  return { progress, daysLeft, state };
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(`${iso}T00:00:00Z`));
}

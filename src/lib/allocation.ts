import type { AllocationMethod } from "./types";

export interface Ballot { id: string; votes: number }

/** Ties break by higher vote total, then by list order. */
export function allocateSeats(ballots: Ballot[], seats: number, method: AllocationMethod): Record<string, number> {
  const result: Record<string, number> = Object.fromEntries(ballots.map((b) => [b.id, 0]));
  const total = ballots.reduce((sum, b) => sum + b.votes, 0);
  if (total === 0) return result;

  if (method === "dhondt") {
    for (let i = 0; i < seats; i++) {
      let best = ballots[0];
      for (const b of ballots.slice(1)) {
        const q = b.votes / (result[b.id] + 1);
        const bestQ = best.votes / (result[best.id] + 1);
        if (q > bestQ || (q === bestQ && b.votes > best.votes)) best = b;
      }
      result[best.id] += 1;
    }
    return result;
  }

  // Largest remainder with the Hare quota, in integer arithmetic.
  let assigned = 0;
  const remainders = ballots.map((b) => {
    const whole = Math.floor((b.votes * seats) / total);
    result[b.id] = whole;
    assigned += whole;
    return { id: b.id, votes: b.votes, rest: (b.votes * seats) % total };
  });
  remainders.sort((a, b) => b.rest - a.rest || b.votes - a.votes);
  for (let i = 0; i < seats - assigned; i++) result[remainders[i].id] += 1;
  return result;
}

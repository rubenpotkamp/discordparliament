import { describe, expect, it } from "vitest";
import { parties, term } from "../src/data/parliament";
import { allocateSeats } from "../src/lib/allocation";
import { hemicycle } from "../src/lib/hemicycle";
import { amendmentMarkdown, countSeconders, splitForDiscord } from "../src/lib/markdown";
import { readSession, signSession } from "../src/lib/session";

const ballots = [{ id: "a", votes: 100 }, { id: "b", votes: 80 }, { id: "c", votes: 30 }, { id: "d", votes: 20 }];

describe("seat allocation", () => {
  it("applies D'Hondt", () => expect(allocateSeats(ballots, 8, "dhondt")).toEqual({ a: 4, b: 3, c: 1, d: 0 }));
  it("applies largest remainder", () => expect(allocateSeats(ballots, 8, "largest-remainder")).toEqual({ a: 3, b: 3, c: 1, d: 1 }));
  it("gives the sample coalition a majority", () => {
    const seats = allocateSeats(parties, term.totalSeats, term.method);
    expect(Object.values(seats).reduce((a, b) => a + b)).toBe(term.totalSeats);
    expect(term.coalition.reduce((n, id) => n + seats[id], 0)).toBeGreaterThan(term.totalSeats / 2);
  });
});

it("lays out every seat", () => {
  for (const n of [5, 13, 31, 75, 150]) expect(hemicycle(n).seats).toHaveLength(n);
});

it("splits long filings without losing words or exceeding the limit", () => {
  const text = Array.from({ length: 900 }, (_, i) => `word${i}${i % 40 === 39 ? "\n\n" : " "}`).join("").trim();
  const parts = splitForDiscord(text);
  expect(parts.length).toBeGreaterThan(1);
  expect(parts.every((p) => p.length <= 2000)).toBe(true);
  expect(parts.join(" ").split(/\s+/)).toEqual(text.split(/\s+/));
});

it("omits unused amendment text and neutralises mass pings", () => {
  const md = amendmentMarkdown("A-02", { parentBill: "DP-T03-001", mover: "@everyone", targetClause: "1", action: "STRIKE",
    currentText: "old", proposedText: "new", rationale: "r" });
  expect(md).not.toContain("Proposed Text");
  expect(md).not.toContain("@everyone");
});

it("rejects tampered or expired sessions", async () => {
  const secret = "x".repeat(32);
  const token = await signSession({ id: "1", username: "n", global_name: null, avatar: null, exp: Date.now() + 1000 }, secret);
  expect(await readSession(token, secret)).toMatchObject({ id: "1" });
  expect(await readSession(`${token}x`, secret)).toBeNull();
  expect(await readSession(token, "y".repeat(32))).toBeNull();
  expect(await readSession(token, secret, Date.now() + 5000)).toBeNull();
});

it("counts only distinct seconders other than the mover", () => {
  expect(countSeconders("A\nB", "M")).toBe(2);
  expect(countSeconders("A, a, M", "m")).toBe(1);
});

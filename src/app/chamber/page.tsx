import type { Metadata } from "next";
import { Chamber } from "@/components/Chamber";
import { cabinet, parties, term } from "@/data/parliament";
import { allocateSeats } from "@/lib/allocation";

export const metadata: Metadata = { title: "Chamber & Elections" };

const stages = [
  ["Registration", "Citizens register political parties. The Electoral Council certifies them."],
  ["Campaign", "Certified parties present their programmes and debate."],
  ["Vote", "Verified Citizens cast their ballots."],
  ["Certification", "The Electoral Council audits the count and allocates seats proportionally."],
  ["Formation", "Parties negotiate a coalition agreement (regeerakkoord) and form a Cabinet."],
  ["Sitting", "Parliament legislates and holds the Cabinet to account until the term ends."],
];

export default function ChamberPage() {
  const dhondt = allocateSeats(parties, term.totalSeats, "dhondt");
  const remainder = allocateSeats(parties, term.totalSeats, "largest-remainder");
  const official = term.method === "dhondt" ? dhondt : remainder;
  const totalVotes = parties.reduce((n, p) => n + p.votes, 0);

  // Coalition first, so government benches sit together on the left.
  const seated = parties
    .map((p) => ({ ...p, seats: official[p.id], inGovernment: term.coalition.includes(p.id), share: (100 * p.votes) / totalVotes }))
    .sort((a, b) => Number(b.inGovernment) - Number(a.inGovernment) || b.seats - a.seats);

  return (
    <div className="wrap py-12">
      <p className="eyebrow">Term {term.number}</p>
      <h1 className="mt-2">The Chamber</h1>
      <p className="mt-3 max-w-prose text-muted">{term.totalSeats} seats, allocated by {term.method === "dhondt" ? "the D’Hondt method" : "largest remainder"}.</p>
      <div className="mt-10"><Chamber parties={seated} total={term.totalSeats} /></div>

      <section aria-labelledby="allocation" className="mt-20">
        <h2 id="allocation">Allocation of seats</h2>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left [&_td]:pl-3 [&_th]:align-bottom">
            <thead className="border-b border-gold text-sm text-muted">
              <tr><th className="py-2 font-normal">Party</th><th className="font-normal">Votes</th><th className="font-normal">D’Hondt</th><th className="font-normal">Largest remainder</th></tr>
            </thead>
            <tbody>
              {parties.map((p) => (
                <tr key={p.id} className="border-b border-line">
                  <th scope="row" className="py-2 font-normal">{p.name}</th>
                  <td className="font-mono text-sm">{p.votes}</td>
                  <td className="font-mono text-sm">{dhondt[p.id]}</td>
                  <td className="font-mono text-sm">{remainder[p.id]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="cycle" className="mt-20">
        <h2 id="cycle">The three-month cycle</h2>
        <ol className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {stages.map(([name, text], i) => (
            <li key={name} className="bg-ground p-5">
              <p className="docket-id">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-2">{name}</h3>
              <p className="mt-1 text-muted">{text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-muted">If the Cabinet falls on a motion of no confidence, the chamber returns to formation or an early election (Article V).</p>
      </section>

      <section aria-labelledby="cabinet" className="mt-20">
        <h2 id="cabinet">The Cabinet</h2>
        <dl className="mt-6 grid border-t border-gold sm:grid-cols-2 sm:gap-x-10">
          {cabinet.map((o) => (
            <div key={o.title} className="border-b border-line py-3">
              <dt className="text-sm text-muted">{o.title}</dt><dd className="font-serif text-xl">{o.holder}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

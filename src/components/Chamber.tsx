"use client";

import { useState } from "react";
import { hemicycle } from "@/lib/hemicycle";
import type { Party } from "@/lib/types";

export interface SeatedParty extends Party { seats: number; inGovernment: boolean; share: number }

export function Chamber({ parties, total }: { parties: SeatedParty[]; total: number }) {
  const [selected, setSelected] = useState<string | null>(null);
  const { seats, radius } = hemicycle(total);
  const occupants = parties.flatMap((p) => Array.from({ length: p.seats }, () => p));
  const government = parties.filter((p) => p.inGovernment).reduce((n, p) => n + p.seats, 0);
  const majority = Math.floor(total / 2) + 1;
  const current = parties.find((p) => p.id === selected);
  const toggle = (id: string) => setSelected((s) => (s === id ? null : id));

  return (
    <div className="grid gap-10 lg:grid-cols-[3fr_2fr]">
      <figure>
        <svg viewBox="-108 -108 216 118" className="w-full" role="img"
          aria-label={`${total} seats. Coalition ${government}, opposition ${total - government}, majority ${majority}.`}>
          {seats.map((seat, i) => {
            const party = occupants[i];
            if (!party) return null;
            const dim = selected !== null && selected !== party.id;
            return (
              <circle key={i} cx={seat.x} cy={seat.y} r={party.inGovernment ? radius : radius - 0.7}
                fill={party.inGovernment ? party.color : "transparent"} stroke={party.color}
                strokeWidth={party.inGovernment ? 0 : 1.4} opacity={dim ? 0.2 : 1}
                className="cursor-pointer" onClick={() => toggle(party.id)}>
                <title>{party.name}</title>
              </circle>
            );
          })}
          <text x="0" y="-8" textAnchor="middle" className="fill-ivory font-serif" fontSize="18">{government} : {total - government}</text>
          <text x="0" y="3" textAnchor="middle" className="fill-gold font-mono" fontSize="5">MAJORITY {majority}</text>
        </svg>
        <figcaption className="mt-4 flex justify-center gap-8 text-sm text-muted">
          <span><span aria-hidden className="mr-2 inline-block size-3 rounded-full bg-ivory" />Coalition (filled)</span>
          <span><span aria-hidden className="mr-2 inline-block size-3 rounded-full border-2 border-ivory" />Opposition (ring)</span>
        </figcaption>
      </figure>

      <div>
        <h2 className="text-2xl">Parties</h2>
        <ul className="mt-3 border-t border-gold">
          {parties.map((p) => (
            <li key={p.id} className="border-b border-line">
              <button type="button" aria-pressed={selected === p.id} onClick={() => toggle(p.id)}
                className={`flex min-h-12 w-full items-center gap-3 px-2 text-left hover:bg-deep ${selected === p.id ? "bg-deep" : ""}`}>
                <span aria-hidden className="size-3 shrink-0 rounded-full border-2" style={{ borderColor: p.color, background: p.inGovernment ? p.color : "transparent" }} />
                <span className="flex-1">{p.name}</span>
                <span className="font-mono text-sm text-gold">{p.seats} seats</span>
              </button>
            </li>
          ))}
        </ul>
        <div aria-live="polite" className="mt-5 min-h-44 bg-deep p-5">
          {current ? (
            <>
              <p className="eyebrow">{current.inGovernment ? "Coalition" : "Opposition"} · {current.abbreviation}</p>
              <h3 className="mt-2">{current.name}</h3>
              <p className="mt-2 text-muted">{current.platform}</p>
              <p className="mt-3 text-sm">Leader: {current.leader}. {current.votes} votes ({current.share.toFixed(1)}%), {current.seats} of {total} seats.</p>
            </>
          ) : (
            <p className="text-muted">Select a party or a seat to see its standing.</p>
          )}
        </div>
      </div>
    </div>
  );
}

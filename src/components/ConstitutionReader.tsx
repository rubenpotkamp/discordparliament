"use client";

import { useState } from "react";
import { articles, enforcement, rulesOfOrder } from "@/data/constitution";

export function ConstitutionReader() {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const match = (...text: string[]) => !needle || text.join(" ").toLowerCase().includes(needle);

  const shownArticles = articles.filter((a) => match(`Article ${a.numeral}`, a.title, ...a.provisions));
  const shownRules = rulesOfOrder.filter((r) => match("Rules of Order", r.title, r.text));
  const shownPaths = enforcement.filter((e) => match("enforcement appeal", e.title, ...e.path));
  const count = shownArticles.length + shownRules.length + shownPaths.length;

  const anchor = (id: string, label: string) => (
    <a href={`#${id}`} className="hover:text-gold hover:underline">{label}</a>
  );

  return (
    <>
      <label className="label mt-8">Search the text
        <input type="search" className="field font-normal" value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <p role="status" className="mt-3 text-sm text-muted">{needle ? `${count} matching sections` : ""}</p>
      <nav aria-label="Contents" className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {shownArticles.map((a) => <span key={a.numeral}>{anchor(`article-${a.numeral}`, `Article ${a.numeral}`)}</span>)}
        {shownRules.length > 0 && anchor("rules-of-order", "Rules of Order")}
        {shownPaths.length > 0 && anchor("enforcement", "Enforcement & appeals")}
      </nav>

      {shownArticles.map((a) => (
        <section key={a.numeral} id={`article-${a.numeral}`} className="mt-10 scroll-mt-6 border-t border-gold pt-5">
          <p className="docket-id">Article {a.numeral}</p>
          <h2 className="mt-1 text-2xl">{anchor(`article-${a.numeral}`, a.title)}</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 marker:text-gold">
            {a.provisions.map((p) => <li key={p}>{p}</li>)}
          </ol>
        </section>
      ))}

      {shownRules.length > 0 && (
        <section id="rules-of-order" className="mt-16 scroll-mt-6">
          <h2>{anchor("rules-of-order", "Rules of Order")}</h2>
          <dl className="mt-5 border-t border-gold">
            {shownRules.map((r) => (
              <div key={r.title} className="border-b border-line py-4">
                <dt className="font-serif text-xl">{r.title}</dt>
                <dd className="text-muted">{r.text}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {shownPaths.length > 0 && (
        <section id="enforcement" className="mt-16 scroll-mt-6">
          <h2>{anchor("enforcement", "Enforcement & appeals")}</h2>
          {shownPaths.map((e) => (
            <div key={e.id} id={e.id} className="mt-5 scroll-mt-6 border-t border-line pt-4">
              <h3>{anchor(e.id, e.title)}</h3>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted marker:text-gold">
                {e.path.map((step) => <li key={step}>{step}</li>)}
              </ol>
            </div>
          ))}
        </section>
      )}
      {count === 0 && <p className="mt-10 text-muted">No provision matches that search.</p>}
    </>
  );
}

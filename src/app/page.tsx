import Image from "next/image";
import Link from "next/link";
import { cabinet, decrees, legislature, stateBodies, term } from "@/data/parliament";
import { formatDate, termStatus } from "@/lib/term";

export default async function Home({ searchParams }: { searchParams: Promise<{ signin?: string }> }) {
  const { signin } = await searchParams;
  const status = termStatus(term);
  const invite = process.env.DISCORD_INVITE_URL;
  const percent = Math.round(status.progress * 100);

  const branches = [
    { name: "Executive", body: "The Cabinet", items: cabinet.map((o) => o.title) },
    { name: "Legislative", body: "Parliament", items: legislature.map((o) => o.title) },
    { name: "Non-Partisan", body: "State & Staff", items: stateBodies.map((o) => o.title) },
  ];

  return (
    <div className="wrap">
      {signin === "failed" && <p role="alert" className="mt-6 border border-gold p-3">Discord sign-in did not complete. Please try again.</p>}

      {/* The box matches the artwork's 16:9 ratio, so object-cover never crops the wordmark or emblem. */}
      <div className="relative mt-8 aspect-video w-full overflow-hidden border border-line">
        <Image src="/brand/banner.png" alt="The Discord Parliament" fill priority unoptimized className="object-cover" />
      </div>

      <section className="grid gap-10 py-14 lg:grid-cols-[3fr_2fr]">
        <div>
          <p className="eyebrow">State Gazette</p>
          <h1 className="mt-3">A parliament, conducted in earnest.</h1>
          <p className="mt-5 max-w-prose text-muted">
            The Discord Parliament is a proportional-representation virtual parliament. Every three months, citizens
            register parties, campaign and vote. Seats follow the vote, coalitions negotiate, and a Cabinet governs
            while answering to the chamber.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            {invite ? (
              <a className="btn-solid" href={invite} rel="noopener noreferrer" target="_blank">Join on Discord</a>
            ) : (
              <button className="btn" disabled>Discord invite not yet configured</button>
            )}
            <Link className="btn" href="/chamber">View the chamber</Link>
          </div>
        </div>

        <aside aria-label="Current term" className="border-y border-gold py-6">
          <p className="eyebrow">Term {term.number} · {term.code}</p>
          <p className="mt-3 font-serif text-3xl">{status.state}</p>
          <div className="mt-5 h-1 bg-deep" role="progressbar" aria-label="Term elapsed" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
            <div className="h-full bg-gold" style={{ width: `${percent}%` }} />
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-y-3 text-sm">
            <div><dt className="text-muted">Opened</dt><dd>{formatDate(term.opens)}</dd></div>
            <div><dt className="text-muted">Next term</dt><dd>{formatDate(term.closes)}</dd></div>
            <div><dt className="text-muted">Days remaining</dt><dd>{status.daysLeft}</dd></div>
            <div><dt className="text-muted">Government</dt><dd>{term.coalitionName}</dd></div>
          </dl>
        </aside>
      </section>

      <section aria-labelledby="branches" className="py-10">
        <h2 id="branches">The institution</h2>
        <div className="mt-8 grid gap-px border border-line bg-line md:grid-cols-3">
          {branches.map((branch) => (
            <article key={branch.name} className="bg-ground p-6">
              <p className="eyebrow">{branch.name}</p>
              <h3 className="mt-2 text-2xl">{branch.body}</h3>
              <ul className="mt-4 divide-y divide-line">
                {branch.items.map((item) => <li key={item} className="py-2">{item}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="decrees" className="py-10">
        <h2 id="decrees">Recent decrees</h2>
        <ol className="mt-6 border-t border-gold">
          {decrees.map((decree) => (
            <li key={decree.id} className="grid gap-2 border-b border-line py-5 md:grid-cols-[13rem_1fr]">
              <div>
                <p className="docket-id">{decree.id}</p>
                <time dateTime={decree.date} className="text-sm text-muted">{formatDate(decree.date)}</time>
              </div>
              <div>
                <h3>{decree.title}</h3>
                <p className="text-muted">{decree.summary}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

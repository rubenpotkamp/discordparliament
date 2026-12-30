import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import "@fontsource-variable/eb-garamond";
import "@fontsource-variable/source-sans-3";
import "@fontsource/ibm-plex-mono";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { IS_SAMPLE_DATA } from "@/data/parliament";
import { getSession } from "@/lib/auth";
import { oauthConfig } from "@/lib/session";

// Term status, sign-in state and runtime variables are evaluated per request.
export const dynamic = "force-dynamic";

const description = "A formal, proportional-representation virtual parliament running on Discord.";

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
    title: { default: "The Discord Parliament", template: "%s · The Discord Parliament" },
    description,
    openGraph: { title: "The Discord Parliament", description, type: "website", siteName: "The Discord Parliament" },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = { themeColor: "#0c121a" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const config = oauthConfig();
  const session = await getSession();

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-gold focus:p-3 focus:text-deep">
          Skip to content
        </a>
        <header className="border-b border-line bg-deep">
          <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
            <Link href="/" className="flex items-center gap-3">
              <Image src="/brand/emblem.png" alt="" width={44} height={44} unoptimized />
              <span className="font-serif text-xl">The Discord Parliament</span>
            </Link>
            <Nav />
            {config && !session ? (
              <a href="/api/auth/login" className="text-sm underline underline-offset-4 hover:text-gold">Sign in with Discord</a>
            ) : (
              <Link href="/account" className="text-sm underline underline-offset-4 hover:text-gold">
                {session ? session.global_name || session.username : "Account"}
              </Link>
            )}
          </div>
        </header>
        {IS_SAMPLE_DATA && (
          <p className="border-b border-line px-5 py-2 text-center text-sm text-muted">
            Preview edition. Parties, members, votes and filings shown are sample records.
          </p>
        )}
        <main id="main" className="flex-1">{children}</main>
        <footer className="mt-24 border-t border-line bg-deep">
          <div className="wrap flex flex-col gap-2 py-8 text-sm text-muted sm:flex-row sm:justify-between">
            <p className="font-serif text-base text-ivory">The Discord Parliament</p>
            <p>A virtual parliament conducted on Discord. Not affiliated with Discord Inc.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}

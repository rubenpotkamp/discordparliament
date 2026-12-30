import type { Metadata } from "next";
import { ConstitutionReader } from "@/components/ConstitutionReader";

export const metadata: Metadata = { title: "Constitution & Standing Orders" };

export default function ConstitutionPage() {
  return (
    <div className="wrap max-w-3xl py-12">
      <p className="eyebrow">Summary edition</p>
      <h1 className="mt-2">Constitution &amp; Standing Orders</h1>
      <p className="mt-3 text-muted">A summary of the principal provisions. Where it differs from the ratified text, the ratified text governs.</p>
      <ConstitutionReader />
    </div>
  );
}

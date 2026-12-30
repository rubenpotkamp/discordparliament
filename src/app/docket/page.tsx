import type { Metadata } from "next";
import { DocketList } from "@/components/DocketList";
import { docket } from "@/data/docket";

export const metadata: Metadata = { title: "Legislative Docket" };

export default function DocketPage() {
  return (
    <div className="wrap py-12">
      <p className="eyebrow">Archive</p>
      <h1 className="mt-2">Legislative Docket</h1>
      <DocketList entries={docket} />
    </div>
  );
}

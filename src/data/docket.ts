// Typed loader. Add filings in docket.json.
import type { DocketEntry } from "@/lib/types";
import docketJson from "./docket.json";

export const docket = docketJson as DocketEntry[];

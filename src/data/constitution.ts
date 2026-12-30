// Typed loader. Edit constitution.json. Wording is a summary until replaced with the ratified text.
import type { Article } from "@/lib/types";
import data from "./constitution.json";

export const articles: Article[] = data.articles;
export const rulesOfOrder = data.rulesOfOrder;
export const enforcement = data.enforcement;

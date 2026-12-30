"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/", "Gazette"],
  ["/chamber", "Chamber"],
  ["/docket", "Docket"],
  ["/studio", "Filing Studio"],
  ["/constitution", "Constitution"],
] as const;

export function Nav() {
  const path = usePathname();
  return (
    <nav aria-label="Primary" className="order-last w-full lg:order-none lg:w-auto">
      <ul className="flex flex-wrap gap-x-5">
        {links.map(([href, label]) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined}
                className={`inline-block border-b py-2 ${active ? "border-gold text-gold" : "border-transparent hover:border-line"}`}>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_CATEGORIES, CATEGORY_META } from "@/data/index";

const NAV = [
  ...NAV_CATEGORIES.slice(0, 6).map((key) => ({
    href: CATEGORY_META[key].href,
    label: CATEGORY_META[key].label,
  })),
  { href: "/modifiers", label: "修正" },
  { href: "/guides", label: "技巧" },
  { href: "/search", label: "搜索" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname() || "/";

  return (
    <header className="site-hud sticky top-0 z-40">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:py-3">
        <Link href="/" className="group flex min-w-0 items-center gap-2 sm:gap-3">
          <span className="stat-chip mult font-pixel text-[10px]">X</span>
          <span className="balatro-title-sm truncate text-lg sm:text-2xl">小丑牌 Wiki</span>
        </Link>
        <nav className="hidden items-center gap-2 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href + item.label}
              href={item.href}
              className={`nav-pill ${
                isActive(pathname, item.href) ? "ring-2 ring-[var(--chip-gold)] brightness-125" : ""
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/search" className="btn-game btn-money shrink-0 text-sm lg:hidden">
          搜索
        </Link>
      </div>
      <div className="nav-scroll mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-2.5 lg:hidden">
        {NAV.filter((item) => item.href !== "/search").map((item) => (
          <Link
            key={`m-${item.href}-${item.label}`}
            href={item.href}
            className={`nav-pill whitespace-nowrap ${
              isActive(pathname, item.href) ? "ring-2 ring-[var(--chip-gold)] brightness-125" : ""
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </header>
  );
}

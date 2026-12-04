"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Search } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { useSearch } from "./SearchProvider";

export function Header() {
  const pathname = usePathname();
  const { openSearch } = useSearch();

  const navItems = [
    { href: "/devops", label: "DevOps", active: pathname.startsWith("/devops") },
    { href: "/ai-ml", label: "AI / ML", active: pathname.startsWith("/ai-ml") },
    { href: "/map", label: "Big Picture", active: pathname.startsWith("/map") },
    { href: "/search", label: "Search", active: pathname.startsWith("/search") },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-[#fafafa]/85 backdrop-blur-md dark:border-zinc-800/70 dark:bg-[#09090b]/85">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-base">Dash</span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-1 sm:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3 py-1 text-[13px] font-medium transition-colors ${
                  item.active
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openSearch}
            className="inline-flex h-8 items-center gap-2 rounded-full border border-zinc-200/80 bg-white px-3 text-xs text-zinc-500 transition-colors hover:border-zinc-300 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 sm:inline dark:bg-zinc-800 dark:text-zinc-400">
              ⌘K
            </kbd>
          </button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

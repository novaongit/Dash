import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface ConceptNavItem {
  title: string;
  href: string;
}

export function ConceptNav({
  prev,
  next,
}: {
  prev: ConceptNavItem | null;
  next: ConceptNavItem | null;
}) {
  return (
    <nav
      aria-label="Domain concept navigation"
      className="grid gap-3 border-t border-zinc-200/80 pt-6 sm:grid-cols-2 dark:border-zinc-800/80"
    >
      {prev ? (
        <Link
          href={prev.href}
          className="group flex items-center gap-3 rounded-2xl border border-zinc-200/80 bg-white p-4 transition-colors hover:border-zinc-300 dark:border-zinc-800/80 dark:bg-zinc-900/40 dark:hover:border-zinc-700"
        >
          <ArrowLeft
            className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-hover:-translate-x-0.5 group-hover:text-zinc-700 dark:group-hover:text-zinc-200"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-zinc-400 uppercase">
              Previous
            </div>
            <div className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {prev.title}
            </div>
          </div>
        </Link>
      ) : (
        <div />
      )}

      {next ? (
        <Link
          href={next.href}
          className="group flex items-center justify-end gap-3 rounded-2xl border border-zinc-200/80 bg-white p-4 text-right transition-colors hover:border-zinc-300 dark:border-zinc-800/80 dark:bg-zinc-900/40 dark:hover:border-zinc-700"
        >
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-zinc-400 uppercase">
              Next up
            </div>
            <div className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {next.title}
            </div>
          </div>
          <ArrowRight
            className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-zinc-700 dark:group-hover:text-zinc-200"
            aria-hidden="true"
          />
        </Link>
      ) : (
        <div />
      )}
    </nav>
  );
}

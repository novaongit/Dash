import Link from "next/link";
import { GitCompareArrows, ArrowUpRight } from "lucide-react";
import { getNicheTheme, type ActiveNicheSlug } from "@/lib/niches";
import { NicheBadge } from "@/components/NicheBadge";

export interface CrossLinkCardItem {
  id: string;
  title: string;
  href: string;
  niche: ActiveNicheSlug;
  domainTitle: string;
  note: string;
}

export function CrossLinksPanel({
  crossLinks,
}: {
  crossLinks: CrossLinkCardItem[];
}) {
  if (crossLinks.length === 0) return null;

  return (
    <section
      aria-labelledby="across-niches-heading"
      className="space-y-3 pt-2"
    >
      <div className="flex items-center gap-2">
        <GitCompareArrows
          className="h-4 w-4 text-zinc-500 dark:text-zinc-400"
          aria-hidden="true"
        />
        <h2
          id="across-niches-heading"
          className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400"
        >
          Across niches
        </h2>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {crossLinks.map((link) => {
          const targetTheme = getNicheTheme(link.niche);
          return (
            <Link
              key={link.id}
              href={link.href}
              className={`group flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white p-4 transition-all dark:border-zinc-800/80 dark:bg-zinc-900/50 dark:hover:bg-zinc-900 ${targetTheme.borderHoverClass}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <NicheBadge niche={link.niche} />
                  <ArrowUpRight
                    className="h-4 w-4 text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-zinc-700 dark:text-zinc-600 dark:group-hover:text-zinc-200"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {link.title}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {link.domainTitle}
                </p>
              </div>
              <p className="mt-2.5 text-xs leading-5 text-zinc-600 dark:text-zinc-300">
                {link.note}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

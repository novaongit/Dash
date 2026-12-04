"use client";

import Link from "next/link";
import { CheckCircle2, ChevronRight } from "lucide-react";
import { getNicheTheme, type ActiveNicheSlug } from "@/lib/niches";
import { useProgress } from "@/components/ProgressProvider";

export interface JourneyDomainItem {
  slug: string;
  title: string;
  order: number;
  href: string;
  conceptIds: string[];
}

export function NicheDomainJourney({
  niche,
  domains,
}: {
  niche: ActiveNicheSlug;
  domains: JourneyDomainItem[];
}) {
  const { hydrated, countCompleted } = useProgress();
  const theme = getNicheTheme(niche);

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800/80 dark:bg-zinc-900/40">
      <div className="mb-3 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
        Learning sequence
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {domains.map((domain, index) => {
          const completed = hydrated ? countCompleted(domain.conceptIds) : 0;
          const total = domain.conceptIds.length;
          const done = hydrated && total > 0 && completed === total;

          return (
            <div key={domain.slug} className="flex items-center gap-2">
              <Link
                href={domain.href}
                className={`inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50/70 px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-white dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-200 dark:hover:bg-zinc-900 ${theme.borderHoverClass}`}
              >
                {done ? (
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-emerald-500"
                    aria-hidden="true"
                  />
                ) : (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${theme.dotClass}`}
                    aria-hidden="true"
                  />
                )}
                <span>
                  {domain.order}. {domain.title}
                </span>
                <span className="text-[11px] text-zinc-400 tabular-nums dark:text-zinc-500">
                  {completed}/{total}
                </span>
              </Link>
              {index < domains.length - 1 && (
                <ChevronRight
                  className="h-3.5 w-3.5 text-zinc-300 dark:text-zinc-700"
                  aria-hidden="true"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

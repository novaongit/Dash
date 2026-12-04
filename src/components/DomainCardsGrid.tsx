"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { getNicheTheme, type ActiveNicheSlug } from "@/lib/niches";
import { useProgress } from "./ProgressProvider";
import { ProgressBar } from "./ProgressBar";
import { DomainIcon } from "./DomainIcon";

export interface DomainCardItem {
  slug: string;
  title: string;
  description: string;
  order: number;
  icon: string;
  href: string;
  conceptIds: string[];
}

export function DomainCardsGrid({
  niche,
  domains,
}: {
  niche: ActiveNicheSlug;
  domains: DomainCardItem[];
}) {
  const { hydrated, countCompleted } = useProgress();
  const theme = getNicheTheme(niche);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {domains.map((domain) => {
        const completed = hydrated ? countCompleted(domain.conceptIds) : 0;
        const total = domain.conceptIds.length;
        const isAllDone = hydrated && total > 0 && completed === total;

        return (
          <Link
            key={domain.slug}
            href={domain.href}
            className={`group flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white p-5 transition-all dark:border-zinc-800/80 dark:bg-zinc-900/50 dark:hover:bg-zinc-900 ${theme.borderHoverClass}`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${theme.softBgClass} ${theme.textClass}`}
                >
                  <DomainIcon name={domain.icon} className="h-4 w-4" />
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {isAllDone && (
                    <CheckCircle2
                      className="h-3.5 w-3.5 text-emerald-500"
                      aria-hidden="true"
                    />
                  )}
                  {total} {total === 1 ? "concept" : "concepts"}
                </span>
              </div>

              <h2 className="mt-4 text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                {domain.order}. {domain.title}
              </h2>
              <p className="mt-1.5 text-sm leading-6 text-zinc-600 dark:text-zinc-300">
                {domain.description}
              </p>
            </div>

            <div className="mt-5 space-y-3">
              <ProgressBar completed={completed} total={total} niche={niche} />
              <div
                className={`inline-flex items-center gap-1 text-xs font-medium ${theme.textClass}`}
              >
                Open domain
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

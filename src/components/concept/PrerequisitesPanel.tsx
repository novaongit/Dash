"use client";

import Link from "next/link";
import { AlertTriangle, CheckCircle2, ArrowUpRight } from "lucide-react";
import { useProgress } from "@/components/ProgressProvider";

export interface LinkedConceptSummary {
  id: string;
  title: string;
  href: string;
  domainTitle: string;
}

export function PrerequisitesPanel({
  prerequisites,
}: {
  prerequisites: LinkedConceptSummary[];
}) {
  const { hydrated, isCompleted } = useProgress();

  if (prerequisites.length === 0) return null;

  const missingCount = hydrated
    ? prerequisites.filter((p) => !isCompleted(p.id)).length
    : 0;

  return (
    <section
      aria-labelledby="prerequisites-heading"
      className="rounded-2xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800/80 dark:bg-zinc-900/40"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="prerequisites-heading"
          className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400"
        >
          Prerequisites
        </h2>
        {hydrated && missingCount > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-300">
            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
            Read first ({missingCount} remaining)
          </span>
        )}
      </div>

      {hydrated && missingCount > 0 && (
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          Quick skim of these foundational ideas makes this page click faster:
        </p>
      )}

      <ul className="mt-3 flex flex-wrap gap-2">
        {prerequisites.map((prereq) => {
          const done = hydrated && isCompleted(prereq.id);
          return (
            <li key={prereq.id}>
              <Link
                href={prereq.href}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:border-zinc-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-700"
              >
                {done ? (
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-emerald-500"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertTriangle
                    className="h-3.5 w-3.5 text-amber-500"
                    aria-hidden="true"
                  />
                )}
                <span>{prereq.title}</span>
                <span className="text-zinc-400 dark:text-zinc-500">
                  · {prereq.domainTitle}
                </span>
                <ArrowUpRight className="h-3 w-3 text-zinc-400" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

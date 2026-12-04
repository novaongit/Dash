"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Circle, Clock } from "lucide-react";
import type { ActiveNicheSlug } from "@/lib/niches";
import { useProgress } from "./ProgressProvider";
import { ProgressBar } from "./ProgressBar";
import { LevelBadge } from "./LevelBadge";

export interface DomainConceptRow {
  id: string;
  title: string;
  summary: string;
  order: number;
  level: "beginner" | "intermediate";
  href: string;
  readingMinutes: number;
  crossLinkCount: number;
}

export function DomainConceptList({
  niche,
  concepts,
}: {
  niche: ActiveNicheSlug;
  concepts: DomainConceptRow[];
}) {
  const { hydrated, isCompleted, countCompleted } = useProgress();
  const completed = hydrated
    ? countCompleted(concepts.map((c) => c.id))
    : 0;

  return (
    <div className="space-y-6">
      <div className="max-w-sm">
        <ProgressBar
          completed={completed}
          total={concepts.length}
          niche={niche}
          label="Domain progress"
        />
      </div>

      <ol className="divide-y divide-zinc-200/80 overflow-hidden rounded-2xl border border-zinc-200/80 bg-white dark:divide-zinc-800/80 dark:border-zinc-800/80 dark:bg-zinc-900/50">
        {concepts.map((concept) => {
          const done = hydrated && isCompleted(concept.id);
          return (
            <li key={concept.id}>
              <Link
                href={concept.href}
                className="group flex items-start justify-between gap-4 p-5 transition-colors hover:bg-zinc-50/80 dark:hover:bg-zinc-900"
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  <div className="mt-0.5 shrink-0">
                    {done ? (
                      <CheckCircle2
                        className="h-5 w-5 text-emerald-500"
                        aria-label="Completed"
                      />
                    ) : (
                      <Circle
                        className="h-5 w-5 text-zinc-300 dark:text-zinc-700"
                        aria-label="Not completed"
                      />
                    )}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-zinc-400 tabular-nums dark:text-zinc-500">
                        0{concept.order}
                      </span>
                      <h2 className="text-base font-semibold text-zinc-900 transition-colors group-hover:text-sky-600 dark:text-zinc-100 dark:group-hover:text-sky-400">
                        {concept.title}
                      </h2>
                      <LevelBadge level={concept.level} />
                    </div>
                    <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-300">
                      {concept.summary}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs text-zinc-400 dark:text-zinc-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {concept.readingMinutes} min
                      </span>
                      {concept.crossLinkCount > 0 && (
                        <span>
                          {concept.crossLinkCount} cross-niche{" "}
                          {concept.crossLinkCount === 1 ? "bridge" : "bridges"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <ArrowRight
                  className="mt-1 h-4 w-4 shrink-0 text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:text-zinc-700 dark:text-zinc-600 dark:group-hover:text-zinc-200"
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

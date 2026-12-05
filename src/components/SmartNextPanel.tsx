"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import type { SemanticCorpus } from "@/lib/ml/tfidf";
import {
  recommendNextLessons,
  type RecommenderConcept,
} from "@/lib/ml/recommender";
import { useProgress } from "./ProgressProvider";
import { NicheBadge } from "./NicheBadge";

export function SmartNextPanel({
  concepts,
  semanticCorpus,
}: {
  concepts: RecommenderConcept[];
  semanticCorpus: SemanticCorpus;
}) {
  const { hydrated, completedIds, lastVisited } = useProgress();

  const recommendations = useMemo(() => {
    if (!hydrated || completedIds.length === 0) return [];
    return recommendNextLessons(
      concepts,
      completedIds,
      lastVisited?.id ?? null,
      semanticCorpus,
      3
    );
  }, [hydrated, concepts, completedIds, lastVisited, semanticCorpus]);

  if (!hydrated || recommendations.length === 0) return null;

  return (
    <section
      aria-labelledby="smart-next-heading"
      className="rounded-2xl border border-zinc-200/80 bg-white p-6 dark:border-zinc-800/80 dark:bg-zinc-900/40"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles
            className="h-4 w-4 text-violet-500"
            aria-hidden="true"
          />
          <h2
            id="smart-next-heading"
            className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
          >
            Recommended next for you
          </h2>
        </div>
        <span className="text-xs text-zinc-400 dark:text-zinc-500">
          Based on your {completedIds.length} completed{" "}
          {completedIds.length === 1 ? "lesson" : "lessons"}
        </span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {recommendations.map(({ concept, reason }) => (
          <Link
            key={concept.id}
            href={concept.href}
            className="group flex flex-col justify-between rounded-xl border border-zinc-200/70 bg-zinc-50/70 p-4 transition-colors hover:border-zinc-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-950/50 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <NicheBadge niche={concept.niche} />
                <ArrowRight
                  className="h-3.5 w-3.5 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-zinc-700 dark:group-hover:text-zinc-200"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-2.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {concept.title}
              </h3>
              <p className="mt-1 text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                {concept.domainTitle}
              </p>
            </div>
            <p className="mt-3 text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
              {reason}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

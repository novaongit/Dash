"use client";

import Link from "next/link";
import { CheckCircle2, Link2 } from "lucide-react";
import { useProgress } from "@/components/ProgressProvider";
import type { LinkedConceptSummary } from "./PrerequisitesPanel";

export function RelatedConceptsPanel({
  related,
}: {
  related: LinkedConceptSummary[];
}) {
  const { hydrated, isCompleted } = useProgress();

  if (related.length === 0) return null;

  return (
    <section aria-labelledby="related-concepts-heading" className="space-y-3">
      <div className="flex items-center gap-2">
        <Link2
          className="h-4 w-4 text-zinc-500 dark:text-zinc-400"
          aria-hidden="true"
        />
        <h2
          id="related-concepts-heading"
          className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400"
        >
          Related concepts
        </h2>
      </div>
      <ul className="flex flex-wrap gap-2">
        {related.map((item) => {
          const done = hydrated && isCompleted(item.id);
          return (
            <li key={item.id}>
              <Link
                href={item.href}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-200 dark:hover:border-zinc-700"
              >
                {done && (
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-emerald-500"
                    aria-hidden="true"
                  />
                )}
                <span>{item.title}</span>
                <span className="text-zinc-400 dark:text-zinc-500">
                  · {item.domainTitle}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

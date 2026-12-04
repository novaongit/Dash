"use client";

import { useEffect } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import type { ActiveNicheSlug } from "@/lib/niches";
import { useProgress } from "@/components/ProgressProvider";

interface MarkCompleteButtonProps {
  conceptId: string;
  conceptTitle: string;
  conceptHref: string;
  niche: ActiveNicheSlug;
  domainTitle: string;
}

export function MarkCompleteButton({
  conceptId,
  conceptTitle,
  conceptHref,
  niche,
  domainTitle,
}: MarkCompleteButtonProps) {
  const { hydrated, isCompleted, toggleComplete, recordVisit } = useProgress();
  const completed = hydrated && isCompleted(conceptId);

  useEffect(() => {
    recordVisit({
      id: conceptId,
      title: conceptTitle,
      href: conceptHref,
      niche,
      domainTitle,
    });
  }, [conceptId, conceptTitle, conceptHref, niche, domainTitle, recordVisit]);

  return (
    <button
      type="button"
      onClick={() => toggleComplete(conceptId)}
      aria-pressed={completed}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
        completed
          ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
          : "border-zinc-900 bg-zinc-900 text-white hover:bg-zinc-700 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      }`}
    >
      {completed ? (
        <>
          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          Completed
        </>
      ) : (
        <>
          <Circle className="h-4 w-4 opacity-70" aria-hidden="true" />
          Mark as complete
        </>
      )}
    </button>
  );
}

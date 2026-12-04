"use client";

import Link from "next/link";
import { ArrowRight, PlayCircle } from "lucide-react";
import { getNicheTheme, type ActiveNicheSlug } from "@/lib/niches";
import { useProgress } from "./ProgressProvider";

export interface ContinueCandidate {
  id: string;
  title: string;
  href: string;
  niche: ActiveNicheSlug;
  domainTitle: string;
}

interface ContinueButtonProps {
  orderedConcepts: ContinueCandidate[];
  nicheFilter?: ActiveNicheSlug;
}

export function ContinueButton({
  orderedConcepts,
  nicheFilter,
}: ContinueButtonProps) {
  const { hydrated, lastVisited, isCompleted } = useProgress();

  if (!hydrated) return null;

  const scopedConcepts = nicheFilter
    ? orderedConcepts.filter((c) => c.niche === nicheFilter)
    : orderedConcepts;

  if (scopedConcepts.length === 0) return null;

  const matchingLastVisited =
    lastVisited &&
    (!nicheFilter || lastVisited.niche === nicheFilter) &&
    scopedConcepts.some((c) => c.id === lastVisited.id)
      ? lastVisited
      : null;

  const hasAnyProgress =
    matchingLastVisited !== null ||
    scopedConcepts.some((c) => isCompleted(c.id));

  if (!hasAnyProgress) return null;

  let target: ContinueCandidate | undefined;

  if (matchingLastVisited && !isCompleted(matchingLastVisited.id)) {
    target = scopedConcepts.find((c) => c.id === matchingLastVisited.id);
  }

  if (!target) {
    target = scopedConcepts.find((c) => !isCompleted(c.id));
  }

  if (!target) {
    target = matchingLastVisited
      ? scopedConcepts.find((c) => c.id === matchingLastVisited.id)
      : scopedConcepts[0];
  }

  if (!target) return null;

  const theme = getNicheTheme(target.niche);
  const allDone = scopedConcepts.every((c) => isCompleted(c.id));

  return (
    <Link
      href={target.href}
      className={`group inline-flex items-center gap-3 rounded-full border border-zinc-200/90 bg-white px-4 py-2 text-left transition-colors dark:border-zinc-800 dark:bg-zinc-900 ${theme.borderHoverClass}`}
    >
      <PlayCircle
        className={`h-4 w-4 shrink-0 ${theme.textClass}`}
        aria-hidden="true"
      />
      <span className="truncate text-xs text-zinc-500 dark:text-zinc-400">
        {allDone ? "Review:" : "Continue:"}{" "}
        <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
          {target.title}
        </strong>{" "}
        <span className="hidden sm:inline">· {target.domainTitle}</span>
      </span>
      <ArrowRight
        className="h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-zinc-700 dark:group-hover:text-zinc-200"
        aria-hidden="true"
      />
    </Link>
  );
}

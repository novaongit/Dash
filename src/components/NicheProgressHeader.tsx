"use client";

import type { ActiveNicheSlug } from "@/lib/niches";
import { useProgress } from "./ProgressProvider";
import { ProgressBar } from "./ProgressBar";

export function NicheProgressHeader({
  niche,
  conceptIds,
}: {
  niche: ActiveNicheSlug;
  conceptIds: string[];
}) {
  const { hydrated, countCompleted } = useProgress();
  const completed = hydrated ? countCompleted(conceptIds) : 0;

  return (
    <div className="max-w-md">
      <ProgressBar
        completed={completed}
        total={conceptIds.length}
        niche={niche}
        label="Niche progress"
      />
    </div>
  );
}

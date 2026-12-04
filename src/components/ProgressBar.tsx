"use client";

import { getNicheTheme, type ActiveNicheSlug } from "@/lib/niches";

interface ProgressBarProps {
  completed: number;
  total: number;
  niche: ActiveNicheSlug;
  label?: string;
  showText?: boolean;
}

export function ProgressBar({
  completed,
  total,
  niche,
  label,
  showText = true,
}: ProgressBarProps) {
  const theme = getNicheTheme(niche);
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="space-y-1.5">
      {(label || showText) && (
        <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
          {label ? <span className="font-medium">{label}</span> : <span />}
          {showText && (
            <span className="tabular-nums">
              {completed}/{total} ({percent}%)
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Learning progress"}
        className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/80 dark:bg-zinc-800"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${theme.progressBarClass}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

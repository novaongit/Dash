"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getNicheTheme, type ActiveNicheSlug } from "@/lib/niches";
import { useProgress } from "./ProgressProvider";
import { ProgressBar } from "./ProgressBar";
import { NicheBadge } from "./NicheBadge";

interface NicheProgressCardProps {
  slug: ActiveNicheSlug;
  title: string;
  description: string;
  href: string;
  domainNames: string[];
  conceptIds: string[];
}

export function NicheProgressCard({
  slug,
  title,
  description,
  href,
  domainNames,
  conceptIds,
}: NicheProgressCardProps) {
  const { hydrated, countCompleted } = useProgress();
  const theme = getNicheTheme(slug);
  const completed = hydrated ? countCompleted(conceptIds) : 0;

  return (
    <Link
      href={href}
      className={`group flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white p-6 transition-all hover:bg-white dark:border-zinc-800/80 dark:bg-zinc-900/50 dark:hover:bg-zinc-900 ${theme.borderHoverClass}`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <NicheBadge niche={slug} />
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            {domainNames.length} domains · {conceptIds.length} concepts
          </span>
        </div>

        <h2 className="mt-4 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-300">
          {description}
        </p>

        <p className="mt-4 text-xs text-zinc-400 dark:text-zinc-500">
          {domainNames.join(" → ")}
        </p>
      </div>

      <div className="mt-6 space-y-4">
        <ProgressBar
          completed={completed}
          total={conceptIds.length}
          niche={slug}
        />

        <div
          className={`inline-flex items-center gap-1.5 text-sm font-medium ${theme.textClass}`}
        >
          Start {title}
          <ArrowRight
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </div>
      </div>
    </Link>
  );
}

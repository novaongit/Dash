"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass } from "lucide-react";
import { getNicheTheme, type ActiveNicheSlug } from "@/lib/niches";
import { useProgress } from "@/components/ProgressProvider";

export interface FlowNode {
  id: string;
  title: string;
  href: string;
  niche: ActiveNicheSlug;
  domainTitle: string;
}

interface ConceptConnectionFlowProps {
  currentTitle: string;
  currentNiche: ActiveNicheSlug;
  currentDomainTitle: string;
  prerequisites: FlowNode[];
  unlocks: FlowNode[];
  crossLinks: Array<FlowNode & { note: string }>;
}

export function ConceptConnectionFlow({
  currentTitle,
  currentNiche,
  currentDomainTitle,
  prerequisites,
  unlocks,
  crossLinks,
}: ConceptConnectionFlowProps) {
  const { hydrated, isCompleted } = useProgress();
  const currentTheme = getNicheTheme(currentNiche);

  return (
    <section
      aria-labelledby="big-picture-flow-heading"
      className="rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800/80 dark:bg-zinc-900/40"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass
            className="h-4 w-4 text-zinc-500 dark:text-zinc-400"
            aria-hidden="true"
          />
          <h2
            id="big-picture-flow-heading"
            className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400"
          >
            Where this fits in the big picture
          </h2>
        </div>
        <Link
          href="/map"
          className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          Open full map →
        </Link>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {/* Column 1: Builds on */}
        <div className="rounded-xl border border-zinc-200/70 bg-zinc-50/70 p-3.5 dark:border-zinc-800/70 dark:bg-zinc-950/50">
          <div className="text-[11px] font-semibold tracking-wide text-zinc-400 uppercase dark:text-zinc-500">
            1. Built on
          </div>
          {prerequisites.length === 0 ? (
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
              Starting point — no prerequisites needed.
            </p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {prerequisites.map((node) => {
                const done = hydrated && isCompleted(node.id);
                return (
                  <li key={node.id}>
                    <Link
                      href={node.href}
                      className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-white hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        {done && (
                          <CheckCircle2
                            className="h-3.5 w-3.5 shrink-0 text-emerald-500"
                            aria-hidden="true"
                          />
                        )}
                        <span className="truncate">{node.title}</span>
                      </span>
                      <ArrowRight
                        className="h-3 w-3 shrink-0 text-zinc-400"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Column 2: Current */}
        <div
          className={`flex flex-col justify-center rounded-xl border border-zinc-200/80 p-3.5 ${currentTheme.softBgClass} dark:border-zinc-800`}
        >
          <div className={`text-[11px] font-semibold tracking-wide uppercase ${currentTheme.textClass}`}>
            2. You are here
          </div>
          <div className="mt-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {currentTitle}
          </div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            {currentDomainTitle}
          </div>
        </div>

        {/* Column 3: Leads to / Bridges */}
        <div className="rounded-xl border border-zinc-200/70 bg-zinc-50/70 p-3.5 dark:border-zinc-800/70 dark:bg-zinc-950/50">
          <div className="text-[11px] font-semibold tracking-wide text-zinc-400 uppercase dark:text-zinc-500">
            3. Unlocks &amp; connects
          </div>
          {unlocks.length === 0 && crossLinks.length === 0 ? (
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
              Capstone concept in this path.
            </p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {unlocks.slice(0, 3).map((node) => (
                <li key={`unlock-${node.id}`}>
                  <Link
                    href={node.href}
                    className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-white hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
                  >
                    <span className="truncate">{node.title}</span>
                    <span className="shrink-0 text-[10px] text-zinc-400">
                      Next
                    </span>
                  </Link>
                </li>
              ))}
              {crossLinks.slice(0, 2).map((node) => {
                const targetTheme = getNicheTheme(node.niche);
                return (
                  <li key={`cross-${node.id}`}>
                    <Link
                      href={node.href}
                      className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-white hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${targetTheme.dotClass}`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{node.title}</span>
                      </span>
                      <span className={`shrink-0 text-[10px] ${targetTheme.textClass}`}>
                        {targetTheme.shortTitle}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

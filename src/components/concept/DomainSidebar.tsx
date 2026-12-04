"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronDown, Circle } from "lucide-react";
import { getNicheTheme, type ActiveNicheSlug } from "@/lib/niches";
import { useProgress } from "@/components/ProgressProvider";
import { ProgressBar } from "@/components/ProgressBar";

export interface SidebarConceptItem {
  id: string;
  title: string;
  href: string;
  order: number;
  level: "beginner" | "intermediate";
}

interface DomainSidebarProps {
  niche: ActiveNicheSlug;
  domainTitle: string;
  domainHref: string;
  concepts: SidebarConceptItem[];
  currentConceptId: string;
}

export function DomainSidebar({
  niche,
  domainTitle,
  domainHref,
  concepts,
  currentConceptId,
}: DomainSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { hydrated, isCompleted, countCompleted } = useProgress();
  const theme = getNicheTheme(niche);

  const completedCount = hydrated
    ? countCompleted(concepts.map((c) => c.id))
    : 0;

  const listContent = (
    <div className="space-y-4">
      <div className="space-y-2.5">
        <Link
          href={domainHref}
          className="block text-xs font-semibold tracking-wider text-zinc-500 uppercase hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          {domainTitle}
        </Link>
        <ProgressBar
          completed={completedCount}
          total={concepts.length}
          niche={niche}
        />
      </div>

      <nav aria-label={`${domainTitle} concepts`}>
        <ol className="space-y-0.5">
          {concepts.map((item) => {
            const active = item.id === currentConceptId;
            const done = hydrated && isCompleted(item.id);
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] transition-colors ${
                    active
                      ? `${theme.softBgClass} font-medium text-zinc-900 dark:text-zinc-100`
                      : "text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
                  }`}
                >
                  {done ? (
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0 text-emerald-500"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className={`h-3.5 w-3.5 shrink-0 ${
                        active ? theme.textClass : "text-zinc-300 dark:text-zinc-700"
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate">
                    {item.order}. {item.title}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );

  return (
    <>
      <div className="mb-6 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="flex w-full items-center justify-between rounded-2xl border border-zinc-200/80 bg-white px-4 py-3 text-sm font-medium text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-100"
        >
          <span>
            {domainTitle} · {completedCount}/{concepts.length}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-zinc-500 transition-transform ${
              mobileOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>
        {mobileOpen && (
          <div className="mt-2 rounded-2xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
            {listContent}
          </div>
        )}
      </div>

      <aside className="hidden lg:block">
        <div className="sticky top-20 rounded-2xl border border-zinc-200/80 bg-white/80 p-4 dark:border-zinc-800/80 dark:bg-zinc-900/40">
          {listContent}
        </div>
      </aside>
    </>
  );
}

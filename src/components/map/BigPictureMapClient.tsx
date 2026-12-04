"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Circle, GitCompareArrows } from "lucide-react";
import { getNicheTheme, type ActiveNicheSlug } from "@/lib/niches";
import { useProgress } from "@/components/ProgressProvider";
import { NicheBadge } from "@/components/NicheBadge";

export interface MapConceptNode {
  id: string;
  title: string;
  summary: string;
  niche: ActiveNicheSlug;
  domain: string;
  domainTitle: string;
  order: number;
  level: "beginner" | "intermediate";
  href: string;
  prerequisites: string[];
  unlocks: string[];
  crossLinks: Array<{
    id: string;
    title: string;
    niche: ActiveNicheSlug;
    note: string;
  }>;
}

export interface MapDomainGroup {
  slug: string;
  title: string;
  order: number;
  href: string;
  concepts: MapConceptNode[];
}

export interface MapNicheGroup {
  slug: ActiveNicheSlug;
  title: string;
  description: string;
  href: string;
  domains: MapDomainGroup[];
}

export function BigPictureMapClient({ niches }: { niches: MapNicheGroup[] }) {
  const { hydrated, isCompleted } = useProgress();
  const [nicheFilter, setNicheFilter] = useState<ActiveNicheSlug | "all">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "remaining" | "completed">("all");
  const [focusedId, setFocusedId] = useState<string | null>(
    "devops/containers/docker"
  );

  const conceptLookup = useMemo(() => {
    const map = new Map<string, MapConceptNode>();
    for (const niche of niches) {
      for (const domain of niche.domains) {
        for (const concept of domain.concepts) {
          map.set(concept.id, concept);
        }
      }
    }
    return map;
  }, [niches]);

  const focusedConcept = focusedId ? conceptLookup.get(focusedId) ?? null : null;

  const relatedSet = useMemo(() => {
    if (!focusedConcept) return new Set<string>();
    return new Set<string>([
      focusedConcept.id,
      ...focusedConcept.prerequisites,
      ...focusedConcept.unlocks,
      ...focusedConcept.crossLinks.map((c) => c.id),
    ]);
  }, [focusedConcept]);

  const visibleNiches =
    nicheFilter === "all"
      ? niches
      : niches.filter((n) => n.slug === nicheFilter);

  return (
    <div className="space-y-8">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200/80 bg-white px-4 py-3 dark:border-zinc-800/80 dark:bg-zinc-900/50">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Niche:
          </span>
          {(["all", "devops", "ai-ml"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setNicheFilter(option)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                nicheFilter === option
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              }`}
            >
              {option === "all"
                ? "All niches"
                : option === "devops"
                  ? "DevOps"
                  : "AI / ML"}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Progress:
          </span>
          {(["all", "remaining", "completed"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setStatusFilter(option)}
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors ${
                statusFilter === option
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Connection Inspector */}
      {focusedConcept && (
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800/80 dark:bg-zinc-900/50">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                  Inspecting connections
                </span>
                <NicheBadge niche={focusedConcept.niche} />
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {focusedConcept.domainTitle}
                </span>
              </div>
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {focusedConcept.title}
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-300">
                {focusedConcept.summary}
              </p>
            </div>

            <Link
              href={focusedConcept.href}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Read lesson
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4 grid gap-3 border-t border-zinc-100 pt-4 sm:grid-cols-3 dark:border-zinc-800/80">
            <div>
              <div className="text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">
                Prerequisites
              </div>
              {focusedConcept.prerequisites.length === 0 ? (
                <p className="mt-1 text-xs text-zinc-500">None (entry concept)</p>
              ) : (
                <ul className="mt-1.5 space-y-1">
                  {focusedConcept.prerequisites.map((id) => {
                    const node = conceptLookup.get(id);
                    if (!node) return null;
                    return (
                      <li key={id}>
                        <button
                          type="button"
                          onClick={() => setFocusedId(id)}
                          className="text-left text-xs font-medium text-zinc-700 hover:underline dark:text-zinc-300"
                        >
                          ← {node.title}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div>
              <div className="text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">
                Unlocks next
              </div>
              {focusedConcept.unlocks.length === 0 ? (
                <p className="mt-1 text-xs text-zinc-500">End of branch</p>
              ) : (
                <ul className="mt-1.5 space-y-1">
                  {focusedConcept.unlocks.map((id) => {
                    const node = conceptLookup.get(id);
                    if (!node) return null;
                    return (
                      <li key={id}>
                        <button
                          type="button"
                          onClick={() => setFocusedId(id)}
                          className="text-left text-xs font-medium text-zinc-700 hover:underline dark:text-zinc-300"
                        >
                          → {node.title}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div>
              <div className="flex items-center gap-1 text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">
                <GitCompareArrows className="h-3 w-3" aria-hidden="true" />
                Cross-niche bridges
              </div>
              {focusedConcept.crossLinks.length === 0 ? (
                <p className="mt-1 text-xs text-zinc-500">None listed</p>
              ) : (
                <ul className="mt-1.5 space-y-1.5">
                  {focusedConcept.crossLinks.map((cross) => {
                    const targetTheme = getNicheTheme(cross.niche);
                    return (
                      <li key={cross.id} className="text-xs">
                        <button
                          type="button"
                          onClick={() => setFocusedId(cross.id)}
                          className={`font-medium hover:underline ${targetTheme.textClass}`}
                        >
                          {cross.title}
                        </button>
                        <p className="text-[11px] leading-4 text-zinc-500 dark:text-zinc-400">
                          {cross.note}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Map columns */}
      <div className="grid gap-8 lg:grid-cols-2">
        {visibleNiches.map((niche) => {
          const theme = getNicheTheme(niche.slug);
          return (
            <section
              key={niche.slug}
              className="space-y-4 rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800/80 dark:bg-zinc-900/40"
            >
              <div className="flex items-center justify-between gap-2 border-b border-zinc-100 pb-3 dark:border-zinc-800/80">
                <div className="flex items-center gap-2.5">
                  <NicheBadge niche={niche.slug} />
                  <Link
                    href={niche.href}
                    className="text-base font-semibold text-zinc-900 hover:underline dark:text-zinc-100"
                  >
                    {niche.title}
                  </Link>
                </div>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {niche.domains.length} domains
                </span>
              </div>

              <div className="space-y-4">
                {niche.domains.map((domain) => {
                  const filteredConcepts = domain.concepts.filter((c) => {
                    if (!hydrated || statusFilter === "all") return true;
                    const done = isCompleted(c.id);
                    return statusFilter === "completed" ? done : !done;
                  });

                  if (filteredConcepts.length === 0) return null;

                  return (
                    <div key={domain.slug} className="space-y-2">
                      <Link
                        href={domain.href}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-zinc-500 uppercase hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                      >
                        <span>
                          {domain.order}. {domain.title}
                        </span>
                      </Link>

                      <div className="flex flex-wrap gap-2">
                        {filteredConcepts.map((concept) => {
                          const done = hydrated && isCompleted(concept.id);
                          const isSelected = focusedId === concept.id;
                          const isConnected =
                            focusedId !== null &&
                            !isSelected &&
                            relatedSet.has(concept.id);
                          const isDimmed =
                            focusedId !== null && !relatedSet.has(concept.id);

                          return (
                            <div
                              key={concept.id}
                              className={`inline-flex items-center rounded-xl border text-xs transition-all ${
                                isSelected
                                  ? `border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900`
                                  : isConnected
                                    ? `${theme.softBgClass} border-zinc-400 text-zinc-900 dark:border-zinc-600 dark:text-zinc-100`
                                    : isDimmed
                                      ? "border-zinc-200/60 bg-zinc-50/40 text-zinc-400 dark:border-zinc-800/50 dark:bg-zinc-950/30 dark:text-zinc-600"
                                      : "border-zinc-200/80 bg-zinc-50/70 text-zinc-800 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-200"
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setFocusedId((prev) =>
                                    prev === concept.id ? null : concept.id
                                  )
                                }
                                onMouseEnter={() => setFocusedId(concept.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium"
                              >
                                {done ? (
                                  <CheckCircle2
                                    className="h-3.5 w-3.5 shrink-0 text-emerald-500"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Circle
                                    className="h-3 w-3 shrink-0 opacity-40"
                                    aria-hidden="true"
                                  />
                                )}
                                <span>{concept.title}</span>
                              </button>
                              <Link
                                href={concept.href}
                                aria-label={`Open ${concept.title}`}
                                className="border-l border-current/15 px-2 py-1.5 opacity-60 transition-opacity hover:opacity-100"
                              >
                                <ArrowRight className="h-3 w-3" aria-hidden="true" />
                              </Link>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

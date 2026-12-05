"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Search, Sparkles } from "lucide-react";
import { filterAndSearchConcepts, type SearchItem } from "@/lib/search";
import type { SemanticCorpus } from "@/lib/ml/tfidf";
import type { ActiveNicheSlug } from "@/lib/niches";
import { NicheBadge } from "./NicheBadge";
import { LevelBadge } from "./LevelBadge";
import { useProgress } from "./ProgressProvider";

export function SearchResultsClient({
  items,
  semanticCorpus,
}: {
  items: SearchItem[];
  semanticCorpus: SemanticCorpus;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { hydrated, isCompleted } = useProgress();

  const initialQuery = searchParams.get("q") ?? "";
  const rawNiche = searchParams.get("niche");
  const initialNiche: ActiveNicheSlug | "all" =
    rawNiche === "devops" || rawNiche === "ai-ml" ? rawNiche : "all";

  const [query, setQuery] = useState(initialQuery);
  const [niche, setNiche] = useState<ActiveNicheSlug | "all">(initialNiche);

  useEffect(() => {
    setQuery(searchParams.get("q") ?? "");
    const paramNiche = searchParams.get("niche");
    setNiche(
      paramNiche === "devops" || paramNiche === "ai-ml" ? paramNiche : "all"
    );
  }, [searchParams]);

  const updateUrl = (nextQuery: string, nextNiche: ActiveNicheSlug | "all") => {
    const params = new URLSearchParams();
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    if (nextNiche !== "all") params.set("niche", nextNiche);
    const qs = params.toString();
    router.replace(qs ? `/search?${qs}` : "/search", { scroll: false });
  };

  const results = useMemo(
    () => filterAndSearchConcepts(items, query, niche, semanticCorpus),
    [items, query, niche, semanticCorpus]
  );

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800/80 dark:bg-zinc-900/50">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              const val = e.target.value;
              setQuery(val);
              updateUrl(val, niche);
            }}
            placeholder="Search by concept title, summary, domain, or niche..."
            aria-label="Filter concepts"
            className="w-full rounded-xl border border-zinc-200/80 bg-zinc-50/70 py-2.5 pr-4 pl-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Niche:
            </span>
            {(["all", "devops", "ai-ml"] as const).map((option) => {
              const active = niche === option;
              const label =
                option === "all"
                  ? "All"
                  : option === "devops"
                    ? "DevOps"
                    : "AI / ML";
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setNiche(option);
                    updateUrl(query, option);
                  }}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                      : "border-zinc-200/80 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Showing {results.length} {results.length === 1 ? "concept" : "concepts"}
          </p>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-12 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            No matching concepts found.
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Try a broader term or switch the niche filter to All.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-zinc-200/80 overflow-hidden rounded-2xl border border-zinc-200/80 bg-white dark:divide-zinc-800/80 dark:border-zinc-800/80 dark:bg-zinc-900/50">
          {results.map(({ item, matchType }) => {
            const done = hydrated && isCompleted(item.id);
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="group block p-4 transition-colors hover:bg-zinc-50/80 dark:hover:bg-zinc-900"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-zinc-900 group-hover:text-sky-600 dark:text-zinc-100 dark:group-hover:text-sky-400">
                        {item.title}
                      </h2>
                      <NicheBadge niche={item.niche} />
                      <LevelBadge level={item.level} />
                      {matchType === "semantic" && query.trim() && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                          Semantic match
                        </span>
                      )}
                    </div>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Completed
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-300">
                    {item.summary}
                  </p>
                  <p className="mt-2 text-xs text-zinc-400 dark:text-zinc-500">
                    {item.nicheTitle} → {item.domainTitle}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

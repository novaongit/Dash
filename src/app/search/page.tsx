import { Suspense } from "react";
import type { Metadata } from "next";
import { getSearchIndex } from "@/lib/content";
import { SearchResultsClient } from "@/components/SearchResultsClient";

export const metadata: Metadata = {
  title: "Search",
  description: "Search concepts across DevOps and AI/ML.",
};

export default function SearchPage() {
  const items = getSearchIndex();

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6 sm:py-12">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Search concepts
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Find topics by name, summary, domain, or filter by niche. Tip: press{" "}
          <kbd className="rounded border border-zinc-200 bg-white px-1.5 py-0.5 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            ⌘K
          </kbd>{" "}
          anywhere.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
            Loading search...
          </div>
        }
      >
        <SearchResultsClient items={items} />
      </Suspense>
    </div>
  );
}

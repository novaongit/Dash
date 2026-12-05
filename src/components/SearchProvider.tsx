"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { Search, X, ArrowRight, Sparkles } from "lucide-react";
import { filterAndSearchConcepts, type SearchItem } from "@/lib/search";
import type { SemanticCorpus } from "@/lib/ml/tfidf";
import type { ActiveNicheSlug } from "@/lib/niches";
import { NicheBadge } from "./NicheBadge";
import { LevelBadge } from "./LevelBadge";

interface SearchContextValue {
  isOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  items: SearchItem[];
}

const SearchContext = createContext<SearchContextValue>({
  isOpen: false,
  openSearch: () => {},
  closeSearch: () => {},
  items: [],
});

export function SearchProvider({
  items,
  semanticCorpus,
  children,
}: {
  items: SearchItem[];
  semanticCorpus: SemanticCorpus;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [nicheFilter, setNicheFilter] = useState<ActiveNicheSlug | "all">("all");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const openSearch = useCallback(() => {
    setIsOpen(true);
    setActiveIndex(0);
  }, []);

  const closeSearch = useCallback(() => {
    setIsOpen(false);
    setQuery("");
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (event.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 10);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const results = useMemo(
    () =>
      filterAndSearchConcepts(items, query, nicheFilter, semanticCorpus).slice(
        0,
        8
      ),
    [items, query, nicheFilter, semanticCorpus]
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, nicheFilter]);

  const navigateTo = (href: string) => {
    closeSearch();
    router.push(href);
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) =>
        results.length > 0 ? (prev + 1) % results.length : 0
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (results[activeIndex]) {
        navigateTo(results[activeIndex].item.href);
      } else if (query.trim()) {
        const params = new URLSearchParams({ q: query.trim() });
        if (nicheFilter !== "all") params.set("niche", nicheFilter);
        navigateTo(`/search?${params.toString()}`);
      }
    }
  };

  return (
    <SearchContext.Provider value={{ isOpen, openSearch, closeSearch, items }}>
      {children}

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/40 px-4 pt-[10vh] backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Search concepts"
          onClick={closeSearch}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-zinc-200/80 px-4 py-3 dark:border-zinc-800">
              <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Search concepts, domains, or topics..."
                className="w-full bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
              />
              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close search"
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-2 border-b border-zinc-100 bg-zinc-50/70 px-4 py-2 dark:border-zinc-800/80 dark:bg-zinc-950/40">
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Filter:
              </span>
              {(["all", "devops", "ai-ml"] as const).map((option) => {
                const active = nicheFilter === option;
                const label =
                  option === "all"
                    ? "All niches"
                    : option === "devops"
                      ? "DevOps"
                      : "AI / ML";
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setNicheFilter(option)}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                        : "bg-white text-zinc-600 hover:bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
                  No concepts match &ldquo;{query}&rdquo;.
                </div>
              ) : (
                <ul className="space-y-1">
                  {results.map(({ item, matchType }, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => navigateTo(item.href)}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={`flex w-full items-start justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                            isActive
                              ? "bg-zinc-100 dark:bg-zinc-800"
                              : "hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                          }`}
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                                {item.title}
                              </span>
                              <NicheBadge niche={item.niche} />
                              <LevelBadge level={item.level} />
                              {matchType === "semantic" && query.trim() && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                                  <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                                  Semantic
                                </span>
                              )}
                            </div>
                            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                              {item.domainTitle} · {item.summary}
                            </p>
                          </div>
                          <ArrowRight
                            className="mt-1 h-4 w-4 shrink-0 text-zinc-400"
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-zinc-100 px-4 py-2 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              <span>Use ↑↓ to navigate, Enter to open</span>
              <button
                type="button"
                onClick={() => {
                  const params = new URLSearchParams();
                  if (query.trim()) params.set("q", query.trim());
                  if (nicheFilter !== "all") params.set("niche", nicheFilter);
                  const suffix = params.toString();
                  navigateTo(suffix ? `/search?${suffix}` : "/search");
                }}
                className="font-medium text-sky-600 hover:underline dark:text-sky-400"
              >
                Open full search page
              </button>
            </div>
          </div>
        </div>
      )}
    </SearchContext.Provider>
  );
}

export function useSearch() {
  return useContext(SearchContext);
}

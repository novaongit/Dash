"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ActiveNicheSlug } from "@/lib/niches";

export interface LastVisitedConcept {
  id: string;
  title: string;
  href: string;
  niche: ActiveNicheSlug;
  domainTitle: string;
  visitedAt: number;
}

interface ProgressContextValue {
  hydrated: boolean;
  completedIds: string[];
  completedSet: Set<string>;
  lastVisited: LastVisitedConcept | null;
  isCompleted: (id: string) => boolean;
  toggleComplete: (id: string) => void;
  recordVisit: (concept: Omit<LastVisitedConcept, "visitedAt">) => void;
  countCompleted: (ids: string[]) => number;
}

const COMPLETED_KEY = "dash_completed_concepts";
const LAST_VISITED_KEY = "dash_last_visited";

const ProgressContext = createContext<ProgressContextValue>({
  hydrated: false,
  completedIds: [],
  completedSet: new Set(),
  lastVisited: null,
  isCompleted: () => false,
  toggleComplete: () => {},
  recordVisit: () => {},
  countCompleted: () => 0,
});

function readCompletedFromStorage(): string[] {
  try {
    const raw = window.localStorage.getItem(COMPLETED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function readLastVisitedFromStorage(): LastVisitedConcept | null {
  try {
    const raw = window.localStorage.getItem(LAST_VISITED_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.id === "string" &&
      typeof parsed.title === "string" &&
      typeof parsed.href === "string"
    ) {
      return parsed as LastVisitedConcept;
    }
    return null;
  } catch {
    return null;
  }
}

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [lastVisited, setLastVisited] = useState<LastVisitedConcept | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setCompletedIds(readCompletedFromStorage());
    setLastVisited(readLastVisitedFromStorage());
    setHydrated(true);

    const handleStorage = (event: StorageEvent) => {
      if (event.key === COMPLETED_KEY) {
        setCompletedIds(readCompletedFromStorage());
      } else if (event.key === LAST_VISITED_KEY) {
        setLastVisited(readLastVisitedFromStorage());
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  const isCompleted = useCallback(
    (id: string) => completedSet.has(id),
    [completedSet]
  );

  const toggleComplete = useCallback((id: string) => {
    setCompletedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        window.localStorage.setItem(COMPLETED_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const recordVisit = useCallback(
    (concept: Omit<LastVisitedConcept, "visitedAt">) => {
      const entry: LastVisitedConcept = {
        ...concept,
        visitedAt: Date.now(),
      };
      setLastVisited(entry);
      try {
        window.localStorage.setItem(LAST_VISITED_KEY, JSON.stringify(entry));
      } catch {
        // Ignore storage quota errors
      }
    },
    []
  );

  const countCompleted = useCallback(
    (ids: string[]) => ids.filter((id) => completedSet.has(id)).length,
    [completedSet]
  );

  return (
    <ProgressContext.Provider
      value={{
        hydrated,
        completedIds,
        completedSet,
        lastVisited,
        isCompleted,
        toggleComplete,
        recordVisit,
        countCompleted,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  return useContext(ProgressContext);
}

import Fuse, { type IFuseOptions } from "fuse.js";
import type { ActiveNicheSlug } from "./niches";

export interface SearchItem {
  id: string;
  title: string;
  summary: string;
  niche: ActiveNicheSlug;
  nicheTitle: string;
  domain: string;
  domainTitle: string;
  level: "beginner" | "intermediate";
  href: string;
}

export const FUSE_OPTIONS: IFuseOptions<SearchItem> = {
  keys: [
    { name: "title", weight: 0.45 },
    { name: "summary", weight: 0.25 },
    { name: "domainTitle", weight: 0.15 },
    { name: "nicheTitle", weight: 0.15 },
  ],
  threshold: 0.35,
  ignoreLocation: true,
  minMatchCharLength: 2,
};

export function createConceptFuse(items: SearchItem[]) {
  return new Fuse(items, FUSE_OPTIONS);
}

export function filterAndSearchConcepts(
  items: SearchItem[],
  query: string,
  nicheFilter: ActiveNicheSlug | "all" = "all"
): SearchItem[] {
  const scoped =
    nicheFilter === "all"
      ? items
      : items.filter((item) => item.niche === nicheFilter);

  const trimmed = query.trim();
  if (!trimmed) {
    return scoped;
  }

  const fuse = createConceptFuse(scoped);
  return fuse.search(trimmed).map((result) => result.item);
}

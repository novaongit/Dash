import Fuse, { type IFuseOptions } from "fuse.js";
import type { ActiveNicheSlug } from "./niches";
import {
  rankBySemanticSimilarity,
  type SemanticCorpus,
} from "./ml/tfidf";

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

export interface HybridSearchResult {
  item: SearchItem;
  matchType: "exact" | "semantic" | "hybrid";
  score: number;
}

export const FUSE_OPTIONS: IFuseOptions<SearchItem> = {
  keys: [
    { name: "title", weight: 0.45 },
    { name: "summary", weight: 0.25 },
    { name: "domainTitle", weight: 0.15 },
    { name: "nicheTitle", weight: 0.15 },
  ],
  threshold: 0.35,
  includeScore: true,
  ignoreLocation: true,
  minMatchCharLength: 2,
};

export function createConceptFuse(items: SearchItem[]) {
  return new Fuse(items, FUSE_OPTIONS);
}

/**
 * Hybrid search blending Fuse.js fuzzy title/summary matching with
 * TF-IDF cosine similarity across full lesson bodies.
 */
export function filterAndSearchConcepts(
  items: SearchItem[],
  query: string,
  nicheFilter: ActiveNicheSlug | "all" = "all",
  semanticCorpus?: SemanticCorpus
): HybridSearchResult[] {
  const scoped =
    nicheFilter === "all"
      ? items
      : items.filter((item) => item.niche === nicheFilter);

  const trimmed = query.trim();
  if (!trimmed) {
    return scoped.map((item) => ({ item, matchType: "exact", score: 1 }));
  }

  const scopedMap = new Map(scoped.map((item) => [item.id, item]));
  const fuse = createConceptFuse(scoped);
  const fuseHits = fuse.search(trimmed);

  const combined = new Map<
    string,
    { fuseScore: number; semanticScore: number }
  >();

  for (const hit of fuseHits) {
    // Fuse score is 0 (perfect) to 1 (worst) -> convert to similarity 0..1
    const sim = 1 - (hit.score ?? 0.5);
    combined.set(hit.item.id, { fuseScore: sim, semanticScore: 0 });
  }

  if (semanticCorpus) {
    const semanticHits = rankBySemanticSimilarity(trimmed, semanticCorpus);
    for (const hit of semanticHits) {
      if (!scopedMap.has(hit.id)) continue;
      const existing = combined.get(hit.id) ?? {
        fuseScore: 0,
        semanticScore: 0,
      };
      existing.semanticScore = hit.score;
      combined.set(hit.id, existing);
    }
  }

  const results: HybridSearchResult[] = [];
  for (const [id, scores] of combined.entries()) {
    const item = scopedMap.get(id);
    if (!item) continue;

    const matchType: HybridSearchResult["matchType"] =
      scores.fuseScore > 0 && scores.semanticScore > 0.08
        ? "hybrid"
        : scores.fuseScore > 0
          ? "exact"
          : "semantic";

    // Weight direct title/keyword hits slightly higher, boosted by semantic body similarity
    const blendedScore = scores.fuseScore * 0.65 + scores.semanticScore * 0.55;
    results.push({ item, matchType, score: blendedScore });
  }

  results.sort((a, b) => b.score - a.score);
  return results;
}

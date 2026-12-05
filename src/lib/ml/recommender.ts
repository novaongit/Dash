import type { ActiveNicheSlug } from "../niches";
import {
  cosineSimilarity,
  type SemanticCorpus,
  type SparseVector,
} from "./tfidf";

export interface RecommenderConcept {
  id: string;
  title: string;
  summary: string;
  href: string;
  niche: ActiveNicheSlug;
  domainTitle: string;
  level: "beginner" | "intermediate";
  prerequisites: string[];
  crossLinks: Array<{ id: string }>;
}

export interface RecommendedLesson {
  concept: RecommenderConcept;
  score: number;
  reason: string;
}

function buildUserInterestVector(
  completedIds: string[],
  lastVisitedId: string | null,
  vectors: Record<string, SparseVector>
): SparseVector {
  const accum: SparseVector = {};
  const addWeighted = (id: string, weight: number) => {
    const vec = vectors[id];
    if (!vec) return;
    for (const [term, val] of Object.entries(vec)) {
      accum[term] = (accum[term] ?? 0) + val * weight;
    }
  };

  for (const id of completedIds) {
    addWeighted(id, id === lastVisitedId ? 1.5 : 1.0);
  }
  if (lastVisitedId && !completedIds.includes(lastVisitedId)) {
    addWeighted(lastVisitedId, 0.8);
  }

  let normSq = 0;
  for (const val of Object.values(accum)) {
    normSq += val * val;
  }
  if (normSq === 0) return {};

  const norm = Math.sqrt(normSq);
  const normalized: SparseVector = {};
  for (const [term, val] of Object.entries(accum)) {
    normalized[term] = val / norm;
  }
  return normalized;
}

/**
 * Recommends the next best lessons using:
 * 1) Cosine similarity to the learner's completed-concept profile vector
 * 2) Prerequisite readiness
 * 3) Direct cross-niche bridges from completed lessons
 */
export function recommendNextLessons(
  concepts: RecommenderConcept[],
  completedIds: string[],
  lastVisitedId: string | null,
  corpus: SemanticCorpus,
  limit = 3
): RecommendedLesson[] {
  const completedSet = new Set(completedIds);
  const remaining = concepts.filter((c) => !completedSet.has(c.id));
  if (remaining.length === 0) return [];

  const conceptMap = new Map(concepts.map((c) => [c.id, c]));

  // Track which remaining concepts are directly bridged from completed ones
  const bridgedFrom = new Map<string, string>();
  for (const doneId of completedIds) {
    const doneConcept = conceptMap.get(doneId);
    if (!doneConcept) continue;
    for (const cross of doneConcept.crossLinks) {
      if (!completedSet.has(cross.id) && !bridgedFrom.has(cross.id)) {
        bridgedFrom.set(cross.id, doneConcept.title);
      }
    }
  }

  const userVector = buildUserInterestVector(
    completedIds,
    lastVisitedId,
    corpus.vectors
  );
  const hasProfile = Object.keys(userVector).length > 0;

  const scored: RecommendedLesson[] = remaining.map((concept, index) => {
    const prereqsMet = concept.prerequisites.every((p) => completedSet.has(p));
    const missingPrereqs = concept.prerequisites.filter(
      (p) => !completedSet.has(p)
    ).length;

    const sim = hasProfile
      ? cosineSimilarity(userVector, corpus.vectors[concept.id] ?? {})
      : 0;

    const bridgeSource = bridgedFrom.get(concept.id);

    let score = 0;
    score += prereqsMet ? 0.45 : -0.25 * missingPrereqs;
    score += sim * 0.45;
    if (bridgeSource) score += 0.25;
    if (concept.level === "beginner") score += 0.08;
    // Slight tie-breaker favoring earlier curriculum order
    score += Math.max(0, 0.05 - index * 0.001);

    let reason = "Great beginner starting point";
    if (bridgeSource && prereqsMet) {
      reason = `Bridges from ${bridgeSource} · Prerequisites met`;
    } else if (bridgeSource) {
      reason = `Cross-niche bridge from ${bridgeSource}`;
    } else if (hasProfile && sim >= 0.14 && prereqsMet) {
      reason = "Matches your recent topics · Ready now";
    } else if (prereqsMet && concept.prerequisites.length > 0) {
      reason = "Unlocked by your completed lessons";
    } else if (!prereqsMet) {
      reason = `Needs ${missingPrereqs} prerequisite${missingPrereqs > 1 ? "s" : ""} first`;
    }

    return { concept, score, reason };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}

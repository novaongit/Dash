/**
 * Lightweight, zero-dependency TF-IDF + Cosine Similarity engine.
 * Runs at build time to vectorize full MDX lesson bodies, and in-browser
 * to score semantic queries and cross-concept similarity in <1ms.
 */

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "because", "been", "before",
  "being", "between", "both", "but", "by", "can", "could", "did", "do",
  "does", "doing", "down", "during", "each", "even", "few", "for", "from",
  "further", "get", "gets", "getting", "had", "has", "have", "having", "he",
  "her", "here", "hers", "herself", "him", "himself", "his", "how", "i",
  "if", "in", "into", "is", "it", "its", "itself", "just", "keep", "let",
  "like", "make", "makes", "many", "may", "me", "more", "most", "much",
  "must", "my", "myself", "need", "needs", "new", "no", "nor", "not",
  "now", "of", "off", "on", "once", "one", "only", "or", "other", "our",
  "ours", "out", "over", "own", "same", "see", "she", "should", "so",
  "some", "such", "take", "than", "that", "the", "their", "theirs", "them",
  "then", "there", "these", "they", "this", "those", "through", "to",
  "too", "under", "until", "up", "use", "used", "using", "very", "want",
  "was", "way", "we", "were", "what", "when", "where", "which", "while",
  "who", "whom", "why", "will", "with", "without", "work", "works", "would",
  "you", "your", "yours", "yourself", "details", "summary", "mermaid",
  "flowchart", "example", "quick", "check", "big", "picture", "exists",
]);

/** Simple beginner-friendly synonym normalization for natural-language queries */
const SYNONYM_MAP: Record<string, string> = {
  crash: "fail",
  crashes: "fail",
  crashing: "fail",
  broken: "fail",
  error: "fail",
  errors: "fail",
  memorize: "overfit",
  memorizes: "overfit",
  memorizing: "overfit",
  memorization: "overfit",
  generalize: "generalization",
  ship: "deploy",
  shipping: "deploy",
  release: "deploy",
  releasing: "deploy",
  launch: "deploy",
  laptop: "machine",
  computer: "machine",
  server: "machine",
  servers: "machine",
  box: "container",
  package: "container",
  packaging: "container",
  drift: "shift",
  decays: "shift",
  outdated: "shift",
  accuracy: "quality",
  accurate: "quality",
  save: "version",
  history: "version",
  undo: "version",
  group: "cluster",
  groups: "cluster",
  clustering: "cluster",
  bucket: "class",
  buckets: "class",
  category: "class",
  categories: "class",
  number: "numeric",
  numbers: "numeric",
  price: "numeric",
  predict: "prediction",
  predicting: "prediction",
  predictions: "prediction",
  graph: "metric",
  dashboard: "metric",
  alarm: "alert",
  notify: "alert",
  notification: "alert",
  rent: "cloud",
  renting: "cloud",
};

function lightStem(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith("ies") && word.length > 4) return word.slice(0, -3) + "y";
  if (word.endsWith("ing") && word.length > 5) return word.slice(0, -3);
  if (word.endsWith("ed") && word.length > 4) return word.slice(0, -2);
  if (word.endsWith("es") && word.length > 4) return word.slice(0, -2);
  if (word.endsWith("s") && !word.endsWith("ss") && word.length > 4) {
    return word.slice(0, -1);
  }
  return word;
}

export function tokenizeText(text: string): string[] {
  const cleaned = text
    .replace(/```[\s\S]*?```/g, " ") // strip raw code/mermaid blocks
    .replace(/<[^>]+>/g, " ") // strip HTML tags
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // keep link anchor text
    .toLowerCase();

  const rawWords = cleaned.match(/[a-z0-9]{2,}/g) ?? [];
  const tokens: string[] = [];

  for (const raw of rawWords) {
    if (STOP_WORDS.has(raw)) continue;
    const mapped = SYNONYM_MAP[raw] ?? raw;
    const stemmed = lightStem(mapped);
    if (stemmed.length >= 2 && !STOP_WORDS.has(stemmed)) {
      tokens.push(stemmed);
    }
  }

  return tokens;
}

export type SparseVector = Record<string, number>;

export interface SemanticCorpus {
  idf: Record<string, number>;
  vectors: Record<string, SparseVector>;
}

export interface SemanticDocInput {
  id: string;
  title: string;
  summary: string;
  domainTitle: string;
  body: string;
}

/**
 * Builds an L2-normalized TF-IDF corpus from all documents.
 * Title and domain are weighted higher so core topic terms stay prominent.
 */
export function buildSemanticCorpus(docs: SemanticDocInput[]): SemanticCorpus {
  const docTokens = new Map<string, string[]>();
  const df = new Map<string, number>();

  for (const doc of docs) {
    const weightedText = [
      doc.title,
      doc.title,
      doc.title,
      doc.domainTitle,
      doc.domainTitle,
      doc.summary,
      doc.summary,
      doc.body,
    ].join(" ");

    const tokens = tokenizeText(weightedText);
    docTokens.set(doc.id, tokens);

    const uniqueTerms = new Set(tokens);
    for (const term of uniqueTerms) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
  }

  const totalDocs = Math.max(1, docs.length);
  const idf: Record<string, number> = {};

  for (const [term, count] of df.entries()) {
    // Keep vocabulary compact by keeping terms appearing in <= 85% of docs
    if (count / totalDocs <= 0.85) {
      idf[term] = Math.log((totalDocs + 1) / (count + 1)) + 1;
    }
  }

  const vectors: Record<string, SparseVector> = {};
  for (const [docId, tokens] of docTokens.entries()) {
    vectors[docId] = computeTfIdfVector(tokens, idf);
  }

  return { idf, vectors };
}

export function computeTfIdfVector(
  tokens: string[],
  idf: Record<string, number>
): SparseVector {
  if (tokens.length === 0) return {};

  const tf = new Map<string, number>();
  for (const token of tokens) {
    if (token in idf) {
      tf.set(token, (tf.get(token) ?? 0) + 1);
    }
  }

  const rawVec: SparseVector = {};
  let normSq = 0;

  for (const [term, count] of tf.entries()) {
    const weight = (1 + Math.log(count)) * idf[term];
    rawVec[term] = weight;
    normSq += weight * weight;
  }

  if (normSq === 0) return {};
  const norm = Math.sqrt(normSq);
  const normalized: SparseVector = {};
  for (const [term, weight] of Object.entries(rawVec)) {
    // Round to 4 decimals to keep serialized JSON tiny
    normalized[term] = Math.round((weight / norm) * 10000) / 10000;
  }

  return normalized;
}

export function cosineSimilarity(a: SparseVector, b: SparseVector): number {
  let dot = 0;
  const [smaller, larger] =
    Object.keys(a).length <= Object.keys(b).length ? [a, b] : [b, a];

  for (const [term, weight] of Object.entries(smaller)) {
    if (term in larger) {
      dot += weight * larger[term];
    }
  }
  return dot;
}

export function rankBySemanticSimilarity(
  query: string,
  corpus: SemanticCorpus
): Array<{ id: string; score: number }> {
  const tokens = tokenizeText(query);
  if (tokens.length === 0) return [];

  const queryVec = computeTfIdfVector(tokens, corpus.idf);
  if (Object.keys(queryVec).length === 0) return [];

  const scored: Array<{ id: string; score: number }> = [];
  for (const [id, docVec] of Object.entries(corpus.vectors)) {
    const score = cosineSimilarity(queryVec, docVec);
    if (score > 0.04) {
      scored.push({ id, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored;
}

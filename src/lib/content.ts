import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { ACTIVE_NICHE_THEMES, type ActiveNicheSlug } from "./niches";
import {
  buildSemanticCorpus,
  cosineSimilarity,
  type SemanticCorpus,
} from "./ml/tfidf";
import {
  conceptFrontmatterSchema,
  nicheMetaSchema,
  REQUIRED_CONCEPT_SECTIONS,
  type ConceptFrontmatter,
  type DomainMeta,
  type NicheMeta,
} from "./schema";

export interface ConceptRecord extends ConceptFrontmatter {
  id: string; // "niche/domain/slug"
  slug: string;
  href: string; // "/niche/domain/slug"
  nicheTitle: string;
  domainTitle: string;
  readingMinutes: number;
  content: string;
}

export interface DomainData extends DomainMeta {
  niche: ActiveNicheSlug;
  href: string;
  concepts: ConceptRecord[];
}

export interface NicheData extends NicheMeta {
  slug: ActiveNicheSlug;
  href: string;
  domains: DomainData[];
  conceptCount: number;
}

export interface SearchDocument {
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

export interface SimilarConceptSuggestion {
  concept: ConceptRecord;
  similarity: number;
}

export interface ContentStore {
  niches: NicheData[];
  nicheMap: Map<ActiveNicheSlug, NicheData>;
  domainMap: Map<string, DomainData>; // "niche/domain"
  conceptMap: Map<string, ConceptRecord>; // "niche/domain/slug"
  unlocksMap: Map<string, ConceptRecord[]>; // concept id -> concepts that list it as prerequisite
  similarMap: Map<string, SimilarConceptSuggestion[]>; // TF-IDF cosine similarity matches
  semanticCorpus: SemanticCorpus;
  concepts: ConceptRecord[];
  searchIndex: SearchDocument[];
}

const CONTENT_DIR = path.join(process.cwd(), "content");
const ACTIVE_NICHES: ActiveNicheSlug[] = ["devops", "ai-ml"];

let productionCache: ContentStore | null = null;
let devCache: { store: ContentStore; loadedAt: number } | null = null;

function validateRequiredSections(body: string, fileLabel: string, errors: string[]) {
  const lines = body.split(/\r?\n/);
  const headings = lines
    .map((line) => line.trim())
    .filter((line) => line.startsWith("## "));

  let lastIndex = -1;
  for (const required of REQUIRED_CONCEPT_SECTIONS) {
    const idx = headings.indexOf(required);
    if (idx === -1) {
      errors.push(`${fileLabel}: Missing required section heading "${required}"`);
    } else if (idx < lastIndex) {
      errors.push(
        `${fileLabel}: Section "${required}" is out of order. Expected order: ${REQUIRED_CONCEPT_SECTIONS.join(" -> ")}`
      );
    } else {
      lastIndex = idx;
    }
  }
}

function estimateReadingMinutes(markdown: string): number {
  const plainText = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_`>\[\]()]/g, " ");
  const words = plainText.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 170));
}

function loadAndValidateContent(): ContentStore {
  const errors: string[] = [];
  const niches: NicheData[] = [];
  const nicheMap = new Map<ActiveNicheSlug, NicheData>();
  const domainMap = new Map<string, DomainData>();
  const conceptMap = new Map<string, ConceptRecord>();
  const unlocksMap = new Map<string, ConceptRecord[]>();
  const allConcepts: ConceptRecord[] = [];

  if (!fs.existsSync(CONTENT_DIR)) {
    throw new Error(`Content directory not found at ${CONTENT_DIR}`);
  }

  for (const nicheSlug of ACTIVE_NICHES) {
    const nicheDir = path.join(CONTENT_DIR, nicheSlug);
    const metaPath = path.join(nicheDir, "meta.json");

    if (!fs.existsSync(metaPath)) {
      errors.push(`Missing niche meta file: content/${nicheSlug}/meta.json`);
      continue;
    }

    let rawMeta: unknown;
    try {
      rawMeta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
    } catch (err) {
      errors.push(
        `Invalid JSON in content/${nicheSlug}/meta.json: ${
          err instanceof Error ? err.message : String(err)
        }`
      );
      continue;
    }

    const parsedMeta = nicheMetaSchema.safeParse(rawMeta);
    if (!parsedMeta.success) {
      for (const issue of parsedMeta.error.issues) {
        errors.push(
          `content/${nicheSlug}/meta.json [${issue.path.join(".")}]: ${issue.message}`
        );
      }
      continue;
    }

    const meta = parsedMeta.data;
    const sortedDomainMetas = [...meta.domains].sort((a, b) => a.order - b.order);

    // Check for duplicate domain slugs or orders in meta.json
    const seenDomainSlugs = new Set<string>();
    const seenDomainOrders = new Set<number>();
    for (const d of sortedDomainMetas) {
      if (seenDomainSlugs.has(d.slug)) {
        errors.push(`content/${nicheSlug}/meta.json: Duplicate domain slug "${d.slug}"`);
      }
      seenDomainSlugs.add(d.slug);
      if (seenDomainOrders.has(d.order)) {
        errors.push(`content/${nicheSlug}/meta.json: Duplicate domain order ${d.order}`);
      }
      seenDomainOrders.add(d.order);
    }

    // Warn/fail if disk folders don't match meta.json domains
    const diskEntries = fs
      .readdirSync(nicheDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);

    for (const dirName of diskEntries) {
      if (!seenDomainSlugs.has(dirName)) {
        errors.push(
          `content/${nicheSlug}/${dirName}: Directory exists on disk but is not listed in content/${nicheSlug}/meta.json`
        );
      }
    }

    const domains: DomainData[] = [];
    let nicheConceptCount = 0;

    for (const domainMeta of sortedDomainMetas) {
      const domainDir = path.join(nicheDir, domainMeta.slug);
      if (!fs.existsSync(domainDir)) {
        errors.push(
          `content/${nicheSlug}/meta.json: Domain "${domainMeta.slug}" directory is missing at content/${nicheSlug}/${domainMeta.slug}`
        );
        continue;
      }

      const mdxFiles = fs
        .readdirSync(domainDir, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith(".mdx"))
        .map((entry) => entry.name);

      if (mdxFiles.length === 0) {
        errors.push(
          `content/${nicheSlug}/${domainMeta.slug}: Domain contains no .mdx concept files`
        );
      }

      const domainConcepts: ConceptRecord[] = [];
      const seenOrders = new Set<number>();

      for (const fileName of mdxFiles) {
        const slug = fileName.replace(/\.mdx$/, "");
        const filePath = path.join(domainDir, fileName);
        const fileLabel = `content/${nicheSlug}/${domainMeta.slug}/${fileName}`;
        const rawFile = fs.readFileSync(filePath, "utf8");

        let parsedMatter: matter.GrayMatterFile<string>;
        try {
          parsedMatter = matter(rawFile);
        } catch (err) {
          errors.push(
            `${fileLabel}: Failed to parse frontmatter: ${
              err instanceof Error ? err.message : String(err)
            }`
          );
          continue;
        }

        const fmResult = conceptFrontmatterSchema.safeParse(parsedMatter.data);
        if (!fmResult.success) {
          for (const issue of fmResult.error.issues) {
            errors.push(
              `${fileLabel} [${issue.path.join(".") || "frontmatter"}]: ${issue.message}`
            );
          }
          continue;
        }

        const fm = fmResult.data;
        if (fm.niche !== nicheSlug) {
          errors.push(
            `${fileLabel}: Frontmatter niche "${fm.niche}" does not match folder "${nicheSlug}"`
          );
        }
        if (fm.domain !== domainMeta.slug) {
          errors.push(
            `${fileLabel}: Frontmatter domain "${fm.domain}" does not match folder "${domainMeta.slug}"`
          );
        }
        if (seenOrders.has(fm.order)) {
          errors.push(
            `${fileLabel}: Duplicate order ${fm.order} in domain "${nicheSlug}/${domainMeta.slug}"`
          );
        }
        seenOrders.add(fm.order);

        validateRequiredSections(parsedMatter.content, fileLabel, errors);

        const trimmedBody = parsedMatter.content.trim();
        const id = `${nicheSlug}/${domainMeta.slug}/${slug}`;
        const record: ConceptRecord = {
          ...fm,
          id,
          slug,
          href: `/${id}`,
          nicheTitle: ACTIVE_NICHE_THEMES[nicheSlug].title,
          domainTitle: domainMeta.title,
          readingMinutes: estimateReadingMinutes(trimmedBody),
          content: trimmedBody,
        };

        if (conceptMap.has(id)) {
          errors.push(`${fileLabel}: Duplicate concept id "${id}"`);
        } else {
          conceptMap.set(id, record);
          domainConcepts.push(record);
        }
      }

      domainConcepts.sort((a, b) => a.order - b.order);
      allConcepts.push(...domainConcepts);
      nicheConceptCount += domainConcepts.length;

      const domainData: DomainData = {
        ...domainMeta,
        niche: nicheSlug,
        href: `/${nicheSlug}/${domainMeta.slug}`,
        concepts: domainConcepts,
      };
      domains.push(domainData);
      domainMap.set(`${nicheSlug}/${domainMeta.slug}`, domainData);
    }

    const nicheData: NicheData = {
      ...meta,
      slug: nicheSlug,
      href: `/${nicheSlug}`,
      domains,
      conceptCount: nicheConceptCount,
    };
    niches.push(nicheData);
    nicheMap.set(nicheSlug, nicheData);
  }

  // Second pass: validate all prerequisite, related, and crossLink references
  for (const concept of allConcepts) {
    const fileLabel = `content/${concept.id}.mdx`;

    for (const prereqId of concept.prerequisites) {
      if (prereqId === concept.id) {
        errors.push(`${fileLabel}: Concept cannot list itself in prerequisites`);
      } else if (!conceptMap.has(prereqId)) {
        errors.push(
          `${fileLabel}: Prerequisite "${prereqId}" points to a nonexistent concept`
        );
      } else {
        const list = unlocksMap.get(prereqId) ?? [];
        list.push(concept);
        unlocksMap.set(prereqId, list);
      }
    }

    for (const relatedId of concept.related) {
      if (relatedId === concept.id) {
        errors.push(`${fileLabel}: Concept cannot list itself in related`);
      } else if (!conceptMap.has(relatedId)) {
        errors.push(
          `${fileLabel}: Related concept "${relatedId}" points to a nonexistent concept`
        );
      } else {
        const target = conceptMap.get(relatedId)!;
        if (target.niche !== concept.niche) {
          errors.push(
            `${fileLabel}: Related concept "${relatedId}" is in another niche; use crossLinks for cross-niche connections`
          );
        }
      }
    }

    for (const cross of concept.crossLinks) {
      if (cross.id === concept.id) {
        errors.push(`${fileLabel}: Concept cannot list itself in crossLinks`);
      } else if (!conceptMap.has(cross.id)) {
        errors.push(
          `${fileLabel}: crossLink "${cross.id}" points to a nonexistent concept`
        );
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(
      `Content validation failed with ${errors.length} error(s):\n- ${errors.join("\n- ")}`
    );
  }

  const searchIndex: SearchDocument[] = allConcepts.map((c) => ({
    id: c.id,
    title: c.title,
    summary: c.summary,
    niche: c.niche,
    nicheTitle: c.nicheTitle,
    domain: c.domain,
    domainTitle: c.domainTitle,
    level: c.level,
    href: c.href,
  }));

  const semanticCorpus = buildSemanticCorpus(
    allConcepts.map((c) => ({
      id: c.id,
      title: c.title,
      summary: c.summary,
      domainTitle: c.domainTitle,
      body: c.content,
    }))
  );

  // Precompute top semantically similar concepts per concept via cosine similarity
  const similarMap = new Map<string, SimilarConceptSuggestion[]>();
  for (const concept of allConcepts) {
    const vecA = semanticCorpus.vectors[concept.id] ?? {};
    const candidates: SimilarConceptSuggestion[] = [];
    for (const other of allConcepts) {
      if (other.id === concept.id) continue;
      const vecB = semanticCorpus.vectors[other.id] ?? {};
      const sim = cosineSimilarity(vecA, vecB);
      if (sim > 0.08) {
        candidates.push({ concept: other, similarity: sim });
      }
    }
    candidates.sort((a, b) => b.similarity - a.similarity);
    similarMap.set(concept.id, candidates.slice(0, 4));
  }

  return {
    niches,
    nicheMap,
    domainMap,
    conceptMap,
    unlocksMap,
    similarMap,
    semanticCorpus,
    concepts: allConcepts,
    searchIndex,
  };
}

export function getContentStore(): ContentStore {
  if (process.env.NODE_ENV === "production") {
    if (!productionCache) {
      productionCache = loadAndValidateContent();
    }
    return productionCache;
  }
  const now = Date.now();
  if (devCache && now - devCache.loadedAt < 2000) {
    return devCache.store;
  }
  const store = loadAndValidateContent();
  devCache = { store, loadedAt: now };
  return store;
}

export function getNiches(): NicheData[] {
  return getContentStore().niches;
}

export function getNicheBySlug(niche: string): NicheData | undefined {
  if (niche !== "devops" && niche !== "ai-ml") return undefined;
  return getContentStore().nicheMap.get(niche);
}

export function getDomainBySlug(niche: string, domain: string): DomainData | undefined {
  return getContentStore().domainMap.get(`${niche}/${domain}`);
}

export function getConceptById(id: string): ConceptRecord | undefined {
  return getContentStore().conceptMap.get(id);
}

export function getConceptByParams(
  niche: string,
  domain: string,
  slug: string
): ConceptRecord | undefined {
  return getContentStore().conceptMap.get(`${niche}/${domain}/${slug}`);
}

export function getAllConcepts(): ConceptRecord[] {
  return getContentStore().concepts;
}

export function getConceptUnlocks(id: string): ConceptRecord[] {
  return getContentStore().unlocksMap.get(id) ?? [];
}

export function getSearchIndex(): SearchDocument[] {
  return getContentStore().searchIndex;
}

export function getSemanticCorpus(): SemanticCorpus {
  return getContentStore().semanticCorpus;
}

export function getSimilarConcepts(
  id: string,
  limit = 3
): SimilarConceptSuggestion[] {
  return (getContentStore().similarMap.get(id) ?? []).slice(0, limit);
}

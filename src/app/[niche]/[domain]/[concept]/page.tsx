import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { ChevronRight, Clock } from "lucide-react";
import {
  getAllConcepts,
  getConceptById,
  getConceptByParams,
  getConceptUnlocks,
  getDomainBySlug,
  getNicheBySlug,
  getSimilarConcepts,
} from "@/lib/content";
import { mdxComponents } from "@/components/mdx/MdxComponents";
import { NicheBadge } from "@/components/NicheBadge";
import { LevelBadge } from "@/components/LevelBadge";
import { DomainSidebar } from "@/components/concept/DomainSidebar";
import { PrerequisitesPanel } from "@/components/concept/PrerequisitesPanel";
import { ConceptConnectionFlow } from "@/components/concept/ConceptConnectionFlow";
import { CrossLinksPanel } from "@/components/concept/CrossLinksPanel";
import { RelatedConceptsPanel } from "@/components/concept/RelatedConceptsPanel";
import { MarkCompleteButton } from "@/components/concept/MarkCompleteButton";
import { ConceptNav } from "@/components/concept/ConceptNav";

export function generateStaticParams() {
  return getAllConcepts().map((concept) => ({
    niche: concept.niche,
    domain: concept.domain,
    concept: concept.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ niche: string; domain: string; concept: string }>;
}): Promise<Metadata> {
  const { niche, domain, concept: conceptSlug } = await params;
  const concept = getConceptByParams(niche, domain, conceptSlug);
  if (!concept) return { title: "Concept not found" };

  return {
    title: `${concept.title} — ${concept.domainTitle}`,
    description: concept.summary,
  };
}

export default async function ConceptPage({
  params,
}: {
  params: Promise<{ niche: string; domain: string; concept: string }>;
}) {
  const { niche: nicheSlug, domain: domainSlug, concept: conceptSlug } =
    await params;

  const niche = getNicheBySlug(nicheSlug);
  const domain = getDomainBySlug(nicheSlug, domainSlug);
  const concept = getConceptByParams(nicheSlug, domainSlug, conceptSlug);

  if (!niche || !domain || !concept) {
    notFound();
  }

  const sidebarItems = domain.concepts.map((c) => ({
    id: c.id,
    title: c.title,
    href: c.href,
    order: c.order,
    level: c.level,
  }));

  const currentIdx = domain.concepts.findIndex((c) => c.id === concept.id);
  const prevConcept = currentIdx > 0 ? domain.concepts[currentIdx - 1] : null;
  const nextConcept =
    currentIdx >= 0 && currentIdx < domain.concepts.length - 1
      ? domain.concepts[currentIdx + 1]
      : null;

  const prerequisites = concept.prerequisites
    .map((id) => getConceptById(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((item) => ({
      id: item.id,
      title: item.title,
      href: item.href,
      niche: item.niche,
      domainTitle: item.domainTitle,
    }));

  const unlocks = getConceptUnlocks(concept.id).map((item) => ({
    id: item.id,
    title: item.title,
    href: item.href,
    niche: item.niche,
    domainTitle: item.domainTitle,
  }));

  const related = concept.related
    .map((id) => getConceptById(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((item) => ({
      id: item.id,
      title: item.title,
      href: item.href,
      domainTitle: item.domainTitle,
    }));

  const crossLinks = concept.crossLinks
    .map((link) => {
      const target = getConceptById(link.id);
      if (!target) return null;
      return {
        id: target.id,
        title: target.title,
        href: target.href,
        niche: target.niche,
        domainTitle: target.domainTitle,
        note: link.note,
      };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const explicitIds = new Set([
    concept.id,
    ...concept.prerequisites,
    ...concept.related,
    ...concept.crossLinks.map((c) => c.id),
  ]);

  const similar = getSimilarConcepts(concept.id, 4)
    .filter((item) => !explicitIds.has(item.concept.id))
    .slice(0, 3)
    .map((item) => ({
      id: item.concept.id,
      title: item.concept.title,
      href: item.concept.href,
      domainTitle: item.concept.domainTitle,
      matchPercent: Math.round(item.similarity * 100),
    }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-12">
        <DomainSidebar
          niche={niche.slug}
          domainTitle={domain.title}
          domainHref={domain.href}
          concepts={sidebarItems}
          currentConceptId={concept.id}
        />

        <article className="mx-auto w-full max-w-[720px] space-y-8">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400"
          >
            <Link
              href={niche.href}
              className="hover:text-zinc-900 dark:hover:text-zinc-200"
            >
              {niche.title}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <Link
              href={domain.href}
              className="hover:text-zinc-900 dark:hover:text-zinc-200"
            >
              {domain.title}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              {concept.title}
            </span>
          </nav>

          {/* Concept Header */}
          <header className="space-y-4 border-b border-zinc-200/80 pb-7 dark:border-zinc-800/80">
            <div className="flex flex-wrap items-center gap-2">
              <NicheBadge niche={concept.niche} />
              <LevelBadge level={concept.level} />
              <span className="text-xs text-zinc-400 dark:text-zinc-500">
                Lesson {concept.order} of {domain.concepts.length}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-zinc-400 dark:text-zinc-500">
                · <Clock className="h-3 w-3" aria-hidden="true" />
                {concept.readingMinutes} min read
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-100">
              {concept.title}
            </h1>

            <p className="text-base leading-7 text-zinc-600 sm:text-[17px] dark:text-zinc-300">
              {concept.summary}
            </p>
          </header>

          {/* Prerequisites */}
          <PrerequisitesPanel prerequisites={prerequisites} />

          {/* MDX Content */}
          <div className="concept-prose">
            <MDXRemote source={concept.content} components={mdxComponents} />
          </div>

          {/* Completion toggle */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800/80 dark:bg-zinc-900/40">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Got the idea?
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Mark {concept.title} complete to update your {domain.title} progress.
              </p>
            </div>
            <MarkCompleteButton
              conceptId={concept.id}
              conceptTitle={concept.title}
              conceptHref={concept.href}
              niche={concept.niche}
              domainTitle={domain.title}
            />
          </div>

          {/* Big-picture connection flow */}
          <ConceptConnectionFlow
            currentTitle={concept.title}
            currentNiche={concept.niche}
            currentDomainTitle={domain.title}
            prerequisites={prerequisites}
            unlocks={unlocks}
            crossLinks={crossLinks}
          />

          {/* Across niches */}
          <CrossLinksPanel crossLinks={crossLinks} />

          {/* Related concepts & ML content similarity */}
          <RelatedConceptsPanel related={related} similar={similar} />

          {/* Previous / Next within domain */}
          <ConceptNav
            prev={
              prevConcept
                ? { title: prevConcept.title, href: prevConcept.href }
                : null
            }
            next={
              nextConcept
                ? { title: nextConcept.title, href: nextConcept.href }
                : null
            }
          />
        </article>
      </div>
    </div>
  );
}

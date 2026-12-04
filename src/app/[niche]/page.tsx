import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getNicheBySlug, getNiches } from "@/lib/content";
import { NicheBadge } from "@/components/NicheBadge";
import { NicheProgressHeader } from "@/components/NicheProgressHeader";
import { ContinueButton } from "@/components/ContinueButton";
import { DomainCardsGrid } from "@/components/DomainCardsGrid";
import { NicheDomainJourney } from "@/components/NicheDomainJourney";

export function generateStaticParams() {
  return getNiches().map((niche) => ({ niche: niche.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ niche: string }>;
}): Promise<Metadata> {
  const { niche: nicheSlug } = await params;
  const niche = getNicheBySlug(nicheSlug);
  if (!niche) return { title: "Niche not found" };

  return {
    title: niche.title,
    description: niche.description,
  };
}

export default async function NichePage({
  params,
}: {
  params: Promise<{ niche: string }>;
}) {
  const { niche: nicheSlug } = await params;
  const niche = getNicheBySlug(nicheSlug);
  if (!niche) notFound();

  const orderedConcepts = niche.domains.flatMap((d) =>
    d.concepts.map((c) => ({
      id: c.id,
      title: c.title,
      href: c.href,
      niche: c.niche,
      domainTitle: c.domainTitle,
    }))
  );

  const allConceptIds = orderedConcepts.map((c) => c.id);

  const domainCards = niche.domains.map((domain) => ({
    slug: domain.slug,
    title: domain.title,
    description: domain.description,
    order: domain.order,
    icon: domain.icon,
    href: domain.href,
    conceptIds: domain.concepts.map((c) => c.id),
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 sm:py-12">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400"
      >
        <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-200">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-zinc-900 dark:text-zinc-100">
          {niche.title}
        </span>
      </nav>

      <header className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <NicheBadge niche={niche.slug} />
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            {niche.domains.length} domains · {niche.conceptCount} concepts
          </span>
        </div>

        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-100">
            {niche.title}
          </h1>
          <p className="text-base leading-7 text-zinc-600 dark:text-zinc-300">
            {niche.description}
          </p>
        </div>

        <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-sm">
            <NicheProgressHeader niche={niche.slug} conceptIds={allConceptIds} />
          </div>
          <ContinueButton
            orderedConcepts={orderedConcepts}
            nicheFilter={niche.slug}
          />
        </div>
      </header>

      <NicheDomainJourney
        niche={niche.slug}
        domains={domainCards.map((d) => ({
          slug: d.slug,
          title: d.title,
          order: d.order,
          href: d.href,
          conceptIds: d.conceptIds,
        }))}
      />

      <section aria-labelledby="domains-heading" className="space-y-4">
        <h2
          id="domains-heading"
          className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
        >
          Domains in learning order
        </h2>
        <DomainCardsGrid niche={niche.slug} domains={domainCards} />
      </section>
    </div>
  );
}

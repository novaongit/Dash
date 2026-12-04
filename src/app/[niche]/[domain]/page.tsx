import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getDomainBySlug, getNicheBySlug, getNiches } from "@/lib/content";
import { getNicheTheme } from "@/lib/niches";
import { NicheBadge } from "@/components/NicheBadge";
import { DomainIcon } from "@/components/DomainIcon";
import { DomainConceptList } from "@/components/DomainConceptList";

export function generateStaticParams() {
  return getNiches().flatMap((niche) =>
    niche.domains.map((domain) => ({
      niche: niche.slug,
      domain: domain.slug,
    }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ niche: string; domain: string }>;
}): Promise<Metadata> {
  const { niche: nicheSlug, domain: domainSlug } = await params;
  const niche = getNicheBySlug(nicheSlug);
  const domain = getDomainBySlug(nicheSlug, domainSlug);
  if (!niche || !domain) return { title: "Domain not found" };

  return {
    title: `${domain.title} (${niche.title})`,
    description: domain.description,
  };
}

export default async function DomainPage({
  params,
}: {
  params: Promise<{ niche: string; domain: string }>;
}) {
  const { niche: nicheSlug, domain: domainSlug } = await params;
  const niche = getNicheBySlug(nicheSlug);
  const domain = getDomainBySlug(nicheSlug, domainSlug);
  if (!niche || !domain) notFound();

  const theme = getNicheTheme(niche.slug);

  const conceptRows = domain.concepts.map((c) => ({
    id: c.id,
    title: c.title,
    summary: c.summary,
    order: c.order,
    level: c.level,
    href: c.href,
    readingMinutes: c.readingMinutes,
    crossLinkCount: c.crossLinks.length,
  }));

  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 py-10 sm:px-6 sm:py-12">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400"
      >
        <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-200">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link
          href={niche.href}
          className="hover:text-zinc-900 dark:hover:text-zinc-200"
        >
          {niche.title}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-zinc-900 dark:text-zinc-100">
          {domain.title}
        </span>
      </nav>

      <header className="space-y-4">
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${theme.softBgClass} ${theme.textClass}`}
          >
            <DomainIcon name={domain.icon} className="h-4 w-4" />
          </span>
          <NicheBadge niche={niche.slug} />
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Domain {domain.order} · {domain.concepts.length} concepts
          </span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-100">
          {domain.title}
        </h1>
        <p className="max-w-2xl text-base leading-7 text-zinc-600 dark:text-zinc-300">
          {domain.description}
        </p>
      </header>

      <DomainConceptList niche={niche.slug} concepts={conceptRows} />
    </div>
  );
}

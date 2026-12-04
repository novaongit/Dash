import type { Metadata } from "next";
import { getConceptById, getConceptUnlocks, getNiches } from "@/lib/content";
import {
  BigPictureMapClient,
  type MapNicheGroup,
} from "@/components/map/BigPictureMapClient";

export const metadata: Metadata = {
  title: "Big Picture Map",
  description:
    "Explore how DevOps and AI/ML domains and concepts connect across the entire Dash curriculum.",
};

export default function BigPictureMapPage() {
  const niches = getNiches();

  const mapData: MapNicheGroup[] = niches.map((niche) => ({
    slug: niche.slug,
    title: niche.title,
    description: niche.description,
    href: niche.href,
    domains: niche.domains.map((domain) => ({
      slug: domain.slug,
      title: domain.title,
      order: domain.order,
      href: domain.href,
      concepts: domain.concepts.map((concept) => ({
        id: concept.id,
        title: concept.title,
        summary: concept.summary,
        niche: concept.niche,
        domain: concept.domain,
        domainTitle: concept.domainTitle,
        order: concept.order,
        level: concept.level,
        href: concept.href,
        prerequisites: concept.prerequisites,
        unlocks: getConceptUnlocks(concept.id).map((u) => u.id),
        crossLinks: concept.crossLinks
          .map((link) => {
            const target = getConceptById(link.id);
            if (!target) return null;
            return {
              id: target.id,
              title: target.title,
              niche: target.niche,
              note: link.note,
            };
          })
          .filter((item): item is NonNullable<typeof item> => Boolean(item)),
      })),
    })),
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 sm:py-12">
      <header className="max-w-2xl space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-100">
          The Big Picture
        </h1>
        <p className="text-sm leading-6 text-zinc-600 sm:text-base dark:text-zinc-300">
          Hover or tap any concept to see what it builds on, what it unlocks next, and how it bridges across DevOps and AI / ML.
        </p>
      </header>

      <BigPictureMapClient niches={mapData} />
    </div>
  );
}

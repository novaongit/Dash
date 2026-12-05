import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, GitCompareArrows } from "lucide-react";
import { getAllConcepts, getNiches, getSemanticCorpus } from "@/lib/content";
import { COMING_SOON_NICHES } from "@/lib/niches";
import { SearchBar } from "@/components/SearchBar";
import { ContinueButton } from "@/components/ContinueButton";
import { NicheProgressCard } from "@/components/NicheProgressCard";
import { DomainIcon } from "@/components/DomainIcon";
import { SmartNextPanel } from "@/components/SmartNextPanel";

export const metadata: Metadata = {
  title: "Dash — Beginner-Friendly Tech Learning",
  description:
    "Pick a niche, follow a clear domain map, and learn technical concepts in plain language with cross-domain connections.",
};

export default function HomePage() {
  const niches = getNiches();
  const allConcepts = getAllConcepts();
  const semanticCorpus = getSemanticCorpus();

  const orderedCandidates = allConcepts.map((c) => ({
    id: c.id,
    title: c.title,
    href: c.href,
    niche: c.niche,
    domainTitle: c.domainTitle,
  }));

  const recommenderConcepts = allConcepts.map((c) => ({
    id: c.id,
    title: c.title,
    summary: c.summary,
    href: c.href,
    niche: c.niche,
    domainTitle: c.domainTitle,
    level: c.level,
    prerequisites: c.prerequisites,
    crossLinks: c.crossLinks.map((cl) => ({ id: cl.id })),
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-20 px-4 py-14 sm:px-6 sm:py-20">
      {/* Minimalistic Hero */}
      <section className="max-w-3xl space-y-6">
        <p className="text-xs font-semibold tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
          Plain-language foundations
        </p>

        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl sm:leading-[1.12] dark:text-zinc-100">
          Learn how modern tech fits together, without jargon.
        </h1>

        <p className="max-w-2xl text-base leading-7 text-zinc-600 sm:text-lg dark:text-zinc-300">
          Short, predictable lessons that explain what a term means, why it exists, and how it connects across DevOps and AI/ML.
        </p>

        <div className="flex flex-col items-start gap-3 pt-2">
          <SearchBar />
          <div className="flex flex-wrap items-center gap-3">
            <ContinueButton orderedConcepts={orderedCandidates} />
            <Link
              href="/map"
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-white px-4 py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
            >
              <Compass className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
              Explore Big Picture Map
            </Link>
          </div>
        </div>
      </section>

      {/* Personalized ML Recommendations (shown once learner starts) */}
      <SmartNextPanel
        concepts={recommenderConcepts}
        semanticCorpus={semanticCorpus}
      />

      {/* Niches */}
      <section aria-labelledby="niches-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="niches-heading"
              className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
            >
              Pick a niche
            </h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Follow domains in order. Progress saves automatically in your browser.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {niches.map((niche) => (
            <NicheProgressCard
              key={niche.slug}
              slug={niche.slug}
              title={niche.title}
              description={niche.description}
              href={niche.href}
              domainNames={niche.domains.map((d) => d.title)}
              conceptIds={niche.domains.flatMap((d) =>
                d.concepts.map((c) => c.id)
              )}
            />
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {COMING_SOON_NICHES.map((item) => (
            <div
              key={item.slug}
              aria-disabled="true"
              className="flex items-start gap-3 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 p-4 opacity-70 select-none dark:border-zinc-800 dark:bg-zinc-900/30"
            >
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-zinc-200/70 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                <DomainIcon name={item.icon} className="h-4 w-4" />
              </span>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                    {item.title}
                  </h3>
                  <span className="rounded-full bg-zinc-200/70 px-2 py-0.5 text-[10px] font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                    Soon
                  </span>
                </div>
                <p className="text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Big-Picture Bridge Spotlight */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 sm:p-8 dark:border-zinc-800/80 dark:bg-zinc-900/40">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
              See the whole system
            </div>
            <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Every lesson links to how other fields use it
            </h2>
            <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-300">
              Instead of memorizing isolated definitions, trace how tools in DevOps directly power real AI/ML systems.
            </p>
          </div>
          <Link
            href="/map"
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-zinc-50 px-4 py-2 text-xs font-medium text-zinc-800 transition-colors hover:border-zinc-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:border-zinc-700"
          >
            View full map
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <Link
            href="/devops/containers/docker"
            className="rounded-xl border border-zinc-200/70 bg-zinc-50/70 p-4 transition-colors hover:border-sky-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-sky-700"
          >
            <div className="text-xs font-medium text-sky-600 dark:text-sky-400">
              Docker ↔ Model Serving
            </div>
            <p className="mt-1 text-xs leading-5 text-zinc-600 dark:text-zinc-300">
              Why packaging an app once lets ML models run reliably in production.
            </p>
          </Link>
          <Link
            href="/devops/automation/ci"
            className="rounded-xl border border-zinc-200/70 bg-zinc-50/70 p-4 transition-colors hover:border-sky-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-sky-700"
          >
            <div className="text-xs font-medium text-sky-600 dark:text-sky-400">
              CI / CD ↔ ML Pipelines
            </div>
            <p className="mt-1 text-xs leading-5 text-zinc-600 dark:text-zinc-300">
              How automated software tests inspire automated model training loops.
            </p>
          </Link>
          <Link
            href="/ai-ml/mlops/model-monitoring-and-drift"
            className="rounded-xl border border-zinc-200/70 bg-zinc-50/70 p-4 transition-colors hover:border-violet-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-violet-700"
          >
            <div className="text-xs font-medium text-violet-600 dark:text-violet-400">
              Model Drift ↔ Monitoring
            </div>
            <p className="mt-1 text-xs leading-5 text-zinc-600 dark:text-zinc-300">
              Why healthy servers can still give bad predictions when real-world data shifts.
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}

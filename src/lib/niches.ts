export type ActiveNicheSlug = "devops" | "ai-ml";

export interface NicheTheme {
  slug: ActiveNicheSlug;
  title: string;
  shortTitle: string;
  tagline: string;
  accentHex: string;
  dotClass: string;
  badgeClass: string;
  pillClass: string;
  borderHoverClass: string;
  progressBarClass: string;
  softBgClass: string;
  textClass: string;
  ringClass: string;
}

export const ACTIVE_NICHE_THEMES: Record<ActiveNicheSlug, NicheTheme> = {
  devops: {
    slug: "devops",
    title: "DevOps",
    shortTitle: "DevOps",
    tagline: "Ship, automate, and keep software running reliably.",
    accentHex: "#0284c7",
    dotClass: "bg-sky-500",
    badgeClass:
      "bg-sky-50/90 text-sky-700 border-sky-200/80 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/70",
    pillClass:
      "bg-sky-600 text-white dark:bg-sky-500 dark:text-zinc-950",
    borderHoverClass:
      "hover:border-sky-300 dark:hover:border-sky-600/80",
    progressBarClass: "bg-sky-500 dark:bg-sky-400",
    softBgClass: "bg-sky-50/70 dark:bg-sky-950/30",
    textClass: "text-sky-600 dark:text-sky-400",
    ringClass: "focus-visible:ring-sky-500",
  },
  "ai-ml": {
    slug: "ai-ml",
    title: "AI / ML",
    shortTitle: "AI / ML",
    tagline: "Understand data, models, training, and production ML.",
    accentHex: "#7c3aed",
    dotClass: "bg-violet-500",
    badgeClass:
      "bg-violet-50/90 text-violet-700 border-violet-200/80 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800/70",
    pillClass:
      "bg-violet-600 text-white dark:bg-violet-500 dark:text-zinc-950",
    borderHoverClass:
      "hover:border-violet-300 dark:hover:border-violet-600/80",
    progressBarClass: "bg-violet-500 dark:bg-violet-400",
    softBgClass: "bg-violet-50/70 dark:bg-violet-950/30",
    textClass: "text-violet-600 dark:text-violet-400",
    ringClass: "focus-visible:ring-violet-500",
  },
};

export interface ComingSoonNiche {
  slug: string;
  title: string;
  description: string;
  icon: "shield" | "blocks" | "code";
}

export const COMING_SOON_NICHES: ComingSoonNiche[] = [
  {
    slug: "cybersecurity",
    title: "Cybersecurity",
    description:
      "Security fundamentals, threat modeling, cryptography, and keeping systems safe.",
    icon: "shield",
  },
  {
    slug: "blockchain",
    title: "Blockchain",
    description:
      "Distributed ledgers, consensus, wallets, and how decentralized networks agree on state.",
    icon: "blocks",
  },
  {
    slug: "development",
    title: "Development",
    description:
      "Web fundamentals, APIs, databases, testing, and how software systems fit together.",
    icon: "code",
  },
];

export function isActiveNiche(value: string): value is ActiveNicheSlug {
  return value === "devops" || value === "ai-ml";
}

export function getNicheTheme(niche: ActiveNicheSlug): NicheTheme {
  return ACTIVE_NICHE_THEMES[niche];
}

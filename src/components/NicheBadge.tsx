import { getNicheTheme, type ActiveNicheSlug } from "@/lib/niches";

export function NicheBadge({
  niche,
  className = "",
}: {
  niche: ActiveNicheSlug;
  className?: string;
}) {
  const theme = getNicheTheme(niche);
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${theme.badgeClass} ${className}`}
    >
      {theme.shortTitle}
    </span>
  );
}

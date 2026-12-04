export function LevelBadge({
  level,
  className = "",
}: {
  level: "beginner" | "intermediate";
  className?: string;
}) {
  const styles =
    level === "beginner"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/80 dark:bg-emerald-950/50 dark:text-emerald-300"
      : "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/80 dark:bg-amber-950/50 dark:text-amber-300";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${styles} ${className}`}
    >
      {level}
    </span>
  );
}

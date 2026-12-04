import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-zinc-200/70 py-8 text-xs text-zinc-500 dark:border-zinc-800/70 dark:text-zinc-400">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            Dash
          </span>{" "}
          · Plain-language tech concepts &amp; how they connect.
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <Link href="/devops" className="hover:text-zinc-900 dark:hover:text-zinc-200">
            DevOps
          </Link>
          <Link href="/ai-ml" className="hover:text-zinc-900 dark:hover:text-zinc-200">
            AI / ML
          </Link>
          <Link href="/map" className="hover:text-zinc-900 dark:hover:text-zinc-200">
            Big Picture
          </Link>
          <Link href="/search" className="hover:text-zinc-900 dark:hover:text-zinc-200">
            Search
          </Link>
        </div>
      </div>
    </footer>
  );
}

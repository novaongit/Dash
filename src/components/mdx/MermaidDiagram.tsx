"use client";

import { useEffect, useId, useState } from "react";
import mermaid from "mermaid";
import { useTheme } from "@/components/ThemeProvider";

export function MermaidDiagram({ chart }: { chart: string }) {
  const reactId = useId();
  const safeId = `mermaid-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const { theme } = useTheme();
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      try {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: theme === "dark" ? "dark" : "neutral",
          fontFamily: "inherit",
        });

        const uniqueRenderId = `${safeId}-${Date.now()}`;
        const { svg: renderedSvg } = await mermaid.render(
          uniqueRenderId,
          chart.trim()
        );
        if (!cancelled) {
          setSvg(renderedSvg);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to render diagram");
        }
      }
    }

    renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [chart, theme, safeId]);

  if (error) {
    return (
      <div className="my-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
        <p className="font-medium">Diagram preview unavailable</p>
        <pre className="mt-2 overflow-x-auto text-[11px]">{chart}</pre>
      </div>
    );
  }

  return (
    <figure className="not-prose my-6 overflow-x-auto rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800/80 dark:bg-zinc-900/50">
      {svg ? (
        <div
          className="flex justify-center [&_svg]:h-auto [&_svg]:max-w-full"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="flex h-28 items-center justify-center text-xs text-zinc-400">
          Rendering diagram...
        </div>
      )}
    </figure>
  );
}

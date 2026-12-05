"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";

interface Point {
  x: number;
  y: number;
}

const PRESETS: Record<string, { label: string; xLabel: string; yLabel: string; points: Point[] }> = {
  study: {
    label: "Study hours vs Score",
    xLabel: "Hours studied",
    yLabel: "Score",
    points: [
      { x: 1.2, y: 2.1 },
      { x: 2.3, y: 3.0 },
      { x: 3.5, y: 4.1 },
      { x: 4.8, y: 5.0 },
      { x: 6.1, y: 6.8 },
      { x: 7.4, y: 7.5 },
      { x: 8.6, y: 8.9 },
    ],
  },
  houses: {
    label: "House size vs Price",
    xLabel: "Size (100s sq ft)",
    yLabel: "Price ($100k)",
    points: [
      { x: 1.5, y: 2.0 },
      { x: 2.8, y: 3.1 },
      { x: 4.0, y: 4.8 },
      { x: 5.5, y: 5.2 },
      { x: 7.0, y: 7.4 },
      { x: 8.5, y: 8.3 },
    ],
  },
};

function fitOrdinaryLeastSquares(points: Point[]) {
  const n = points.length;
  if (n < 2) {
    return { w: 0, b: points[0]?.y ?? 5, mse: 0 };
  }

  let sumX = 0;
  let sumY = 0;
  for (const p of points) {
    sumX += p.x;
    sumY += p.y;
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let num = 0;
  let den = 0;
  for (const p of points) {
    const dx = p.x - meanX;
    num += dx * (p.y - meanY);
    den += dx * dx;
  }

  const w = den === 0 ? 0 : num / den;
  const b = meanY - w * meanX;

  let errSum = 0;
  for (const p of points) {
    const pred = w * p.x + b;
    errSum += (p.y - pred) ** 2;
  }

  return { w, b, mse: errSum / n };
}

export function LinearRegressionLab() {
  const [presetKey, setPresetKey] = useState<"study" | "houses">("study");
  const [points, setPoints] = useState<Point[]>(PRESETS.study.points);
  const [testX, setTestX] = useState<number>(5.0);

  const preset = PRESETS[presetKey];
  const { w, b, mse } = useMemo(() => fitOrdinaryLeastSquares(points), [points]);
  const predictedY = Math.max(0, Math.min(10, w * testX + b));

  const W = 420;
  const H = 230;
  const PAD = 28;
  const toSvgX = (x: number) => PAD + (x / 10) * (W - PAD * 2);
  const toSvgY = (y: number) => H - PAD - (y / 10) * (H - PAD * 2);

  const handleSvgClick = (event: React.MouseEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * W;
    const py = ((event.clientY - rect.top) / rect.height) * H;
    const x = Math.max(0.3, Math.min(9.7, ((px - PAD) / (W - PAD * 2)) * 10));
    const y = Math.max(0.3, Math.min(9.7, ((H - PAD - py) / (H - PAD * 2)) * 10));
    setPoints((prev) => [...prev, { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) }]);
  };

  const yAt0 = b;
  const yAt10 = w * 10 + b;

  return (
    <div className="not-prose my-6 rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800/80 dark:bg-zinc-900/50">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold tracking-wider text-violet-600 uppercase dark:text-violet-400">
            Interactive ML Lab
          </div>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Click the chart to add points &amp; watch the line re-fit
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["study", "houses"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setPresetKey(key);
                setPoints(PRESETS[key].points);
              }}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                presetKey === key
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300"
              }`}
            >
              {PRESETS[key].label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPoints(preset.points)}
            aria-label="Reset points"
            className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-2.5 py-1 text-[11px] font-medium text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-zinc-100 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-950/60">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          onClick={handleSvgClick}
          className="h-auto w-full cursor-crosshair select-none"
          role="img"
          aria-label="Interactive linear regression scatter plot"
        >
          {/* Grid lines */}
          {[2, 4, 6, 8].map((v) => (
            <g key={v}>
              <line
                x1={toSvgX(v)}
                y1={PAD}
                x2={toSvgX(v)}
                y2={H - PAD}
                className="stroke-zinc-200/70 dark:stroke-zinc-800"
                strokeWidth="1"
              />
              <line
                x1={PAD}
                y1={toSvgY(v)}
                x2={W - PAD}
                y2={toSvgY(v)}
                className="stroke-zinc-200/70 dark:stroke-zinc-800"
                strokeWidth="1"
              />
            </g>
          ))}

          {/* Axes */}
          <line
            x1={PAD}
            y1={H - PAD}
            x2={W - PAD}
            y2={H - PAD}
            className="stroke-zinc-300 dark:stroke-zinc-700"
            strokeWidth="1.5"
          />
          <line
            x1={PAD}
            y1={PAD}
            x2={PAD}
            y2={H - PAD}
            className="stroke-zinc-300 dark:stroke-zinc-700"
            strokeWidth="1.5"
          />

          {/* Residual error lines */}
          {points.map((p, i) => {
            const pred = w * p.x + b;
            return (
              <line
                key={`err-${i}`}
                x1={toSvgX(p.x)}
                y1={toSvgY(p.y)}
                x2={toSvgX(p.x)}
                y2={toSvgY(pred)}
                className="stroke-rose-400/60"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            );
          })}

          {/* Fitted line */}
          <line
            x1={toSvgX(0)}
            y1={toSvgY(yAt0)}
            x2={toSvgX(10)}
            y2={toSvgY(yAt10)}
            className="stroke-violet-600 dark:stroke-violet-400"
            strokeWidth="2.5"
          />

          {/* Predicted point for slider */}
          <circle
            cx={toSvgX(testX)}
            cy={toSvgY(predictedY)}
            r="5.5"
            className="fill-emerald-500 stroke-white dark:stroke-zinc-950"
            strokeWidth="2"
          />

          {/* Data points */}
          {points.map((p, idx) => (
            <circle
              key={`pt-${idx}`}
              cx={toSvgX(p.x)}
              cy={toSvgY(p.y)}
              r="4.5"
              className="fill-zinc-900 dark:fill-zinc-100"
            />
          ))}

          <text
            x={W / 2}
            y={H - 6}
            textAnchor="middle"
            className="fill-zinc-400 text-[10px]"
          >
            {preset.xLabel}
          </text>
        </svg>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-zinc-50 px-3.5 py-2.5 text-xs dark:bg-zinc-950/60">
          <div className="text-zinc-500 dark:text-zinc-400">Learned formula</div>
          <div className="mt-0.5 font-mono font-semibold text-zinc-900 dark:text-zinc-100">
            y = {w.toFixed(2)}x {b >= 0 ? "+" : "-"} {Math.abs(b).toFixed(2)}
          </div>
          <div className="mt-0.5 text-[11px] text-zinc-500">
            Mean Squared Error: <span className="font-medium tabular-nums">{mse.toFixed(3)}</span>
          </div>
        </div>

        <div className="rounded-xl bg-zinc-50 px-3.5 py-2.5 text-xs dark:bg-zinc-950/60">
          <div className="flex items-center justify-between">
            <label htmlFor="lr-predict-slider" className="text-zinc-500 dark:text-zinc-400">
              Predict for x = <strong className="text-zinc-900 dark:text-zinc-100">{testX.toFixed(1)}</strong>
            </label>
            <span className="font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
              ŷ = {predictedY.toFixed(2)}
            </span>
          </div>
          <input
            id="lr-predict-slider"
            type="range"
            min="0.5"
            max="9.5"
            step="0.5"
            value={testX}
            onChange={(e) => setTestX(Number(e.target.value))}
            className="mt-2 w-full accent-emerald-600"
          />
        </div>
      </div>
    </div>
  );
}

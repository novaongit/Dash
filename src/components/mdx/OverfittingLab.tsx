"use client";

import { useMemo, useState } from "react";

interface DataPoint {
  x: number;
  y: number;
}

// Smooth underlying trend y = 0.12*(x-5)^2 + 1.8 + 0.55*x with realistic noise
const TRAIN_POINTS: DataPoint[] = [
  { x: 0.7, y: 4.9 },
  { x: 1.6, y: 3.1 },
  { x: 2.4, y: 4.5 },
  { x: 3.3, y: 3.3 },
  { x: 4.4, y: 4.2 },
  { x: 5.2, y: 5.5 },
  { x: 6.3, y: 4.8 },
  { x: 7.2, y: 6.9 },
  { x: 8.3, y: 6.6 },
  { x: 9.2, y: 9.1 },
];

const TEST_POINTS: DataPoint[] = [
  { x: 1.1, y: 4.0 },
  { x: 2.9, y: 3.8 },
  { x: 5.8, y: 5.1 },
  { x: 7.8, y: 7.0 },
];

/**
 * Fits polynomial y = c0 + c1*u + ... + cd*u^d using tiny ridge-stabilized
 * normal equations (u normalized to [-1, 1] for numerical stability).
 */
function fitPolynomial(points: DataPoint[], degree: number): number[] {
  const m = degree + 1;
  const A: number[][] = Array.from({ length: m }, () => Array(m).fill(0));
  const b: number[] = Array(m).fill(0);

  for (const pt of points) {
    const u = (pt.x - 5) / 5;
    const powers: number[] = [1];
    for (let k = 1; k < m; k++) {
      powers.push(powers[k - 1] * u);
    }

    for (let i = 0; i < m; i++) {
      b[i] += powers[i] * pt.y;
      for (let j = 0; j < m; j++) {
        A[i][j] += powers[i] * powers[j];
      }
    }
  }

  // Tiny ridge penalty keeps higher-degree matrix invertible
  for (let i = 1; i < m; i++) {
    A[i][i] += 1e-5;
  }

  // Gaussian elimination with partial pivoting
  for (let col = 0; col < m; col++) {
    let pivotRow = col;
    for (let row = col + 1; row < m; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[pivotRow][col])) {
        pivotRow = row;
      }
    }
    [A[col], A[pivotRow]] = [A[pivotRow], A[col]];
    [b[col], b[pivotRow]] = [b[pivotRow], b[col]];

    const pivot = A[col][col] || 1e-12;
    for (let j = col; j < m; j++) A[col][j] /= pivot;
    b[col] /= pivot;

    for (let row = 0; row < m; row++) {
      if (row === col) continue;
      const factor = A[row][col];
      for (let j = col; j < m; j++) {
        A[row][j] -= factor * A[col][j];
      }
      b[row] -= factor * b[col];
    }
  }

  return b;
}

function evalPolynomial(coeffs: number[], x: number): number {
  const u = (x - 5) / 5;
  let y = 0;
  let uPow = 1;
  for (const c of coeffs) {
    y += c * uPow;
    uPow *= u;
  }
  return y;
}

function computeMse(points: DataPoint[], coeffs: number[]): number {
  let sum = 0;
  for (const p of points) {
    const diff = p.y - evalPolynomial(coeffs, p.x);
    sum += diff * diff;
  }
  return sum / points.length;
}

export function OverfittingLab() {
  const [degree, setDegree] = useState<number>(3);
  const [showTest, setShowTest] = useState<boolean>(true);

  const { coeffs, trainMse, testMse, curvePath } = useMemo(() => {
    const fitted = fitPolynomial(TRAIN_POINTS, degree);
    const trErr = computeMse(TRAIN_POINTS, fitted);
    const teErr = computeMse(TEST_POINTS, fitted);

    const W = 420;
    const H = 220;
    const PAD = 26;
    const toSvgX = (x: number) => PAD + (x / 10) * (W - PAD * 2);
    const toSvgY = (y: number) => {
      const clamped = Math.max(-0.5, Math.min(11.5, y));
      return H - PAD - (clamped / 11) * (H - PAD * 2);
    };

    const segments: string[] = [];
    for (let i = 0; i <= 90; i++) {
      const x = 0.4 + (i / 90) * 9.1;
      const y = evalPolynomial(fitted, x);
      segments.push(
        `${i === 0 ? "M" : "L"}${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`
      );
    }

    return {
      coeffs: fitted,
      trainMse: trErr,
      testMse: teErr,
      curvePath: segments.join(" "),
    };
  }, [degree]);

  const W = 420;
  const H = 220;
  const PAD = 26;
  const toSvgX = (x: number) => PAD + (x / 10) * (W - PAD * 2);
  const toSvgY = (y: number) => H - PAD - (y / 11) * (H - PAD * 2);

  const status =
    degree === 1
      ? {
          label: "Underfitting (too simple)",
          badge:
            "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
        }
      : degree <= 4
        ? {
            label: "Balanced fit (generalizes well)",
            badge:
              "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
          }
        : {
            label: "Overfitting (memorizing noise)",
            badge:
              "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300",
          };

  // Reference coeffs unused warning prevention
  void coeffs;

  return (
    <div className="not-prose my-6 rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800/80 dark:bg-zinc-900/50">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold tracking-wider text-violet-600 uppercase dark:text-violet-400">
            Interactive ML Lab
          </div>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Drag complexity to see Underfitting vs. Overfitting live
          </h3>
        </div>
        <span
          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${status.badge}`}
        >
          {status.label}
        </span>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-zinc-100 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-950/60">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label="Interactive polynomial overfitting demonstration"
        >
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

          <path
            d={curvePath}
            fill="none"
            className="stroke-violet-600 dark:stroke-violet-400"
            strokeWidth="2.5"
          />

          {TRAIN_POINTS.map((p, idx) => (
            <circle
              key={`tr-${idx}`}
              cx={toSvgX(p.x)}
              cy={toSvgY(p.y)}
              r="4.5"
              className="fill-zinc-900 dark:fill-zinc-100"
            />
          ))}

          {showTest &&
            TEST_POINTS.map((p, idx) => (
              <circle
                key={`te-${idx}`}
                cx={toSvgX(p.x)}
                cy={toSvgY(p.y)}
                r="5"
                className="fill-emerald-500 stroke-white dark:stroke-zinc-950"
                strokeWidth="2"
              />
            ))}
        </svg>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-900 dark:bg-zinc-100" />
            Training points (10)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Unseen test points (4)
          </span>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-1.5">
          <input
            type="checkbox"
            checked={showTest}
            onChange={(e) => setShowTest(e.target.checked)}
            className="accent-emerald-600"
          />
          Show test points
        </label>
      </div>

      <div className="mt-4 space-y-3 rounded-xl bg-zinc-50 p-3.5 dark:bg-zinc-950/60">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="poly-degree-slider" className="font-medium text-zinc-700 dark:text-zinc-200">
            Model flexibility (Polynomial degree): <strong>{degree}</strong>
          </label>
          <span className="text-[11px] text-zinc-400">1 = rigid line · 9 = wiggly</span>
        </div>
        <input
          id="poly-degree-slider"
          type="range"
          min="1"
          max="9"
          step="1"
          value={degree}
          onChange={(e) => setDegree(Number(e.target.value))}
          className="w-full accent-violet-600"
        />

        <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
          <div>
            <span className="text-zinc-500 dark:text-zinc-400">Train Error (MSE): </span>
            <strong className="tabular-nums text-zinc-900 dark:text-zinc-100">
              {trainMse.toFixed(2)}
            </strong>
          </div>
          <div>
            <span className="text-zinc-500 dark:text-zinc-400">Test Error (MSE): </span>
            <strong
              className={`tabular-nums ${
                testMse > 2.5
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-emerald-600 dark:text-emerald-400"
              }`}
            >
              {testMse.toFixed(2)}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
}

// The only measured figures the chart prints. Nothing else on the chart is a number from a run.
//
// Source: the public benchmark page (sproutboat-docs, docs/benchmarks.mdx, section "Waking a sleeping app"; run started
// 2026-12-09T11:53:49Z on a Hetzner ccx33, sproutd, medians of 3 trials), the rows "wake, first request p50 ms" and
// "wake, first request p99 ms". A click on a sleeping vessel is a first request, so those two rows are the ones used.
//
//   wake, first request p50 ms  2.25 (2.19–2.27, n=3)
//   wake, first request p99 ms  6.93 (6.69–7.02, n=3)
//
// The ranges are the lowest and highest of the three trials. Move these only with that page.
export const WAKE_MS = {
  p50: 2.25,
  p99: 6.93,
  /** the p50 of the slowest and fastest trial */
  p50Range: [2.19, 2.27],
  /** the p99 of the fastest and slowest trial */
  p99Range: [6.69, 7.02],
} as const;

/** share of labels drawn from the p99 range (the p99 is the slowest 1 in 100; a few more are shown so the spread is visible) */
const TAIL = 0.08;

/**
 * One wake time for a label, in ms to two decimals like the benchmark table. `u` and `v` are uniform in [0, 1). Every value
 * lies inside a measured range, so none is below the fastest measured trial (2.19 ms) or above the slowest (7.02 ms).
 */
export function wakeSample(u: number, v: number): number {
  const [lo, hi] = u < TAIL ? WAKE_MS.p99Range : WAKE_MS.p50Range;
  return Math.round((lo + (hi - lo) * v) * 100) / 100;
}

/** "2.25 ms" */
export const fmtMs = (ms: number): string => `${ms.toFixed(2)} ms`;

import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fmtMs, WAKE_MS, wakeSample } from "../site/src/hero/chart/measured";

const chart = join(import.meta.dir, "../site/src/hero/chart");

describe("the hero chart prints only measured numbers", () => {
  test("a wake label never leaves the published trial ranges", () => {
    const lo = Math.min(...WAKE_MS.p50Range, ...WAKE_MS.p99Range);
    const hi = Math.max(...WAKE_MS.p50Range, ...WAKE_MS.p99Range);
    for (let i = 0; i <= 50; i++)
      for (let j = 0; j < 50; j++) {
        const ms = wakeSample(i / 50 - 1e-9, j / 50);
        expect(ms).toBeGreaterThanOrEqual(lo);
        expect(ms).toBeLessThanOrEqual(hi);
      }
    expect(wakeSample(0.5, 0)).toBe(WAKE_MS.p50Range[0]);
    expect(wakeSample(0, 0)).toBe(WAKE_MS.p99Range[0]);
  });

  test("the published medians sit inside their ranges", () => {
    expect(WAKE_MS.p50).toBeGreaterThanOrEqual(WAKE_MS.p50Range[0]);
    expect(WAKE_MS.p50).toBeLessThanOrEqual(WAKE_MS.p50Range[1]);
    expect(WAKE_MS.p99).toBeGreaterThanOrEqual(WAKE_MS.p99Range[0]);
    expect(WAKE_MS.p99).toBeLessThanOrEqual(WAKE_MS.p99Range[1]);
    expect(fmtMs(WAKE_MS.p50)).toBe("2.25 ms");
  });

  test("no simulated figure, hint line or caption is left in the chart or its page copy", () => {
    const scene = readFileSync(join(chart, "scene.ts"), "utf8");
    for (const gone of [
      /~6 ms/,
      /\b6 ms\b/,
      /simulated/i,
      /illustrative/i,
      /Click the water/,
      /hold to sweep/,
      /1\.28 MiB/,
    ])
      expect(scene).not.toMatch(gone);
  });
});

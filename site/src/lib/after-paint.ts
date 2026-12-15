/**
 * Runs `fn` in an idle slot after the page's first largest paint (the headline) has been reported, or after `max` ms
 * as a backstop. The islands that make the page interactive (React, Base UI, the chart) are not part of that paint,
 * so they start behind it instead of competing with it for the network and the main thread. A browser that reports
 * no largest-contentful-paint entries starts them after `load` instead.
 */
export function afterFirstPaint(fn: () => void, max = 1200): void {
  let done = false;
  let po: PerformanceObserver | undefined;
  let timer = 0;
  const run = (): void => {
    if (done) return;
    done = true;
    po?.disconnect();
    clearTimeout(timer);
    if ("requestIdleCallback" in window) requestIdleCallback(fn, { timeout: 800 });
    else setTimeout(fn, 100);
  };
  // observe() ignores a type the browser does not know instead of throwing, so ask first
  const supported =
    globalThis.PerformanceObserver !== undefined &&
    PerformanceObserver.supportedEntryTypes?.includes("largest-contentful-paint");
  if (supported) {
    try {
      po = new PerformanceObserver(() => requestAnimationFrame(() => setTimeout(run, 0)));
      po.observe({ type: "largest-contentful-paint", buffered: true });
      timer = window.setTimeout(run, max);
      return;
    } catch {
      /* fall through to the load path */
    }
  }
  if (document.readyState === "complete") setTimeout(run, 0);
  else addEventListener("load", () => setTimeout(run, 0), { once: true });
}

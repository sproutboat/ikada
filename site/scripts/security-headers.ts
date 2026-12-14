/**
 * Security headers for the ikada docs app (sproutboat.com/ikada), for the Cloud edge.
 *
 * The pages come from the Cloud's asset store, which applies the rules of a root `_headers` file; no handler sees them, so no nonce can be added per
 * response. `scripts/postbuild.ts` writes one `/*` rule into `dist/_headers` (the root of the assets directory) with:
 *
 *  - the headers below, which apply as they are;
 *  - a page Content-Security-Policy-Report-Only, with the sha256 of every inline script of the build. It is Report-Only: a browser logs a violation and
 *    blocks nothing. To enforce it, rename the header after a live page load that shows no violation.
 *
 * `src/sprout.js` answers the redirects itself and sets the same list (its copy is checked against this one by test/security-headers.test.ts).
 * Strict-Transport-Security has no includeSubDomains (not every subdomain is confirmed to be served over HTTPS) and no preload.
 * Permissions-Policy names only features Chrome knows (no console warnings) and leaves clipboard-write alone (the copy buttons).
 */
import { createHash } from "node:crypto";

/**
 * The one third-party origin: the visit counter's collector, which the pages only POST to (connect-src). Its script is served from this
 * origin (public/js/risulta.js), so no page loads code from another origin.
 */
export const STATS_ORIGIN = "https://stats.brnr.dev";

export const SECURITY_HEADERS: Record<string, string> = {
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy":
    "accelerometer=(), camera=(), display-capture=(), geolocation=(), gyroscope=(), hid=(), magnetometer=(), microphone=(), midi=(), payment=(), serial=(), usb=(), xr-spatial-tracking=()",
  "X-Frame-Options": "SAMEORIGIN",
  // the enforced part of the policy
  "Content-Security-Policy": "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'",
};

/** The sha256 source of every inline executable script (classic or module) in a page. Data blocks (json, ld+json) are not scripts to CSP. */
export function inlineScriptHashes(html: string): string[] {
  const out: string[] = [];
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    const attrs = m[1]!;
    if (/\bsrc\s*=/.test(attrs)) continue;
    const type = /\btype\s*=\s*["']?([^"'\s>]+)/.exec(attrs)?.[1] ?? "";
    if (type !== "" && type !== "module" && type !== "text/javascript" && type !== "speculationrules") continue;
    out.push(`'sha256-${createHash("sha256").update(m[2]!).digest("base64")}'`);
  }
  return out;
}

/** Absolute origins a page loads from (an <a href> is a link the visitor follows, not a load). */
export function loadedOrigins(html: string): string[] {
  const out = new Set<string>();
  for (const m of html.matchAll(/<(script|link|img|source|iframe|video|audio|embed|object|track|input)\b([^>]*)>/g)) {
    const attrs = m[2]!;
    if (
      m[1] === "link" &&
      !/\brel\s*=\s*["']?(stylesheet|icon|apple-touch-icon|preload|modulepreload|manifest|prefetch)/.test(attrs)
    )
      continue;
    for (const a of attrs.matchAll(/\b(?:src|href|poster|data|srcset)\s*=\s*["']([^"']*)["']/g)) {
      for (const part of a[1]!.split(",")) {
        const u = part.trim().split(/\s+/)[0]!;
        if (/^https?:\/\//.test(u)) out.add(new URL(u).origin);
      }
    }
  }
  return [...out].sort();
}

/** The page policy. data: fonts are the small font files the stylesheets inline; data: images are the SVGs they inline as backgrounds. */
export function pagePolicy(hashes: string[]): string {
  return [
    "default-src 'self'",
    ["script-src 'self'", ...hashes].join(" "),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self' data:",
    `connect-src 'self' ${STATS_ORIGIN}`,
    "media-src 'self'",
    "manifest-src 'self'",
    "worker-src 'self'",
    "frame-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ].join("; ");
}

/** The `/*` rule for `_headers`. Throws when a page loads from an origin the policy does not name. */
export function headersRule(pages: { name: string; html: string }[]): string {
  const hashes = new Set<string>();
  const problems: string[] = [];
  for (const { name, html } of pages) {
    for (const h of inlineScriptHashes(html)) hashes.add(h);
    for (const origin of loadedOrigins(html))
      problems.push(`${name}: loads from ${origin}, which the Content-Security-Policy does not name`);
  }
  if (problems.length > 0) throw new Error(problems.slice(0, 20).join("\n"));
  const lines = Object.entries(SECURITY_HEADERS).map(([k, v]) => `  ${k}: ${v}`);
  lines.push(`  Content-Security-Policy-Report-Only: ${pagePolicy([...hashes].sort())}`);
  return `# Written by scripts/postbuild.ts (see scripts/security-headers.ts).\n/*\n${lines.join("\n")}\n`;
}

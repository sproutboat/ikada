// Security headers of the ikada docs app: on the files the asset store serves (the `/*` rule that site/scripts/postbuild.ts writes into
// dist/_headers) and on the redirect site/src/sprout.js answers itself. Both lists must say the same thing.
import { createHash } from "node:crypto";
import { expect, test } from "bun:test";
import {
  headersRule,
  inlineScriptHashes,
  loadedOrigins,
  SECURITY_HEADERS,
  STATS_ORIGIN,
} from "../site/scripts/security-headers";

// the sprout is plain JS with no types; a variable specifier keeps tsc from asking for a declaration file
const sproutPath = "../site/src/sprout.js";
// SAFETY: sprout.js is the site's untyped worker module; its default export is the fetch handler the tests call.
const sprout = (await import(sproutPath)).default as {
  fetch(request: Request, env: { ASSETS: { fetch(request: Request): Response } }): Response;
};
const env = {
  ASSETS: { fetch: () => new Response("<!doctype html>", { status: 200, headers: { "content-type": "text/html" } }) },
};

const sha = (s: string) => `'sha256-${createHash("sha256").update(s).digest("base64")}'`;
const page = (html: string) => ({ name: "ikada/x.html", html });
const call = (path: string) => sprout.fetch(new Request("https://sproutboat.com" + path), env);

test("the /* rule sets the six headers, with the page policy in Report-Only", () => {
  const body = headersRule([page(`<script>a()</script>`)])
    .split("\n")
    .filter((l) => !l.startsWith("#"));
  expect(body[0]).toBe("/*");
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) expect(body).toContain(`  ${k}: ${v}`);
  const ro = body.find((l) => l.startsWith("  Content-Security-Policy-Report-Only: "))!;
  expect(ro).toContain(`script-src 'self' ${sha("a()")} ${STATS_ORIGIN}`);
  expect(ro).toContain(`connect-src 'self' ${STATS_ORIGIN}`);
  expect(ro).not.toContain("unsafe-eval");
  expect(ro).not.toContain("script-src 'self' 'unsafe-inline'");
});

test("the values: HSTS for a year with no includeSubDomains and no preload, nosniff, referrer, SAMEORIGIN, frame-ancestors 'self'", () => {
  expect(SECURITY_HEADERS["Strict-Transport-Security"]).toBe("max-age=31536000");
  expect(SECURITY_HEADERS["X-Content-Type-Options"]).toBe("nosniff");
  expect(SECURITY_HEADERS["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
  expect(SECURITY_HEADERS["X-Frame-Options"]).toBe("SAMEORIGIN");
  expect(SECURITY_HEADERS["Content-Security-Policy"]).toContain("frame-ancestors 'self'");
  const pp = SECURITY_HEADERS["Permissions-Policy"]!;
  for (const f of ["camera", "microphone", "geolocation", "payment", "usb"]) expect(pp).toContain(`${f}=()`);
  expect(pp).not.toContain("clipboard-write");
});

test("the redirect answered by the sprout carries the same headers", () => {
  for (const path of ["/", "/ikada"]) {
    const res = call(path);
    expect([path, res.status]).toEqual([path, 308]);
    expect(res.headers.get("location")).toBe("/ikada/");
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) expect([path, k, res.headers.get(k)]).toEqual([path, k, v]);
  }
});

test("inline scripts are hashed (data blocks are not) and a page that loads from another origin fails the build", () => {
  expect(
    inlineScriptHashes(
      `<script>a()</script><script type="module">b()</script><script type="application/json">{}</script><script src="/x.js"></script>`,
    ),
  ).toEqual([sha("a()"), sha("b()")]);
  expect(loadedOrigins(`<a href="https://github.com/x">x</a><script src="${STATS_ORIGIN}/a.js"></script>`)).toEqual([
    STATS_ORIGIN,
  ]);
  expect(() => headersRule([page(`<link rel="stylesheet" href="https://cdn.example.com/a.css">`)])).toThrow(
    "cdn.example.com",
  );
});

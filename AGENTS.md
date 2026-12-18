# AGENTS.md

`@sproutboat/ikada` (raft): the Sproutboat design system. TypeScript source only, no build step. Consumed by the Community dashboard (sproutboat/sproutboat, `apps/web`) and the Cloud dashboard.

## Commands

Bun is the package manager (`bun.lock` is committed; CI uses `--frozen-lockfile`).

- `bun run check`: `tokens:check`, `typecheck`, `lint` and `test`. Run it before every commit.
- `bun run fmt` / `fmt:check`: `bun fmt`, 120 columns. CI gates on `fmt:check`.
- `bun run playground`: gallery and dashboard sandbox at :5180.
- `bun run e2e`: Playwright against the playground at 390px and 1440px, light and dark.
- `bun run site` / `site:build`: the docs site and shadcn registry in `site/` (see site/README.md). The registry is generated from `src/` by `scripts/build-registry.ts`; never edit registry JSON by hand.
- `bun run tokens`: regenerate `src/theme.css`, `src/tokens.generated.ts` and the DESIGN.md token tables from `tokens/tokens.ts`.

## Tooling

Pinned once here, so a bump is one decision (sproutboat/cloud#327). CI pins Bun 1.5.0; cli, cloud, packages and ikada
share `@oxlint/plugins` for the custom JS plugin rules loaded by `bun lint`. Exact versions live in `package.json`, and
CI installs from the lockfile.

| Tool              | Pin                                                                 |
| ----------------- | ------------------------------------------------------------------- |
| Bun               | 1.5.0                                                               |
| `@oxlint/plugins` | 1.97.0                                                              |
| outtrue           | 1.1.0 (MIT)                                                         |
| TypeScript        | 7.0.2 (kept for `scripts/build-dist.ts` declarations)               |
| lefthook          | 2.1.14 (pre-commit: `bun fmt --staged`, then whole-tree `bun lint`) |

`bun check` replaces `tsc --noEmit` for the typecheck script; TypeScript stays for the dist build. `bun lint` reads
`.oxlintrc.json`, runs the correctness rules as errors with unused disable directives reported, plus the Outtrue
`recommended` preset. `settings.outtrue.primitives` is `src/components` (the shadcn component folder relative to the
nearest package.json: `src/components` at the root and `site/src/components` for the docs site package). The Outtrue
baseline is empty: all 119 adoption findings in 38 files across 13 rules were fixed, and `.oxlintrc.json` has no
`baseline` entries, so new findings fail. A genuine false positive gets an inline
`oxlint-disable-next-line <rule> -- <reason>`. All 15 anti-slop rules (`tools/oxlint/anti-slop`, see its
`PROVENANCE.md`) are on; add a rule to the config when its findings are at zero.
`fixtures/` (consumer apps) is not linted. `bun lint` checks Astro frontmatter/scripts but not `.astro` template
markup, so Outtrue's ESLint Astro parser path is not wired. Type-aware rules come later, one rule at a time.

## Modern Web Guidance

The `modern-web-guidance` skill is installed at user level for OpenCode and Claude Code. Before changing HTML, CSS or client-side JS, search its guides (`npx -y modern-web-guidance@latest search "<query>"`, then `retrieve <id>`) and prefer platform APIs over legacy patterns. `legacy-scan` is for broad audits, not focused fixes.

## Rules

- Never hand-edit generated files (`src/theme.css`, `src/tokens.generated.ts`, the marked regions in DESIGN.md). Change `tokens/tokens.ts` (and `tokens/pairs.ts` for text/UI colours), then run `bun run tokens`. Contrast and drift tests must pass.
- DESIGN.md is the contract (principles, tokens, usage rules); INVENTORY.md lists every component and its status. Update both when a component or token changes.
- Every component gets a playground entry and a test in `test/` (the a11y suite runs axe on them).
- The package is open source: keep Cloud-only or product-specific UI out of it.
- Light is the default theme, dark is a `dark` class on `<html>` (`data-theme` is a deprecated alias); the `dark:` variant follows the class. Components use `text-sb-*` sizes, not `text-sm`.
- Check UI changes at 390px and 1440px in both themes, including open states, focus and hover. `bun run e2e` covers overflow; look at the result anyway.

## Releases

Tag `v<version>` on `main` after bumping `package.json`. `.github/workflows/publish.yml` publishes to npm over Trusted Publishing (OIDC, provenance). No tokens, no local `npm publish`. The trusted-publisher config is the `fledgling` block in `package.json`; apply it with `npx fledgling sync`.

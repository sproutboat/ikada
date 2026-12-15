# AGENTS.md

`@sproutboat/ikada` (raft): the Sproutboat design system. TypeScript source only, no build step. Consumed by the Community dashboard (sproutboat/sproutboat, `apps/web`) and the Cloud dashboard.

## Commands

Bun is the package manager (`bun.lock` is committed; CI uses `--frozen-lockfile`).

- `bun run check`: `tokens:check`, `typecheck`, `lint` and `test`. Run it before every commit.
- `bun run fmt` / `fmt:check`: oxfmt, 120 columns. CI gates on `fmt:check`.
- `bun run playground`: gallery and dashboard sandbox at :5180.
- `bun run e2e`: Playwright against the playground at 390px and 1440px, light and dark.
- `bun run site` / `site:build`: the docs site and shadcn registry in `site/` (see site/README.md). The registry is generated from `src/` by `scripts/build-registry.ts`; never edit registry JSON by hand.
- `bun run tokens`: regenerate `src/theme.css`, `src/tokens.generated.ts` and the DESIGN.md token tables from `tokens/tokens.ts`.

## Tooling

Pinned once here, so a bump is one decision (sproutboat/cloud#327). cli, cloud, packages and ikada use the same oxlint and
`@oxlint/plugins`. They are exact versions in `package.json`, and CI installs from the lockfile.

| Tool                      | Pin                                                                  |
| ------------------------- | -------------------------------------------------------------------- |
| oxlint, `@oxlint/plugins` | 1.97.0                                                               |
| outtrue                   | 1.1.0 (MIT)                                                          |
| TypeScript                | 7.0.2                                                                |
| lefthook                  | 2.1.14 (pre-commit: oxfmt on staged files, then whole-tree `oxlint`) |
| oxfmt                     | 0.66.0                                                               |

`.oxlintrc.json` runs oxlint's default rules (the correctness category) as errors, with unused disable directives
reported, plus the Outtrue `recommended` preset. `settings.outtrue.primitives` is `src/components` (the shadcn
component folder relative to the nearest package.json: `src/components` at the root and `site/src/components` for the
docs site package). Existing Outtrue findings are recorded as per-rule `baseline` counts in `.oxlintrc.json`
(119 findings in 38 files across 13 rules at adoption: `layout-only-classname` 43, `no-raw-values` 32,
`no-rebuilt-primitives` 16, `no-template-classname` 8, `text-wrap` 6, `smart-punctuation` 4, `index-in-sync` 2,
`prefer-shorthand` 2, `no-boolean-variants` 2, `no-important` 1, `primitive-naming` 1, `closed-variants` 1, and
`text-contrast` 1 warning); new findings fail, and a fixed finding requires lowering its baseline count. To list
all Outtrue findings ignoring the baseline, run `OUTTRUE_BASELINE=off bunx oxlint -f json . | bunx outtrue-baseline`
and update the counts in `.oxlintrc.json`. A genuine false positive gets an inline
`oxlint-disable-next-line <rule> -- <reason>`. All 15 anti-slop rules (`tools/oxlint/anti-slop`, see its
`PROVENANCE.md`) are on; add a rule to the config when its findings are at zero.
`fixtures/` (consumer apps) is not linted. Oxlint checks Astro frontmatter/scripts (one `closed-variants` finding in
`PageHead.astro`) but not `.astro` template markup, so Outtrue's ESLint Astro parser path is not wired. Type-aware
rules (`oxlint-tsgolint`) come later, one rule at a time.

## Rules

- Never hand-edit generated files (`src/theme.css`, `src/tokens.generated.ts`, the marked regions in DESIGN.md). Change `tokens/tokens.ts` (and `tokens/pairs.ts` for text/UI colours), then run `bun run tokens`. Contrast and drift tests must pass.
- DESIGN.md is the contract (principles, tokens, usage rules); INVENTORY.md lists every component and its status. Update both when a component or token changes.
- Every component gets a playground entry and a test in `test/` (the a11y suite runs axe on them).
- The package is open source: keep Cloud-only or product-specific UI out of it.
- Light is the default theme, dark is a `dark` class on `<html>` (`data-theme` is a deprecated alias); the `dark:` variant follows the class. Components use `text-sb-*` sizes, not `text-sm`.
- Check UI changes at 390px and 1440px in both themes, including open states, focus and hover. `bun run e2e` covers overflow; look at the result anyway.

## Releases

Tag `v<version>` on `main` after bumping `package.json`. `.github/workflows/publish.yml` publishes to npm over Trusted Publishing (OIDC, provenance). No tokens, no local `npm publish`. The trusted-publisher config is the `fledgling` block in `package.json`; apply it with `npx fledgling sync`.

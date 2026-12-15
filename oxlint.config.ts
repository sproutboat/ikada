import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig } from "oxlint";

// Shared baseline: @cloudflare/oxlint-config (pins in AGENTS.md, "Tooling"), which brings the React and jsx-a11y
// plugins, plus oxlint's default correctness rules. Type-aware rules run on tsrs. Rules the tree does not pass yet are
// listed below with their finding counts. Turn one on by deleting its line and fixing what it reports; the list only shrinks.
const baselineOff = {
  // baseline:begin
  curly: "off", // 722
  "typescript/array-type": "off", // 348
  "typescript/no-non-null-assertion": "off", // 248
  "typescript/no-unnecessary-type-assertion": "off", // 155
  "typescript/no-unsafe-type-assertion": "off", // 148
  "typescript/no-unsafe-member-access": "off", // 147
  "typescript/no-unsafe-call": "off", // 54
  "typescript/no-unsafe-assignment": "off", // 46
  "no-console": "off", // 40
  "unicorn/prefer-string-replace-all": "off", // 39
  "unicorn/numeric-separators-style": "off", // 38
  "unicorn/consistent-function-scoping": "off", // 37
  "import/consistent-type-specifier-style": "off", // 35
  "typescript/no-unsafe-return": "off", // 35
  "typescript/no-explicit-any": "off", // 32
  "jsx-a11y/prefer-tag-over-role": "off", // 21
  "unicorn/prefer-at": "off", // 18
  "typescript/no-meaningless-void-operator": "off", // 15
  "no-undef": "off", // 14
  "no-unused-vars": "off", // 9
  "@nkzw/no-instanceof": "off", // 9
  "quality/no-unsafe-dictionary-type": "off", // 9
  "typescript/no-unsafe-argument": "off", // 9
  "no-promise-executor-return": "off", // 8
  "react/set-state-in-effect": "off", // 7
  "unicorn/prefer-dom-node-append": "off", // 7
  "unicorn/no-array-fill-with-reference-type": "off", // 7
  "typescript/no-misused-promises": "off", // 7
  "typescript/unbound-method": "off", // 6
  "unicorn/prefer-number-properties": "off", // 5
  "quality/no-chained-type-assertions": "off", // 5
  "unicorn/catch-error-name": "off", // 4
  "quality/no-array-filter-map": "off", // 4
  "typescript/no-floating-promises": "off", // 4
  "react/refs": "off", // 3
  eqeqeq: "off", // 3
  "react/purity": "off", // 3
  "jsx-a11y/no-autofocus": "off", // 2
  "react-hooks/exhaustive-deps": "off", // 2
  "jsx-a11y/no-noninteractive-tabindex": "off", // 2
  "react/static-components": "off", // 2
  "unicorn/prefer-string-raw": "off", // 2
  "quality/no-conditional-empty-object-spread": "off", // 2
  "no-empty": "off", // 2
  "unicorn/prefer-string-starts-ends-with": "off", // 2
  "typescript/no-base-to-string": "off", // 2
  "jsx-a11y/label-has-associated-control": "off", // 1
  "unicorn/prefer-native-coercion-functions": "off", // 1
  "jsx-a11y/interactive-supports-focus": "off", // 1
  "no-unused-expressions": "off", // 1
  "@nkzw/require-use-effect-arguments": "off", // 1
  "typescript/consistent-type-imports": "off", // 1
  "unicorn/no-useless-spread": "off", // 1
  "no-useless-assignment": "off", // 1
  "prefer-const": "off", // 1
  "no-self-compare": "off", // 1
  "jsx-a11y/anchor-has-content": "off", // 1
  "import/no-namespace": "off", // 1
  "react/button-has-type": "off", // 1
  // baseline:end
} satisfies Record<string, "off">;

export default defineConfig({
  extends: [cloudflare],
  categories: { correctness: "error" },
  env: cloudflare.env,
  // Unused-directive reporting is off while rules are baselined off: their disable comments look unused until the rule returns.
  options: { typeCheck: false, reportUnusedDisableDirectives: "off" },
  // fixtures/ are consumer apps (Next, Vite) the tarball and registry tests install into; their tsconfigs are theirs.
  ignorePatterns: [
    ...cloudflare.ignorePatterns,
    "dist/**",
    ".e2e-output/**",
    "site/.astro/**",
    "site/dist/**",
    "fixtures/**",
  ],
  overrides: [
    // Last, so the preset's own overrides (some use the @typescript-eslint/ alias) can't re-enable a baselined rule.
    { files: ["**/*"], rules: baselineOff },
  ],
});

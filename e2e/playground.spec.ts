import { expect, test, type Page } from "@playwright/test";

/**
 * Pixels the page is wider than the window. A Linux runner with a classic scrollbar reports a
 * scrollWidth narrower than innerWidth (-15 on ubuntu runners), so a negative difference is not
 * overflow. Exact on macOS, where scrollbars overlay; it can hide up to a scrollbar of overflow on Linux.
 */
async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - innerWidth));
}

const widths = [390, 1440];
const themes = ["light", "dark"];
const opens = ["menu", "select", "dialog", "tooltip", "popover", "toast"];

// Screenshots are written to test-results for review rather than compared with
// stored baselines: font rasterisation differs between macOS and the CI image,
// so pixel baselines would fail on one of them. The hard assertions are layout
// ones (no horizontal overflow) and that every open state actually opens.
for (const width of widths) {
  for (const theme of themes) {
    test(`playground ${theme} ${width}px has no overflow`, async ({ page }, info) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?view=${theme}`);
      await expect(page.getByRole("heading", { name: "Button", exact: true })).toBeVisible();
      const overflow = await horizontalOverflow(page);
      expect(overflow).toBe(0);
      await page.screenshot({ path: info.outputPath(`page-${theme}-${width}.png`), fullPage: true });
    });

    test(`open states ${theme} ${width}px`, async ({ page }, info) => {
      await page.setViewportSize({ width, height: 900 });
      const roles = new Map<string, "menu" | "listbox" | "dialog">([
        ["menu", "menu"],
        ["select", "listbox"],
        ["dialog", "dialog"],
        ["popover", "dialog"],
      ]);
      for (const open of opens) {
        await page.goto(`/?view=${theme}&open=${open}`);
        const role = roles.get(open);
        if (role) await expect(page.getByRole(role).first()).toBeVisible();
        else
          await expect(
            page.getByText(open === "tooltip" ? "Copies the deployment ID" : "Deployment ready").first(),
          ).toBeVisible();
        await page.screenshot({ path: info.outputPath(`open-${open}-${theme}-${width}.png`) });
      }
    });
  }
}

test("keyboard focus shows a visible ring", async ({ page }) => {
  await page.goto("/?view=light");
  // Styles arrive with the dev server bundle; do not press Tab before they are applied.
  await page.waitForLoadState("networkidle");
  await page.keyboard.press("Tab");
  const outline = await page.evaluate(() => {
    const el = document.activeElement;
    return el ? getComputedStyle(el).outlineStyle + " " + getComputedStyle(el).outlineWidth : "";
  });
  expect(outline).toBe("solid 2px");
});

// The app batch: Avatar, SegmentedControl, RadioGroup, SensitiveInput, DescriptionList, Pagination, CodeBlock
// and the router link adapter. Captured on its own so a layout change there is easy to review.
for (const width of widths) {
  for (const theme of themes) {
    test(`app pieces ${theme} ${width}px: no overflow, reveal works`, async ({ page }, info) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?view=${theme}`);
      const section = page
        .locator("section")
        .filter({ has: page.locator('[data-section="Account and app pieces"]') })
        .last();
      await section.scrollIntoViewIfNeeded();
      await expect(section.getByRole("heading", { name: "Account and app pieces" })).toBeVisible();
      const password = section.getByLabel("Password", { exact: true });
      await expect(password).toHaveAttribute("type", "password");
      await section.getByRole("button", { name: "Show value" }).first().click();
      await expect(password).toHaveAttribute("type", "text");
      await section.getByRole("button", { name: "Next page" }).first().click();
      await expect(section.getByRole("button", { name: "Page 7" }).first()).toHaveAttribute("aria-current", "page");
      const overflow = await horizontalOverflow(page);
      expect(overflow).toBe(0);
      await section.screenshot({ path: info.outputPath(`app-pieces-${theme}-${width}.png`) });
    });
  }
}

test("SwitchPanel keeps its height through interrupted switches and respects both motion settings", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?view=light");
  await page.waitForLoadState("networkidle");
  const section = page
    .locator("section")
    .filter({ has: page.locator('[data-section="Account and app pieces"]') })
    .last();
  const panel = section.locator('[data-slot="switch-panel"]');
  const current = panel.locator('[data-slot="switch-panel-item"]:not([inert])');
  const height = await panel.evaluate((el) => el.getBoundingClientRect().height);
  const light = section.getByRole("button", { name: "Light", exact: true }).first();
  const dark = section.getByRole("button", { name: "Dark", exact: true }).first();
  await light.hover();
  await light.click();
  const transitions = () => panel.evaluate((el) => el.getAnimations({ subtree: true }).length);
  expect(await transitions()).toBeGreaterThan(0);
  await dark.click();
  await expect(current).toHaveCount(1);
  await expect(current).toHaveText(/Use the dark theme/);
  await expect.poll(transitions).toBe(0);
  expect(await panel.evaluate((el) => el.getBoundingClientRect().height)).toBe(height);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await light.click();
  await expect(current).toHaveText(/Use the light theme/);
  expect(await transitions()).toBe(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => {
    document.documentElement.dataset.motion = "reduce";
  });
  await dark.click();
  await expect(current).toHaveText(/Use the dark theme/);
  expect(await transitions()).toBe(0);
});

for (const preset of ["Fade", "Subtle"]) {
  test(`SwitchPanel ${preset} moves the view as one piece`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/?view=light");
    const panel = page.locator('[data-slot="switch-panel"]');
    await page.getByRole("button", { name: preset, exact: true }).click();
    await expect(panel).toHaveAttribute("data-preset", preset.toLowerCase());
    const inactive = panel.locator('[data-slot="switch-panel-item"][inert]').first();
    await expect(inactive).toHaveCSS("opacity", "0");
    await expect(inactive).toHaveCSS("translate", preset === "Fade" ? "none" : "0px 4px");
    await expect(inactive).toHaveCSS("filter", "none");
    await expect(inactive.locator("strong")).toHaveCSS("transition-duration", "0s");
    await page.getByRole("group", { name: "Theme", exact: true }).getByRole("button", { name: "Dark" }).click();
    const current = panel.locator('[data-slot="switch-panel-item"]:not([inert])');
    await expect(current).toHaveText(/Use the dark theme/);
    await expect(current).toHaveCSS("opacity", "1");
    await expect(current).toHaveCSS("translate", "none");
  });
}

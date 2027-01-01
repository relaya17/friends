import { test, expect } from "@playwright/test";

const categoryRoutes = ["music", "videos", "stories", "games", "sleep", "play"] as const;
const pageRoutes = ["/", ...categoryRoutes.map((category) => `/#${category}`)];

async function expectNoHorizontalOverflow(page: import("@playwright/test").Page) {
  const dimensions = await page.evaluate(() => {
    const site = document.querySelector("header")?.parentElement;
    const bounds = site?.getBoundingClientRect();

    return {
      viewport: document.documentElement.clientWidth,
      page: document.documentElement.scrollWidth,
      siteCenter: bounds ? (bounds.left + bounds.right) / 2 : null,
      viewportCenter: document.documentElement.clientWidth / 2
    };
  });

  expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport);
  expect(dimensions.siteCenter).not.toBeNull();
  expect(Math.abs((dimensions.siteCenter ?? 0) - dimensions.viewportCenter)).toBeLessThanOrEqual(1);
}

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`all pages are centered with no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });

    for (const route of pageRoutes) {
      await page.goto(route);
      await expect(page.locator("main h1")).toHaveCount(1);
      await expectNoHorizontalOverflow(page);
    }
  });
}

test("English, Hebrew, and Arabic routes preserve direction and responsive layout", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });

  for (const route of pageRoutes) {
    await page.goto(route);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");

    for (const language of [
      { button: "Change language", lang: "he", dir: "rtl" },
      { button: "שינוי שפה", lang: "ar", dir: "rtl" },
      { button: "تغيير اللغة", lang: "en", dir: "ltr" }
    ]) {
      await page.getByRole("button", { name: language.button }).click();
      await expect(page.locator("html")).toHaveAttribute("lang", language.lang);
      await expect(page.locator("html")).toHaveAttribute("dir", language.dir);
      await expectNoHorizontalOverflow(page);
    }
  }
});

test("keyboard users can skip to content and see focus", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");

  const skipLink = page.getByRole("link", { name: "Skip to main content" });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeVisible();
  const focusOutline = await page.evaluate(() => {
    const activeElement = document.activeElement;
    if (!(activeElement instanceof HTMLElement)) {
      return null;
    }

    const style = window.getComputedStyle(activeElement);
    return { style: style.outlineStyle, width: style.outlineWidth };
  });
  expect(focusOutline).toEqual({ style: "solid", width: "3px" });

  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});

test("mobile navigation works with keyboard and touch-sized controls", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");

  const menuButton = page.locator('button[aria-label="Open navigation menu"]');
  await menuButton.focus();
  await page.keyboard.press("Enter");
  await expect(menuButton).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();

  const undersizedTargets = await page.locator("a:visible, button:visible").evaluateAll((elements) =>
    elements
      .map((element) => {
        const bounds = element.getBoundingClientRect();
        return { width: bounds.width, height: bounds.height };
      })
      .filter(({ width, height }) => width < 44 || height < 44)
  );
  expect(undersizedTargets).toEqual([]);

  await page.getByRole("button", { name: "Close navigation menu" }).click();
  await expect(menuButton).toHaveAttribute("aria-expanded", "false");
});

test("reduced-motion preference limits transitions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const transitionDuration = await page.locator("article").first().evaluate((element) =>
    window.getComputedStyle(element).transitionDuration
  );
  const durations = transitionDuration.split(",").map((duration) => Number.parseFloat(duration));
  expect(durations.every((duration) => duration <= 0.001)).toBe(true);
});

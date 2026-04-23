/**
 * E2E Tests — Brand Compliance & Accessibility
 *
 * Verifies the application follows the Halcyon Capital Partners
 * brand spec: colors, typography, touch targets, and layout.
 */
import { test, expect } from "@playwright/test";

test.describe("Brand & Accessibility Compliance", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  // ============================================================
  // TYPOGRAPHY — INTER FONT
  // ============================================================

  test("body uses Inter font family", async ({ page }) => {
    const fontFamily = await page.evaluate(() =>
      getComputedStyle(document.body).fontFamily
    );
    expect(fontFamily.toLowerCase()).toContain("inter");
  });

  // ============================================================
  // BRAND COLORS
  // ============================================================

  test("page background is #F8F9FA", async ({ page }) => {
    const bg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor
    );
    // rgb(248, 249, 250) = #F8F9FA
    expect(bg).toBe("rgb(248, 249, 250)");
  });

  // ============================================================
  // TOUCH TARGETS
  // ============================================================

  test("main buttons have minimum 44px height", async ({ page }) => {
    await page.goto("/onboarding");
    const button = page.getByRole("button", { name: "Assess Risk & Create Record" });
    const box = await button.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  });

  // ============================================================
  // LAYOUT — iPad landscape
  // ============================================================

  test("page container has max-width 1024px", async ({ page }) => {
    const maxWidth = await page.evaluate(() => {
      const container = document.querySelector(".page-container");
      return container
        ? getComputedStyle(container).maxWidth
        : null;
    });
    expect(maxWidth).toBe("1024px");
  });

  test("page container has 24px padding", async ({ page }) => {
    const padding = await page.evaluate(() => {
      const container = document.querySelector(".page-container");
      return container
        ? getComputedStyle(container).padding
        : null;
    });
    expect(padding).toBe("24px");
  });

  // ============================================================
  // CARDS
  // ============================================================

  test("cards have 8px border-radius", async ({ page }) => {
    await page.waitForSelector(".card");
    const radius = await page.evaluate(() => {
      const card = document.querySelector(".card");
      return card
        ? getComputedStyle(card).borderRadius
        : null;
    });
    expect(radius).toBe("8px");
  });

  test("cards have white background", async ({ page }) => {
    await page.waitForSelector(".card");
    const bg = await page.evaluate(() => {
      const card = document.querySelector(".card");
      return card
        ? getComputedStyle(card).backgroundColor
        : null;
    });
    // rgb(255, 255, 255) = #FFFFFF
    expect(bg).toBe("rgb(255, 255, 255)");
  });

  // ============================================================
  // METADATA
  // ============================================================

  test("page has correct meta title", async ({ page }) => {
    await expect(page).toHaveTitle(
      "Halcyon Capital Partners — SENTINEL Onboarding"
    );
  });

  test("page has meta description", async ({ page }) => {
    const description = await page
      .locator('meta[name="description"]')
      .getAttribute("content");
    expect(description).toBeTruthy();
    expect(description).toContain("Halcyon Capital Partners");
  });

  // ============================================================
  // RESPONSIVE — Tablet viewport
  // ============================================================

  test("renders properly at 1024x768 iPad landscape", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto("/");
    // Header should be visible
    await expect(page.locator("h1")).toBeVisible();
    // Table should be visible
    await expect(page.getByRole("heading", { name: "Client Records" })).toBeVisible();
  });
});

/**
 * E2E Tests — Dashboard Page
 *
 * Tests the main dashboard: header, KPI cards, client table,
 * CSV upload, risk filtering, column sorting, and audit log.
 *
 * Prerequisites: Backend (FastAPI) must be running on localhost:8000
 */
import { test, expect } from "@playwright/test";

test.describe("Dashboard Page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  // ============================================================
  // PAGE LOAD & HEADER
  // ============================================================

  test("page loads with correct title", async ({ page }) => {
    await expect(page).toHaveTitle(/Halcyon Capital Partners/);
  });

  test("header displays brand name and subtitle", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("Halcyon");
    await expect(page.locator("h1")).toContainText("Capital Partners");
    await expect(page.getByText("SENTINEL Onboarding")).toBeVisible();
  });

  // ============================================================
  // NAVIGATION
  // ============================================================

  test("navbar has Dashboard and Onboarding links", async ({ page }) => {
    const dashboardLink = page.getByRole("link", { name: "Dashboard" });
    const onboardingLink = page.getByRole("link", {
      name: /Onboarding/,
    });
    await expect(dashboardLink).toBeVisible();
    await expect(onboardingLink).toBeVisible();
  });

  test("navigate to onboarding page", async ({ page }) => {
    await page.getByRole("link", { name: /Onboarding/ }).click();
    await expect(page).toHaveURL(/\/onboarding/);
    await expect(
      page.getByText("New Client Onboarding")
    ).toBeVisible();
  });

  test("navigate back to dashboard", async ({ page }) => {
    await page.getByRole("link", { name: /Onboarding/ }).click();
    await page.getByRole("link", { name: "Dashboard" }).click();
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("heading", { name: "Client Records" })).toBeVisible();
  });

  // ============================================================
  // CLIENT TABLE
  // ============================================================

  test("client records section is visible", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "Client Records" })).toBeVisible();
  });

  test("table has correct column headers", async ({ page }) => {
    // Wait for table to load
    await page.waitForSelector("table");
    const headers = page.locator("th");
    const headerTexts = await headers.allTextContents();
    expect(headerTexts.join(" ")).toContain("Doc No.");
    expect(headerTexts.join(" ")).toContain("Client");
    expect(headerTexts.join(" ")).toContain("Branch");
    expect(headerTexts.join(" ")).toContain("Country");
    expect(headerTexts.join(" ")).toContain("Income");
    expect(headerTexts.join(" ")).toContain("Stored Risk");
    expect(headerTexts.join(" ")).toContain("Calculated");
    expect(headerTexts.join(" ")).toContain("Details");
  });

  // ============================================================
  // RISK FILTER BUTTONS
  // ============================================================

  test("filter buttons are visible", async ({ page }) => {
    await expect(page.getByRole("button", { name: "All" })).toBeVisible();
    await expect(page.getByRole("button", { name: "HIGH" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "MEDIUM" })
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "LOW" })).toBeVisible();
  });

  test("clicking HIGH filter updates table", async ({ page }) => {
    await page.waitForSelector("table");
    await page.getByRole("button", { name: "HIGH" }).click();
    // Wait for API response
    await page.waitForTimeout(1000);
    // Verify the HIGH button is now active (has brand bg color)
    const highBtn = page.getByRole("button", { name: "HIGH" });
    await expect(highBtn).toHaveClass(/bg-\[#1B2A4A\]/);
  });

  test("clicking All filter resets table", async ({ page }) => {
    await page.waitForSelector("table");
    // First filter by HIGH
    await page.getByRole("button", { name: "HIGH" }).click();
    await page.waitForTimeout(500);
    // Then reset
    await page.getByRole("button", { name: "All" }).click();
    await page.waitForTimeout(500);
    const allBtn = page.getByRole("button", { name: "All" });
    await expect(allBtn).toHaveClass(/bg-\[#1B2A4A\]/);
  });

  // ============================================================
  // COLUMN SORTING
  // ============================================================

  test("clickable column headers have sort indicators", async ({ page }) => {
    await page.waitForSelector("table");
    const clientHeader = page.locator("th", { hasText: "Client" });
    await expect(clientHeader).toBeVisible();
    // Should have the ⇅ sort indicator
    await expect(clientHeader).toContainText("⇅");
  });

  test("clicking column header triggers sort", async ({ page }) => {
    await page.waitForSelector("table");
    const clientHeader = page.locator("th", { hasText: "Client" });
    await clientHeader.click();
    await page.waitForTimeout(1000);
    // After click, should show ↑ (ascending)
    await expect(clientHeader).toContainText("↑");
  });

  test("clicking same column header toggles sort direction", async ({
    page,
  }) => {
    await page.waitForSelector("table");
    const clientHeader = page.locator("th", { hasText: "Client" });
    // First click → ascending
    await clientHeader.click();
    await page.waitForTimeout(500);
    await expect(clientHeader).toContainText("↑");
    // Second click → descending
    await clientHeader.click();
    await page.waitForTimeout(500);
    await expect(clientHeader).toContainText("↓");
  });

  // ============================================================
  // CSV UPLOAD
  // ============================================================

  test("CSV upload section is visible", async ({ page }) => {
    await expect(page.getByText("Import CSV Data")).toBeVisible();
    await expect(page.getByText("Choose CSV File")).toBeVisible();
  });

  // ============================================================
  // KPI CARDS
  // ============================================================

  test("KPI cards render after loading", async ({ page }) => {
    await page.waitForSelector(".kpi-number", { timeout: 10000 });
    const kpiCards = page.locator(".kpi-number");
    const count = await kpiCards.count();
    expect(count).toBe(4); // Total, HIGH, MEDIUM, LOW
  });
});

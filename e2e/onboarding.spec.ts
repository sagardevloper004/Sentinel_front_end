/**
 * E2E Tests — Onboarding Form
 *
 * Tests the complete onboarding flow: form validation,
 * field interactions, risk assessment submission, and result display.
 *
 * Prerequisites: Backend (FastAPI) must be running on localhost:8000
 */
import { test, expect } from "@playwright/test";

test.describe("Onboarding Form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/onboarding");
  });

  // ============================================================
  // PAGE LOAD
  // ============================================================

  test("onboarding page loads correctly", async ({ page }) => {
    await expect(page.getByText("New Client Onboarding")).toBeVisible();
    await expect(
      page.getByText("Enter client details for KYC screening")
    ).toBeVisible();
  });

  test("online status indicator is shown", async ({ page }) => {
    await expect(page.getByText(/Online/)).toBeVisible();
  });

  // ============================================================
  // FORM SECTIONS
  // ============================================================

  test("Client Information section is visible", async ({ page }) => {
    await expect(page.getByText("Client Information")).toBeVisible();
  });

  test("KYC Details section is visible", async ({ page }) => {
    await expect(page.getByText("KYC Details")).toBeVisible();
  });

  test("Risk Indicators section is visible", async ({ page }) => {
    await expect(page.getByText("Risk Indicators")).toBeVisible();
  });

  // ============================================================
  // FORM FIELDS
  // ============================================================

  test("client name field accepts input", async ({ page }) => {
    const input = page.getByPlaceholder("Full name");
    await input.fill("John Doe");
    await expect(input).toHaveValue("John Doe");
  });

  test("client type dropdown has correct options", async ({ page }) => {
    const select = page.locator('select[name="client_type"]');
    await expect(select).toBeVisible();
    const options = select.locator("option");
    const texts = await options.allTextContents();
    expect(texts).toContain("Individual");
    expect(texts).toContain("Entity");
  });

  test("source of funds dropdown has all 8 options", async ({ page }) => {
    const select = page.locator('select[name="source_of_funds"]');
    const options = select.locator("option");
    const count = await options.count();
    // 8 options + 1 placeholder
    expect(count).toBe(9);
  });

  test("branch dropdown has 4 branches", async ({ page }) => {
    const select = page.locator('select[name="branch"]');
    const options = select.locator("option");
    const texts = await options.allTextContents();
    expect(texts).toContain("Canary Wharf");
    expect(texts).toContain("Mayfair");
    expect(texts).toContain("City of London");
    expect(texts).toContain("Westminster");
  });

  test("KYC status dropdown has correct options", async ({ page }) => {
    const select = page.locator('select[name="kyc_status"]');
    const options = select.locator("option");
    const texts = await options.allTextContents();
    expect(texts).toContain("Approved");
    expect(texts).toContain("Pending");
    expect(texts).toContain("Rejected");
    expect(texts).toContain("Enhanced Due Diligence");
  });

  test("risk indicator checkboxes are present", async ({ page }) => {
    await expect(page.locator("label").filter({ hasText: "PEP" }).first()).toBeVisible();
    await expect(page.locator("label").filter({ hasText: "Sanctions" }).first()).toBeVisible();
    await expect(page.locator("label").filter({ hasText: "Adverse Media" }).first()).toBeVisible();
  });

  test("PEP checkbox toggles visual state", async ({ page }) => {
    const pepLabel = page.locator("label", { hasText: "PEP" }).first();
    const pepCheckbox = pepLabel.locator('input[type="checkbox"]');
    // Initially unchecked
    await expect(pepCheckbox).not.toBeChecked();
    // Click to check
    await pepCheckbox.check();
    await expect(pepCheckbox).toBeChecked();
    // The label should show the red border (visual feedback)
    await expect(pepLabel).toHaveClass(/border-\[#9B2226\]/);
  });

  test("onboarding date defaults to today", async ({ page }) => {
    const dateInput = page.locator('input[name="onboarding_date"]');
    const today = new Date().toISOString().slice(0, 10);
    await expect(dateInput).toHaveValue(today);
  });

  // ============================================================
  // FORM VALIDATION
  // ============================================================

  test("shows validation errors on empty submit", async ({ page }) => {
    const submitBtn = page.getByRole("button", {
      name: "Assess Risk & Create Record",
    });
    await submitBtn.click();

    // Should show validation errors
    await expect(page.getByText("Client name is required")).toBeVisible();
    await expect(page.getByText("Client type is required")).toBeVisible();
    await expect(page.getByText("Country is required")).toBeVisible();
  });

  test("validation errors clear on input", async ({ page }) => {
    // Trigger errors
    await page
      .getByRole("button", { name: "Assess Risk & Create Record" })
      .click();
    await expect(page.getByText("Client name is required")).toBeVisible();

    // Fill the field
    await page.getByPlaceholder("Full name").fill("John Doe");

    // Error should disappear
    await expect(
      page.getByText("Client name is required")
    ).not.toBeVisible();
  });

  // ============================================================
  // FULL FORM SUBMISSION — LOW RISK
  // ============================================================

  test("submit LOW risk client and see result", async ({ page }) => {
    // Fill all required fields
    await page.getByPlaceholder("Full name").fill("E2E Test Client");
    await page
      .locator('select[name="client_type"]')
      .selectOption("INDIVIDUAL");
    await page
      .getByPlaceholder("e.g. United Kingdom")
      .fill("United Kingdom");
    await page.getByPlaceholder("e.g. 150000").fill("80000");
    await page
      .locator('select[name="source_of_funds"]')
      .selectOption("Employment");
    await page.locator('select[name="branch"]').selectOption("Canary Wharf");
    await page
      .getByPlaceholder("Enter RM name")
      .fill("E2E Test RM");
    await page.locator('select[name="kyc_status"]').selectOption("PENDING");

    // Submit
    await page
      .getByRole("button", { name: "Assess Risk & Create Record" })
      .click();

    // Wait for result
    const successCard = page.locator(".card", { hasText: "Assessment Complete" });
    await expect(successCard).toBeVisible({ timeout: 10000 });
    await expect(successCard.getByText("LOW", { exact: true })).toBeVisible();
    await expect(successCard.getByText("Triggered Rules")).toBeVisible();
  });

  // ============================================================
  // FULL FORM SUBMISSION — HIGH RISK (PEP)
  // ============================================================

  test("submit HIGH risk PEP client and see result", async ({ page }) => {
    await page.getByPlaceholder("Full name").fill("PEP E2E Client");
    await page
      .locator('select[name="client_type"]')
      .selectOption("INDIVIDUAL");
    await page
      .getByPlaceholder("e.g. United Kingdom")
      .fill("United Kingdom");
    await page.getByPlaceholder("e.g. 150000").fill("200000");
    await page
      .locator('select[name="source_of_funds"]')
      .selectOption("Employment");
    await page.locator('select[name="branch"]').selectOption("Mayfair");
    await page.getByPlaceholder("Enter RM name").fill("RM PEP Test");
    await page.locator('select[name="kyc_status"]').selectOption("PENDING");

    // Check PEP
    const pepCheckbox = page
      .locator("label", { hasText: "PEP" })
      .first()
      .locator('input[type="checkbox"]');
    await pepCheckbox.check();

    // Submit
    await page
      .getByRole("button", { name: "Assess Risk & Create Record" })
      .click();

    // Should show HIGH risk
    const successCard = page.locator(".card", { hasText: "Assessment Complete" });
    await expect(successCard).toBeVisible({ timeout: 10000 });
    await expect(successCard.getByText("HIGH", { exact: true })).toBeVisible();
  });

  // ============================================================
  // NEW ASSESSMENT RESET
  // ============================================================

  test("'New Assessment' button resets form", async ({ page }) => {
    // Submit a form first
    await page.getByPlaceholder("Full name").fill("Reset Test Client");
    await page
      .locator('select[name="client_type"]')
      .selectOption("INDIVIDUAL");
    await page
      .getByPlaceholder("e.g. United Kingdom")
      .fill("United Kingdom");
    await page.getByPlaceholder("e.g. 150000").fill("50000");
    await page
      .locator('select[name="source_of_funds"]')
      .selectOption("Employment");
    await page.locator('select[name="branch"]').selectOption("Westminster");
    await page.getByPlaceholder("Enter RM name").fill("RM Reset");
    await page.locator('select[name="kyc_status"]').selectOption("APPROVED");

    await page
      .getByRole("button", { name: "Assess Risk & Create Record" })
      .click();
    
    const successCard = page.locator(".card", { hasText: "Assessment Complete" });
    await expect(successCard).toBeVisible({ timeout: 10000 });

    // Click New Assessment
    await page.getByRole("button", { name: "+ New Assessment" }).click();

    // Form should be visible again
    await expect(page.getByText("Client Information")).toBeVisible();
    await expect(page.getByPlaceholder("Full name")).toHaveValue("");
  });
});

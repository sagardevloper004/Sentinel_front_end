/**
 * Unit tests for the SENTINEL risk classification engine (frontend).
 * Mirrors the backend rule_engine.py tests to ensure parity.
 */
import { evaluateRisk } from "../../app/lib/riskEngine";

// ============================================================
// HIGH RISK TESTS
// ============================================================

describe("Risk Engine — HIGH Risk", () => {
  test("PEP status TRUE → HIGH", () => {
    const result = evaluateRisk({ pep_status: true });
    expect(result.risk).toBe("HIGH");
    expect(result.reasons.some((r: string) => r.includes("PEP"))).toBe(true);
  });

  test("Sanctions match TRUE → HIGH", () => {
    const result = evaluateRisk({ sanctions_screening_match: true });
    expect(result.risk).toBe("HIGH");
    expect(result.reasons.some((r: string) => r.includes("Sanctions"))).toBe(true);
  });

  test("Adverse media TRUE → HIGH", () => {
    const result = evaluateRisk({ adverse_media_flag: true });
    expect(result.risk).toBe("HIGH");
    expect(result.reasons.some((r: string) => r.toLowerCase().includes("adverse") || r.toLowerCase().includes("media"))).toBe(true);
  });

  test("Country Russia → HIGH", () => {
    const result = evaluateRisk({ country_of_tax_residence: "Russia" });
    expect(result.risk).toBe("HIGH");
  });

  test("Country Belarus → HIGH", () => {
    const result = evaluateRisk({ country_of_tax_residence: "Belarus" });
    expect(result.risk).toBe("HIGH");
  });

  test("Country Venezuela → HIGH", () => {
    const result = evaluateRisk({ country_of_tax_residence: "Venezuela" });
    expect(result.risk).toBe("HIGH");
  });

  test("Multiple HIGH triggers → HIGH with all reasons", () => {
    const result = evaluateRisk({
      pep_status: true,
      sanctions_screening_match: true,
      adverse_media_flag: true,
      country_of_tax_residence: "Russia",
    });
    expect(result.risk).toBe("HIGH");
    expect(result.reasons.length).toBe(4);
  });

  test("HIGH overrides MEDIUM triggers", () => {
    const result = evaluateRisk({
      pep_status: true,          // HIGH
      client_type: "ENTITY",     // MEDIUM
      country_of_tax_residence: "Brazil", // MEDIUM
    });
    expect(result.risk).toBe("HIGH");
  });
});


// ============================================================
// MEDIUM RISK TESTS
// ============================================================

describe("Risk Engine — MEDIUM Risk", () => {
  test("ENTITY client → MEDIUM", () => {
    const result = evaluateRisk({
      client_type: "ENTITY",
      country_of_tax_residence: "United Kingdom",
    });
    expect(result.risk).toBe("MEDIUM");
  });

  test("Country Brazil → MEDIUM", () => {
    const result = evaluateRisk({ country_of_tax_residence: "Brazil" });
    expect(result.risk).toBe("MEDIUM");
  });

  test("Country Turkey → MEDIUM", () => {
    const result = evaluateRisk({ country_of_tax_residence: "Turkey" });
    expect(result.risk).toBe("MEDIUM");
  });

  test("Country South Africa → MEDIUM", () => {
    const result = evaluateRisk({ country_of_tax_residence: "South Africa" });
    expect(result.risk).toBe("MEDIUM");
  });

  test("Country Mexico → MEDIUM", () => {
    const result = evaluateRisk({ country_of_tax_residence: "Mexico" });
    expect(result.risk).toBe("MEDIUM");
  });

  test("Country UAE → MEDIUM", () => {
    const result = evaluateRisk({ country_of_tax_residence: "UAE" });
    expect(result.risk).toBe("MEDIUM");
  });

  test("Country China → MEDIUM", () => {
    const result = evaluateRisk({ country_of_tax_residence: "China" });
    expect(result.risk).toBe("MEDIUM");
  });

  test("Income > 500k + Inheritance → MEDIUM", () => {
    const result = evaluateRisk({
      annual_income: 600000,
      source_of_funds: "Inheritance",
      country_of_tax_residence: "United Kingdom",
    });
    expect(result.risk).toBe("MEDIUM");
  });

  test("Income > 500k + Gift → MEDIUM", () => {
    const result = evaluateRisk({
      annual_income: 750000,
      source_of_funds: "Gift",
      country_of_tax_residence: "United Kingdom",
    });
    expect(result.risk).toBe("MEDIUM");
  });

  test("Income > 500k + Other → MEDIUM", () => {
    const result = evaluateRisk({
      annual_income: 1000000,
      source_of_funds: "Other",
      country_of_tax_residence: "United Kingdom",
    });
    expect(result.risk).toBe("MEDIUM");
  });

  test("Income > 500k + Employment → NOT MEDIUM (compound rule)", () => {
    const result = evaluateRisk({
      annual_income: 600000,
      source_of_funds: "Employment",
      country_of_tax_residence: "United Kingdom",
    });
    expect(result.risk).toBe("LOW");
  });

  test("Income <= 500k + Inheritance → NOT MEDIUM", () => {
    const result = evaluateRisk({
      annual_income: 400000,
      source_of_funds: "Inheritance",
      country_of_tax_residence: "United Kingdom",
    });
    expect(result.risk).toBe("LOW");
  });

  test("Income exactly 500k + Inheritance → NOT MEDIUM (> not >=)", () => {
    const result = evaluateRisk({
      annual_income: 500000,
      source_of_funds: "Inheritance",
      country_of_tax_residence: "United Kingdom",
    });
    expect(result.risk).toBe("LOW");
  });

  test("Multiple MEDIUM triggers", () => {
    const result = evaluateRisk({
      client_type: "ENTITY",
      country_of_tax_residence: "Brazil",
      annual_income: 700000,
      source_of_funds: "Gift",
    });
    expect(result.risk).toBe("MEDIUM");
    expect(result.reasons.length).toBeGreaterThanOrEqual(2);
  });
});


// ============================================================
// LOW RISK TESTS
// ============================================================

describe("Risk Engine — LOW Risk", () => {
  test("Clean individual UK client → LOW", () => {
    const result = evaluateRisk({
      client_type: "INDIVIDUAL",
      country_of_tax_residence: "United Kingdom",
      annual_income: 50000,
      source_of_funds: "Employment",
      pep_status: false,
      sanctions_screening_match: false,
      adverse_media_flag: false,
    });
    expect(result.risk).toBe("LOW");
  });

  test("High income with safe source → LOW", () => {
    const result = evaluateRisk({
      annual_income: 900000,
      source_of_funds: "Employment",
      country_of_tax_residence: "United Kingdom",
    });
    expect(result.risk).toBe("LOW");
  });

  test("Empty client → LOW", () => {
    const result = evaluateRisk({});
    expect(result.risk).toBe("LOW");
  });

  test("All flags false → LOW", () => {
    const result = evaluateRisk({
      pep_status: false,
      sanctions_screening_match: false,
      adverse_media_flag: false,
      client_type: "INDIVIDUAL",
      country_of_tax_residence: "Germany",
    });
    expect(result.risk).toBe("LOW");
  });
});


// ============================================================
// EDGE CASES
// ============================================================

describe("Risk Engine — Edge Cases", () => {
  test("Every risk level returns at least one reason", () => {
    const cases = [
      { input: { pep_status: true }, expected: "HIGH" },
      { input: { client_type: "ENTITY" }, expected: "MEDIUM" },
      { input: {}, expected: "LOW" },
    ];

    for (const { input, expected } of cases) {
      const result = evaluateRisk(input);
      expect(result.risk).toBe(expected);
      expect(result.reasons.length).toBeGreaterThanOrEqual(1);
    }
  });

  test("Result always has risk and reasons fields", () => {
    const result = evaluateRisk({});
    expect(result).toHaveProperty("risk");
    expect(result).toHaveProperty("reasons");
    expect(Array.isArray(result.reasons)).toBe(true);
  });
});

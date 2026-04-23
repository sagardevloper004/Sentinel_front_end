/**
 * Unit tests for the row validator.
 * Tests risk mismatch detection and missing field flagging.
 */
import { validateRow } from "../../app/lib/validator";

describe("Validator — Risk Mismatch Detection", () => {
  test("Flags mismatch when PEP=TRUE but stored risk is LOW", () => {
    const row = {
      client_name: "PEP Client",
      pep_status: true,
      sanctions_screening_match: false,
      adverse_media_flag: false,
      client_type: "INDIVIDUAL",
      country_of_tax_residence: "United Kingdom",
      annual_income: 50000,
      source_of_funds: "Employment",
      risk: "LOW",  // Wrong! Should be HIGH
    };
    const result = validateRow(row);
    expect(result.calculatedRisk).toBe("HIGH");
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors.some((e: string) => e.includes("mismatch"))).toBe(true);
  });

  test("No mismatch when stored risk matches calculated", () => {
    const row = {
      pep_status: false,
      sanctions_screening_match: false,
      adverse_media_flag: false,
      client_type: "INDIVIDUAL",
      country_of_tax_residence: "United Kingdom",
      annual_income: 50000,
      source_of_funds: "Employment",
      risk: "LOW",
      id_verification_date: "2024-01-15",
      documentation_complete: true,
    };
    const result = validateRow(row);
    expect(result.calculatedRisk).toBe("LOW");
    // Only check for risk mismatch errors specifically
    const riskErrors = result.errors.filter((e: string) => e.includes("mismatch"));
    expect(riskErrors.length).toBe(0);
  });

  test("Flags when ENTITY stored as LOW risk", () => {
    const row = {
      client_type: "ENTITY",
      country_of_tax_residence: "United Kingdom",
      risk_classification: "LOW",  // Wrong! Should be MEDIUM
      pep_status: false,
      sanctions_screening_match: false,
      adverse_media_flag: false,
    };
    const result = validateRow(row);
    expect(result.calculatedRisk).toBe("MEDIUM");
    expect(result.errors.some((e: string) => e.includes("mismatch"))).toBe(true);
  });
});


describe("Validator — Missing Field Detection", () => {
  test("Flags missing id_verification_date", () => {
    const row = {
      pep_status: false,
      sanctions_screening_match: false,
      adverse_media_flag: false,
      client_type: "INDIVIDUAL",
      country_of_tax_residence: "United Kingdom",
      risk: "LOW",
      id_verification_date: null,
      documentation_complete: true,
    };
    const result = validateRow(row);
    expect(result.errors.some((e: string) => e.includes("verification"))).toBe(true);
  });

  test("Flags incomplete documentation", () => {
    const row = {
      pep_status: false,
      sanctions_screening_match: false,
      adverse_media_flag: false,
      client_type: "INDIVIDUAL",
      country_of_tax_residence: "United Kingdom",
      risk: "LOW",
      id_verification_date: "2024-01-15",
      documentation_complete: false,
    };
    const result = validateRow(row);
    expect(result.errors.some((e: string) => e.toLowerCase().includes("documentation"))).toBe(true);
  });
});


describe("Validator — Boolean Handling", () => {
  test("Handles string 'TRUE' for pep_status (CSV format)", () => {
    const row = {
      pep_status: "TRUE",
      sanctions_screening_match: "FALSE",
      adverse_media_flag: "FALSE",
      country_of_tax_residence: "United Kingdom",
    };
    const result = validateRow(row);
    expect(result.calculatedRisk).toBe("HIGH");
  });

  test("Handles boolean true for pep_status (DB format)", () => {
    const row = {
      pep_status: true,
      sanctions_screening_match: false,
      adverse_media_flag: false,
      country_of_tax_residence: "United Kingdom",
    };
    const result = validateRow(row);
    expect(result.calculatedRisk).toBe("HIGH");
  });
});


describe("Validator — Output Shape", () => {
  test("Always returns calculatedRisk, reasons, errors, audit", () => {
    const row = {
      pep_status: false,
      sanctions_screening_match: false,
      adverse_media_flag: false,
    };
    const result = validateRow(row);
    expect(result).toHaveProperty("calculatedRisk");
    expect(result).toHaveProperty("reasons");
    expect(result).toHaveProperty("errors");
    expect(result).toHaveProperty("audit");
    expect(result.audit).toHaveProperty("validatedAt");
    expect(result.audit).toHaveProperty("validatedBy");
  });

  test("Preserves original row data", () => {
    const row = {
      client_name: "Test Client",
      client_id: "CLT-001",
      pep_status: false,
      sanctions_screening_match: false,
      adverse_media_flag: false,
    };
    const result = validateRow(row);
    expect(result.client_name).toBe("Test Client");
    expect(result.client_id).toBe("CLT-001");
  });
});

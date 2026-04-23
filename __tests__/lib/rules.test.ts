/**
 * Unit tests for the rules configuration.
 * Verifies the rules data structure matches the problem statement.
 */
import { RULES } from "../../app/lib/rules";

describe("Rules Configuration", () => {
  test("Has HIGH and MEDIUM rule sets", () => {
    expect(RULES).toHaveProperty("HIGH");
    expect(RULES).toHaveProperty("MEDIUM");
    expect(Array.isArray(RULES.HIGH)).toBe(true);
    expect(Array.isArray(RULES.MEDIUM)).toBe(true);
  });

  test("HIGH rules cover all 4 triggers from spec", () => {
    const fields = RULES.HIGH.map((r) => r.field);
    expect(fields).toContain("pep_status");
    expect(fields).toContain("sanctions_screening_match");
    expect(fields).toContain("adverse_media_flag");
    expect(fields).toContain("country_of_tax_residence");
  });

  test("HIGH-risk countries match spec exactly", () => {
    const countryRule = RULES.HIGH.find(
      (r) => r.field === "country_of_tax_residence"
    );
    expect(countryRule).toBeDefined();
    expect(countryRule!.value).toContain("Russia");
    expect(countryRule!.value).toContain("Belarus");
    expect(countryRule!.value).toContain("Venezuela");
    expect(countryRule!.value).toHaveLength(3);
  });

  test("MEDIUM rules cover all 3 triggers from spec", () => {
    const fields = RULES.MEDIUM.map((r) => r.field);
    expect(fields).toContain("client_type");
    expect(fields).toContain("country_of_tax_residence");
    expect(fields).toContain("annual_income");
  });

  test("MEDIUM-risk countries match spec exactly", () => {
    const countryRule = RULES.MEDIUM.find(
      (r) => r.field === "country_of_tax_residence"
    );
    expect(countryRule).toBeDefined();
    const countries = countryRule!.value as string[];
    expect(countries).toContain("Brazil");
    expect(countries).toContain("Turkey");
    expect(countries).toContain("South Africa");
    expect(countries).toContain("Mexico");
    expect(countries).toContain("UAE");
    expect(countries).toContain("China");
    expect(countries).toHaveLength(6);
  });

  test("Income rule has compound condition for source_of_funds", () => {
    const incomeRule = RULES.MEDIUM.find((r) => r.field === "annual_income");
    expect(incomeRule).toBeDefined();
    expect(incomeRule!.value).toBe(500000);
    expect(incomeRule!.op).toBe("gt");
    expect(incomeRule).toHaveProperty("condition");
    expect((incomeRule as any).condition.field).toBe("source_of_funds");
    expect((incomeRule as any).condition.value).toContain("Inheritance");
    expect((incomeRule as any).condition.value).toContain("Gift");
    expect((incomeRule as any).condition.value).toContain("Other");
  });

  test("Every rule has a reason string", () => {
    for (const rule of [...RULES.HIGH, ...RULES.MEDIUM]) {
      expect(rule).toHaveProperty("reason");
      expect(typeof rule.reason).toBe("string");
      expect(rule.reason.length).toBeGreaterThan(0);
    }
  });
});

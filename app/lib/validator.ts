import { evaluateRisk } from "./riskEngine";

export function validateRow(row: any) {
  const errors: string[] = [];

  // Normalize boolean fields (handle string "TRUE"/"FALSE" from CSV and actual booleans)
  const toBool = (val: any) => {
    if (typeof val === "boolean") return val;
    return String(val).trim().toUpperCase() === "TRUE";
  };

  const clientData = {
    client_type: row.client_type,
    country_of_tax_residence: row.country_of_tax_residence,
    annual_income: Number(row.annual_income) || 0,
    source_of_funds: row.source_of_funds,
    pep_status: toBool(row.pep_status),
    sanctions_screening_match: toBool(row.sanctions_screening_match),
    adverse_media_flag: toBool(row.adverse_media_flag),
  };

  const result = evaluateRisk(clientData);

  // Compare stored risk with recalculated risk
  const storedRisk = (row.risk_classification || row.risk || "").toUpperCase();
  if (storedRisk && storedRisk !== result.risk) {
    errors.push(`Risk mismatch: stored ${storedRisk}, should be ${result.risk}`);
  }

  // Flag missing required fields
  if (!row.id_verification_date) {
    errors.push("Missing ID verification date");
  }
  if (!row.documentation_complete && String(row.documentation_complete).toUpperCase() !== "TRUE") {
    errors.push("Documentation incomplete");
  }

  return {
    ...row,
    calculatedRisk: result.risk,
    reasons: result.reasons,
    errors,
    audit: {
      validatedAt: new Date().toISOString(),
      validatedBy: "RM_SYSTEM",
    },
  };
}
export const RULES = {
  HIGH: [
    { field: "pep_status", op: "eq", value: true, reason: "PEP status is TRUE" },
    { field: "sanctions_screening_match", op: "eq", value: true, reason: "Sanctions match found" },
    { field: "adverse_media_flag", op: "eq", value: true, reason: "Adverse media flag" },
    {
      field: "country_of_tax_residence",
      op: "in",
      value: ["Russia", "Belarus", "Venezuela"],
      reason: "High-risk jurisdiction",
    },
  ],

  MEDIUM: [
    {
      field: "client_type",
      op: "eq",
      value: "ENTITY",
      reason: "Entity client",
    },
    {
      field: "country_of_tax_residence",
      op: "in",
      value: ["Brazil", "Turkey", "South Africa", "Mexico", "UAE", "China"],
      reason: "Medium-risk jurisdiction",
    },
    {
      field: "annual_income",
      op: "gt",
      value: 500000,
      condition: {
        field: "source_of_funds",
        op: "in",
        value: ["Inheritance", "Gift", "Other"],
      },
      reason: "High income + risky source of funds",
    },
  ],
};
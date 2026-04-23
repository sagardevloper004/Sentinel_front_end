import { RULES } from "./rules";

function evaluate(rule: any, client: any): boolean {
  const value = client[rule.field];

  switch (rule.op) {
    case "eq":
      return value === rule.value;

    case "in":
      return rule.value.includes(value);

    case "gt":
      if (rule.condition) {
        const conditionMet = evaluate(rule.condition, client);
        return value > rule.value && conditionMet;
      }
      return value > rule.value;

    default:
      return false;
  }
}

export function evaluateRisk(client: any) {
  const triggeredRules: string[] = [];

  // 🔴 HIGH first (priority)
  for (const rule of RULES.HIGH) {
    if (evaluate(rule, client)) {
      triggeredRules.push(rule.reason);
    }
  }

  if (triggeredRules.length > 0) {
    return {
      risk: "HIGH",
      reasons: triggeredRules,
    };
  }

  // 🟡 MEDIUM
  for (const rule of RULES.MEDIUM) {
    if (evaluate(rule, client)) {
      triggeredRules.push(rule.reason);
    }
  }

  if (triggeredRules.length > 0) {
    return {
      risk: "MEDIUM",
      reasons: triggeredRules,
    };
  }

  // 🟢 LOW
  return {
    risk: "LOW",
    reasons: ["No risk triggers"],
  };
}
import type { Category } from "./types";
import { formatINR, roundRupees } from "./money";
import type { Summary } from "./summary";

export type AffordVerdict = "Yes" | "Careful" | "No";

export interface AffordResult {
  verdict: AffordVerdict;
  /** Money left after the purchase (can be negative). */
  remainingAfter: number;
  /** Savings target impact: positive = shortfall created, negative/0 = goal still safe. */
  savingsImpact: number;
  /** Rupees over the category limit, 0 when within it. */
  overCategoryLimit: number;
  suggestion: string;
}

/**
 * Pure-code affordability check for one purchase.
 * No = would overspend pocket money or blow a category limit.
 * Careful = affordable, but the savings target would be missed.
 */
export function canAfford(
  amount: number,
  category: Category | "None",
  summary: Summary,
  categoryLimits: Partial<Record<Category, number>> = {},
): AffordResult {
  const price = Number.isFinite(amount) && amount > 0 ? amount : 0;
  const remainingAfter = roundRupees(summary.remaining - price);

  const limit = category !== "None" ? categoryLimits[category] ?? 0 : 0;
  const spent = category !== "None" ? summary.byCategory.find((c) => c.category === category)?.amount ?? 0 : 0;
  const overCategoryLimit = limit > 0 ? Math.max(0, roundRupees(spent + price - limit)) : 0;

  const savingsImpact = Math.max(0, roundRupees(summary.savingsTarget - Math.max(0, remainingAfter)));

  let verdict: AffordVerdict;
  if (price === 0 || price > summary.remaining || overCategoryLimit > 0) {
    verdict = "No";
  } else if (remainingAfter < summary.savingsTarget) {
    verdict = "Careful";
  } else {
    verdict = "Yes";
  }

  let suggestion: string;
  if (price === 0) {
    suggestion = "Enter an amount first.";
  } else if (price > summary.remaining) {
    suggestion = `This is ${formatINR(roundRupees(price - summary.remaining))} more than you have left. Skip it or cut something else first.`;
  } else if (overCategoryLimit > 0) {
    suggestion = `It would put ${category} ${formatINR(overCategoryLimit)} over its limit. Pick a cheaper option.`;
  } else if (verdict === "Careful") {
    suggestion = `You would be ${formatINR(savingsImpact)} short of your savings target. Buy it only if it matters.`;
  } else if (summary.daysLeft > 0 && remainingAfter / summary.daysLeft < 100) {
    suggestion = "You can afford it, but it leaves very little for the rest of the month.";
  } else {
    suggestion = "You can afford it and still hit your savings target.";
  }

  return { verdict, remainingAfter, savingsImpact, overCategoryLimit, suggestion };
}

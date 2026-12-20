import type { Summary } from "./summary";
import { roundRupees } from "./money";

export interface WhatIfResult {
  /** Money left after the extra spending. */
  remaining: number;
  /** Savings achieved in this scenario (never negative). */
  savings: number;
  /** Shortfall against the savings target (0 when the goal is met). */
  shortfall: number;
  verdict: "Yes" | "Careful" | "No";
}

/**
 * Simulates spending `extra` more rupees this month without touching the
 * expenses themselves, e.g. "what if I go out for Rs 800 more?".
 */
export function simulateExtraSpend(summary: Summary, extra: number): WhatIfResult {
  const amount = Number.isFinite(extra) && extra > 0 ? extra : 0;
  const remaining = roundRupees(summary.remaining - amount);
  const savings = Math.max(0, remaining);
  const shortfall = Math.max(0, roundRupees(summary.savingsTarget - savings));
  const verdict = remaining < 0 ? "No" : shortfall > 0 ? "Careful" : "Yes";
  return { remaining, savings, shortfall, verdict };
}

/** How much extra can be spent while still hitting the savings target. */
export function safeToSpendExtra(summary: Summary): number {
  return Math.max(0, roundRupees(summary.remaining - summary.savingsTarget));
}

import type { Summary } from "./summary";
import { daysInMonth, fromISODate, todayISO } from "./dates";
import { roundRupees } from "./money";

export interface Forecast {
  /** Projected total spend for the whole month at the current pace. */
  projectedSpend: number;
  /** Projected money left at month end (can be negative). */
  projectedRemaining: number;
  /** Projected savings (>= 0) at month end. */
  projectedSavings: number;
  /** True when the savings target is projected to be missed. */
  missesGoal: boolean;
  /** Projected shortfall against the savings target. */
  shortfall: number;
  /** Average spend per elapsed day. */
  dailyPace: number;
  /** Days used for the projection (at least 1). */
  daysElapsed: number;
}

/**
 * Linear projection of this month's spending from the average of elapsed days.
 * Pure code; no randomness.
 */
export function forecastMonth(summary: Summary, today: string = todayISO()): Forecast {
  const date = fromISODate(today) ?? new Date();
  const monthDays = daysInMonth(date.getFullYear(), date.getMonth());
  const daysElapsed = Math.max(1, Math.min(monthDays, date.getDate()));
  const dailyPace = summary.totalSpent / daysElapsed;
  const projectedSpend = roundRupees(dailyPace * monthDays);
  const projectedRemaining = roundRupees(summary.pocketMoney - projectedSpend);
  const projectedSavings = Math.max(0, projectedRemaining);
  const shortfall = Math.max(0, roundRupees(summary.savingsTarget - projectedSavings));
  return {
    projectedSpend,
    projectedRemaining,
    projectedSavings,
    missesGoal: shortfall > 0,
    shortfall,
    dailyPace: roundRupees(dailyPace),
    daysElapsed,
  };
}

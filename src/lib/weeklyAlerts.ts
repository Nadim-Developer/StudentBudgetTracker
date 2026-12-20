import type { Category } from "./types";
import type { Summary } from "./summary";
import { daysInMonth, dayOfMonth, fromISODate, todayISO } from "./dates";
import type { BudgetAlert } from "./alerts";

/**
 * Projects the current spending pace to the end of the week.
 * Week = 7-day blocks starting on day 1 of the month.
 * Returns a reminder alert when a weekly limit is at 80% or more.
 */
export function buildWeeklyAlerts(
  summary: Summary,
  weeklyLimits: Partial<Record<Category, number>>,
  today: string = todayISO(),
): BudgetAlert[] {
  const date = fromISODate(today) ?? new Date();
  const monthDays = daysInMonth(date.getFullYear(), date.getMonth());
  const day = dayOfMonth(today);
  const weekIndex = Math.floor((day - 1) / 7);
  const weekStart = weekIndex * 7 + 1;
  const weekEnd = Math.min(monthDays, weekStart + 6);

  const alerts: BudgetAlert[] = [];
  for (const [category, limit] of Object.entries(weeklyLimits) as [Category, number | undefined][]) {
    if (!limit || limit <= 0) continue;
    const spent = summary.expensesThisMonth
      .filter((e) => e.category === category)
      .reduce((sum, e) => {
        const d = dayOfMonth(e.date);
        return d >= weekStart && d <= weekEnd ? sum + e.amount : sum;
      }, 0);
    const percent = Math.round((spent / limit) * 100);
    if (percent < 80) continue;
    alerts.push({
      id: `weekly-${category}`,
      scope: "category",
      category,
      percent,
      level: percent >= 100 ? "over" : "warning",
      message: `Weekly limit: you have used ${percent}% of your ${category} budget this week (Rs ${spent} of Rs ${limit}).`,
    });
  }
  return alerts.sort((a, b) => b.percent - a.percent);
}

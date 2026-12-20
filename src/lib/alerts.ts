import type { Category } from "./types";
import type { Summary } from "./summary";
import { roundRupees } from "./money";

export interface BudgetAlert {
  id: string;
  /** "category" or "total". */
  scope: "category" | "total";
  category?: Category;
  percent: number;
  level: "warning" | "over";
  message: string;
}

function levelFor(percent: number): "warning" | "over" | null {
  if (percent >= 100) return "over";
  if (percent >= 80) return "warning";
  return null;
}

/** Alerts for any category limit or the overall pocket money crossing 80% / 100%. */
export function buildAlerts(
  summary: Summary,
  limits: Partial<Record<Category, number>>,
): BudgetAlert[] {
  const alerts: BudgetAlert[] = [];

  if (summary.pocketMoney > 0) {
    const percent = Math.round((summary.totalSpent / summary.pocketMoney) * 100);
    const level = levelFor(percent);
    if (level) {
      alerts.push({
        id: "total",
        scope: "total",
        percent,
        level,
        message:
          level === "over"
            ? `You have used ${percent}% of your pocket money (${roundRupees(summary.totalSpent)} of ${roundRupees(summary.pocketMoney)}).`
            : `You have used ${percent}% of your pocket money this month.`,
      });
    }
  }

  for (const [category, limit] of Object.entries(limits) as [Category, number | undefined][]) {
    if (!limit || limit <= 0) continue;
    const spent = summary.byCategory.find((c) => c.category === category)?.amount ?? 0;
    const percent = Math.round((spent / limit) * 100);
    const level = levelFor(percent);
    if (!level) continue;
    alerts.push({
      id: `category-${category}`,
      scope: "category",
      category,
      percent,
      level,
      message: `You have used ${percent}% of your ${category} budget.`,
    });
  }

  return alerts.sort((a, b) => b.percent - a.percent);
}

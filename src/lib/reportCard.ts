import type { Summary } from "./summary";
import type { Forecast } from "./forecast";
import { BENCHMARKS, CATEGORIES } from "./types";

export interface ReportGrade {
  /** 0-100 score. */
  score: number;
  letter: "A" | "B" | "C" | "D";
  lines: string[];
}

/**
 * Monthly report card: scores saving progress, benchmark discipline and
 * spending pace. Pure code, deterministic.
 */
export function buildReportCard(summary: Summary, forecast: Forecast): ReportGrade {
  let score = 50;
  const lines: string[] = [];

  if (summary.savingsTarget > 0) {
    if (summary.onTrack) {
      score += 25;
      lines.push(`Savings: on track for the goal (${summary.savingsTarget}).`);
    } else {
      score -= 10;
      lines.push(`Savings: short of the goal this month.`);
    }
  }

  for (const entry of summary.byCategory) {
    if (entry.amount === 0) continue;
    const benchmark = summary.pocketMoney * BENCHMARKS[entry.category];
    if (entry.amount > benchmark) {
      score -= 5;
      lines.push(`${entry.category}: over its benchmark.`);
    }
  }

  if (summary.pocketMoney > 0) {
    if (summary.budgetUsedPercent > 100) {
      score -= 15;
      lines.push("Budget: you spent more than your pocket money.");
    } else if (summary.budgetUsedPercent > 80) {
      score -= 5;
      lines.push("Budget: over 80% of pocket money used.");
    } else {
      score += 10;
      lines.push("Budget: spending comfortably inside your pocket money.");
    }
  }

  if (!forecast.missesGoal) {
    score += 10;
    lines.push("Forecast: projected to meet your savings target.");
  } else {
    lines.push("Forecast: at this pace you will miss the savings target.");
  }

  const capped = Math.max(0, Math.min(100, score));
  const letter = capped >= 80 ? "A" : capped >= 65 ? "B" : capped >= 45 ? "C" : "D";
  if (lines.length === 0) lines.push(`No spending logged yet. Categories tracked: ${CATEGORIES.length}.`);
  return { score: capped, letter, lines };
}

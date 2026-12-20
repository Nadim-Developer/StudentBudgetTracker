import type { Category } from "./types";
import { BENCHMARKS } from "./types";
import { roundRupees } from "./money";
import type { Summary } from "./summary";

export interface PlanStep {
  category: Category;
  /** Rupees to cut from this category. */
  cut: number;
  /** Spending left after the cut. */
  after: number;
}

export interface SavingsPlan {
  target: number;
  /** Money already on its way to savings (remaining after spends). */
  alreadySafe: number;
  /** Extra rupees still needed to reach the target. */
  gap: number;
  steps: PlanStep[];
  /** Rupees the plan actually frees up. */
  covered: number;
  feasible: boolean;
  /** Shortfall when even spending zero cannot reach the target. */
  impossibleBy: number;
}

/**
 * Builds a cut plan to save `target` rupees this month. Categories are cut in
 * order of how far they exceed their benchmark, then by size, and no category
 * is cut below its benchmark (or below zero when the student is already over it).
 */
export function buildSavingsPlan(summary: Summary, target: number = summary.savingsTarget): SavingsPlan {
  const goal = Math.max(0, roundRupees(target));
  const alreadySafe = Math.max(0, roundRupees(summary.remaining));
  const gap = Math.max(0, goal - alreadySafe);

  const candidates = summary.byCategory
    .filter((c) => c.amount > 0)
    .map((c) => {
      const benchmark = summary.pocketMoney * BENCHMARKS[c.category];
      const floor = Math.min(c.amount, Math.max(0, benchmark));
      const over = Math.max(0, c.amount - floor);
      return { category: c.category, amount: c.amount, floor, over };
    })
    .sort((a, b) => b.over - a.over || b.amount - a.amount);

  const steps: PlanStep[] = [];
  let covered = 0;
  for (const candidate of candidates) {
    if (covered >= gap) break;
    const need = gap - covered;
    const reducible = candidate.amount - candidate.floor;
    const cut = Math.min(need, reducible);
    if (cut <= 0) continue;
    steps.push({
      category: candidate.category,
      cut: roundRupees(cut),
      after: roundRupees(candidate.amount - cut),
    });
    covered += cut;
  }

  // If benchmarks were not enough, allow cutting the rest down to zero.
  if (covered < gap) {
    for (const candidate of candidates) {
      if (covered >= gap) break;
      const alreadyCut = steps.find((s) => s.category === candidate.category)?.cut ?? 0;
      const left = candidate.amount - alreadyCut;
      const cut = Math.min(gap - covered, left);
      if (cut <= 0) continue;
      const existing = steps.find((s) => s.category === candidate.category);
      if (existing) {
        existing.cut = roundRupees(existing.cut + cut);
        existing.after = roundRupees(existing.after - cut);
      } else {
        steps.push({ category: candidate.category, cut: roundRupees(cut), after: roundRupees(candidate.amount - cut) });
      }
      covered += cut;
    }
  }

  steps.sort((a, b) => b.cut - a.cut);
  const maxCoverable = alreadySafe + summary.byCategory.reduce((sum, c) => sum + c.amount, 0);
  return {
    target: goal,
    alreadySafe,
    gap: roundRupees(gap),
    steps,
    covered: roundRupees(covered),
    feasible: alreadySafe + covered >= goal,
    impossibleBy: Math.max(0, roundRupees(goal - maxCoverable)),
  };
}

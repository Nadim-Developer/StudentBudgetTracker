import type { SavingsGoal } from "./types";
import { makeId } from "./storage";
import { roundRupees } from "./money";

export interface GoalProgress {
  goal: SavingsGoal;
  /** 0-100. */
  percent: number;
  left: number;
  reached: boolean;
  /** Months to finish at the current monthly savings target (null when unknown). */
  monthsToGo: number | null;
}

export function createGoal(name: string, target: number): SavingsGoal | null {
  const clean = name.trim().slice(0, 60);
  if (!clean || !Number.isFinite(target) || target <= 0) return null;
  return { id: makeId(), name: clean, target: Math.round(target), saved: 0 };
}

/** Adds money to a goal, clamped to its target. */
export function addToGoal(goal: SavingsGoal, amount: number): SavingsGoal {
  if (!Number.isFinite(amount) || amount <= 0) return goal;
  return { ...goal, saved: Math.min(goal.target, roundRupees(goal.saved + amount)) };
}

export function goalProgress(goal: SavingsGoal, monthlyTarget = 0): GoalProgress {
  const percent = goal.target > 0 ? Math.min(100, Math.round((goal.saved / goal.target) * 100)) : 0;
  const left = Math.max(0, goal.target - goal.saved);
  const monthsToGo = monthlyTarget > 0 ? Math.ceil(left / monthlyTarget) : null;
  return { goal, percent, left, reached: left === 0, monthsToGo };
}

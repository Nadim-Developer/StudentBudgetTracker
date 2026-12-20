import type { Expense } from "./types";
import { daysInMonth, dayOfMonth, fromISODate, todayISO } from "./dates";
import { roundRupees } from "./money";

export interface StreakResult {
  /** Consecutive days (ending today) spent under or equal to the daily safe amount. */
  streak: number;
  dailySafe: number;
  badges: Badge[];
}

export interface Badge {
  id: "three-day" | "seven-day" | "goal-reached";
  label: string;
  earned: boolean;
}

/**
 * A day is "safe" when that day's spending stays within
 * (pocket money - savings target) / days in month.
 */
export function computeStreak(
  expenses: Expense[],
  pocketMoney: number,
  savingsTarget: number,
  remaining: number,
  today: string = todayISO(),
): StreakResult {
  const date = fromISODate(today) ?? new Date();
  const monthDays = daysInMonth(date.getFullYear(), date.getMonth());
  const dailySafe = pocketMoney > 0 ? Math.max(0, roundRupees((pocketMoney - savingsTarget) / monthDays)) : 0;

  const spendByDay = new Map<number, number>();
  for (const e of expenses) {
    if (e.date.slice(0, 7) !== today.slice(0, 7)) continue;
    const day = dayOfMonth(e.date);
    spendByDay.set(day, (spendByDay.get(day) ?? 0) + e.amount);
  }

  let streak = 0;
  if (pocketMoney > 0) {
    for (let day = dayOfMonth(today); day >= 1; day--) {
      if ((spendByDay.get(day) ?? 0) <= dailySafe) streak++;
      else break;
    }
  }

  const goalReached = savingsTarget > 0 && remaining >= savingsTarget;
  const badges: Badge[] = [
    { id: "three-day", label: "3-day streak", earned: streak >= 3 },
    { id: "seven-day", label: "7-day streak", earned: streak >= 7 },
    { id: "goal-reached", label: "Goal reached", earned: goalReached },
  ];

  return { streak, dailySafe, badges };
}

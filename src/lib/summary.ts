import type { AppData, Category, Expense } from "./types";
import { CATEGORIES } from "./types";
import { daysLeftInMonth, daysInMonth, dayOfMonth, fromISODate, monthRange, todayISO } from "./dates";

export interface CategoryTotal {
  category: Category;
  amount: number;
}

export interface WeekTotal {
  label: string;
  amount: number;
}

export interface Summary {
  pocketMoney: number;
  savingsTarget: number;
  totalSpent: number;
  remaining: number;
  /** Money left after spending, i.e. what can still be saved. */
  projectedSavings: number;
  savingsShortfall: number;
  onTrack: boolean;
  daysLeft: number;
  daysElapsed: number;
  budgetUsedPercent: number;
  /** Safe daily spend so the savings target survives the rest of the month. */
  dailyAllowance: number;
  byCategory: CategoryTotal[];
  byWeek: WeekTotal[];
  expensesThisMonth: Expense[];
}

/** Expenses inside the month of `today`. */
export function expensesInMonth(expenses: Expense[], today: string = todayISO()): Expense[] {
  const { start, end } = monthRange(today);
  return expenses.filter((e) => e.date >= start && e.date <= end);
}

export function totalByCategory(expenses: Expense[]): CategoryTotal[] {
  return CATEGORIES.map((category) => ({
    category,
    amount: expenses.filter((e) => e.category === category).reduce((sum, e) => sum + e.amount, 0),
  }));
}

/** Splits the month into 4 weekly buckets: days 1-7, 8-14, 15-21, 22-end. */
export function totalByWeek(expenses: Expense[], today: string = todayISO()): WeekTotal[] {
  const date = fromISODate(today) ?? new Date();
  const monthDays = daysInMonth(date.getFullYear(), date.getMonth());
  const buckets = [
    { label: "Week 1", from: 1, to: 7 },
    { label: "Week 2", from: 8, to: 14 },
    { label: "Week 3", from: 15, to: 21 },
    { label: "Week 4", from: 22, to: monthDays },
  ];
  return buckets.map((bucket) => ({
    label: bucket.label,
    amount: expenses
      .filter((e) => {
        const day = dayOfMonth(e.date);
        return day >= bucket.from && day <= bucket.to;
      })
      .reduce((sum, e) => sum + e.amount, 0),
  }));
}

export function summarize(data: AppData, today: string = todayISO()): Summary {
  const monthExpenses = expensesInMonth(data.expenses, today);
  const totalSpent = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const { pocketMoney, savingsTarget } = data.settings;
  const remaining = pocketMoney - totalSpent;
  const projectedSavings = Math.max(0, remaining);
  const savingsShortfall = Math.max(0, savingsTarget - projectedSavings);
  const date = fromISODate(today) ?? new Date();
  const daysInCurrentMonth = daysInMonth(date.getFullYear(), date.getMonth());
  const daysLeft = daysLeftInMonth(date);
  const daysElapsed = daysInCurrentMonth - daysLeft + 1;
  const spendable = Math.max(0, remaining - savingsTarget);
  return {
    pocketMoney,
    savingsTarget,
    totalSpent,
    remaining,
    projectedSavings,
    savingsShortfall,
    onTrack: remaining >= savingsTarget,
    daysLeft,
    daysElapsed,
    budgetUsedPercent: pocketMoney > 0 ? (totalSpent / pocketMoney) * 100 : 0,
    dailyAllowance: daysLeft > 0 ? spendable / daysLeft : spendable,
    byCategory: totalByCategory(monthExpenses),
    byWeek: totalByWeek(monthExpenses, today),
    expensesThisMonth: monthExpenses,
  };
}

/** Compact, non-personal summary sent to the optional AI coach. */
export interface CoachSummary {
  pocketMoney: number;
  savingsTarget: number;
  totalSpent: number;
  remaining: number;
  daysLeft: number;
  byCategory: { category: string; amount: number }[];
}

export function toCoachSummary(summary: Summary): CoachSummary {
  return {
    pocketMoney: summary.pocketMoney,
    savingsTarget: summary.savingsTarget,
    totalSpent: summary.totalSpent,
    remaining: summary.remaining,
    daysLeft: summary.daysLeft,
    byCategory: summary.byCategory
      .filter((c) => c.amount > 0)
      .map((c) => ({ category: c.category, amount: c.amount })),
  };
}

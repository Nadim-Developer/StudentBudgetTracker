import type { Category, Expense } from "./types";
import { CATEGORIES } from "./types";
import { fromISODate, todayISO } from "./dates";

export interface MonthCompare {
  currentTotal: number;
  previousTotal: number;
  /** Difference in rupees (current - previous). */
  delta: number;
  /** Percent change, null when there was no previous spending. */
  percentChange: number | null;
  previousLabel: string;
  currentLabel: string;
  /** Categories that grew the most vs last month. */
  risers: { category: Category; delta: number }[];
}

function totalIn(expenses: Expense[], year: number, month: number): number {
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  return expenses.filter((e) => e.date.startsWith(prefix)).reduce((sum, e) => sum + e.amount, 0);
}

function byCategoryIn(expenses: Expense[], year: number, month: number): Map<Category, number> {
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  const map = new Map<Category, number>();
  for (const e of expenses) {
    if (!e.date.startsWith(prefix)) continue;
    map.set(e.category, (map.get(e.category) ?? 0) + e.amount);
  }
  return map;
}

/** Compares this month to last month, overall and per category. */
export function compareMonths(expenses: Expense[], today: string = todayISO()): MonthCompare {
  const date = fromISODate(today) ?? new Date();
  const year = date.getFullYear();
  const month = date.getMonth();
  const prev = new Date(year, month - 1, 1);

  const currentTotal = totalIn(expenses, year, month);
  const previousTotal = totalIn(expenses, prev.getFullYear(), prev.getMonth());
  const delta = currentTotal - previousTotal;
  const currentCats = byCategoryIn(expenses, year, month);
  const previousCats = byCategoryIn(expenses, prev.getFullYear(), prev.getMonth());

  const monthName = (d: Date) => new Intl.DateTimeFormat("en-IN", { month: "short" }).format(d);

  return {
    currentTotal,
    previousTotal,
    delta,
    percentChange: previousTotal > 0 ? Math.round((delta / previousTotal) * 100) : null,
    previousLabel: `${monthName(prev)} ${prev.getFullYear()}`,
    currentLabel: `${monthName(date)} ${year}`,
    risers: CATEGORIES.map((category) => ({
      category,
      delta: (currentCats.get(category) ?? 0) - (previousCats.get(category) ?? 0),
    }))
      .filter((r) => r.delta > 0)
      .sort((a, b) => b.delta - a.delta)
      .slice(0, 2),
  };
}

export interface DaySpend {
  day: number;
  amount: number;
}

/** Spend per day of the current month, for the calendar heatmap. */
export function dailySpend(expenses: Expense[], today: string = todayISO()): DaySpend[] {
  const date = fromISODate(today) ?? new Date();
  const prefix = today.slice(0, 7);
  const days = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const map = new Map<number, number>();
  for (const e of expenses) {
    if (!e.date.startsWith(prefix)) continue;
    const day = Number(e.date.slice(8, 10));
    map.set(day, (map.get(day) ?? 0) + e.amount);
  }
  return Array.from({ length: days }, (_, index) => ({ day: index + 1, amount: map.get(index + 1) ?? 0 }));
}

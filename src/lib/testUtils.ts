import { describe, expect, it } from "vitest";
import type { AppData, Category, Expense } from "./types";
import { DEFAULT_SETTINGS } from "./types";
import { summarize } from "./summary";

export const TODAY = "2026-12-15";

export function expense(amount: number, category: Category, date = TODAY, id = `${category}-${amount}-${date}`): Expense {
  return { id, amount, category, note: "", date };
}

/** The user story: Rs 3,000 pocket money, Rs 2,800 spent, Rs 500 savings target. */
export const STORY_EXPENSES: Expense[] = [
  expense(1200, "Food", "2026-12-03", "f1"),
  expense(500, "Travel", "2026-12-06", "t1"),
  expense(700, "Entertainment", "2026-12-10", "e1"),
  expense(400, "Subscriptions", "2026-12-12", "s1"),
];

export function makeData(overrides: Partial<AppData> = {}): AppData {
  return {
    settings: { ...DEFAULT_SETTINGS, pocketMoney: 3000, savingsTarget: 500 },
    expenses: STORY_EXPENSES,
    ...overrides,
  };
}

export function storySummary() {
  return summarize(makeData(), TODAY);
}

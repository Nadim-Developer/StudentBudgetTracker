import type { Category, Expense } from "./types";

export interface RecurringItem {
  /** Lowercased merchant/note used as the key. */
  key: string;
  label: string;
  category: Category;
  /** Average amount across the matching expenses. */
  averageAmount: number;
  count: number;
  /** Most recent amount. */
  lastAmount: number;
  lastDate: string;
  /** Total spent on this item across all months. */
  total: number;
  /** Estimated yearly cost at the current average. */
  yearlyEstimate: number;
}

function keyOf(expense: Expense): string {
  const source = expense.note.trim() || expense.category;
  return source.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
}

/**
 * Finds merchants/notes that repeat in different months, which usually means a
 * subscription or a regular bill. Pure code.
 */
export function findRecurring(expenses: Expense[]): RecurringItem[] {
  const groups = new Map<string, Expense[]>();
  for (const e of expenses) {
    const key = keyOf(e);
    if (!key) continue;
    groups.set(key, [...(groups.get(key) ?? []), e]);
  }

  const items: RecurringItem[] = [];
  for (const [key, list] of groups) {
    const months = new Set(list.map((e) => e.date.slice(0, 7)));
    if (list.length < 2 || months.size < 2) continue;
    const sorted = [...list].sort((a, b) => (a.date < b.date ? 1 : -1));
    const total = list.reduce((sum, e) => sum + e.amount, 0);
    const averageAmount = Math.round(total / list.length);
    items.push({
      key,
      label: sorted[0].note.trim() || sorted[0].category,
      category: sorted[0].category,
      averageAmount,
      count: list.length,
      lastAmount: sorted[0].amount,
      lastDate: sorted[0].date,
      total,
      yearlyEstimate: averageAmount * 12,
    });
  }
  return items.sort((a, b) => b.yearlyEstimate - a.yearlyEstimate);
}

/** Subscriptions only, the ones worth auditing first. */
export function subscriptionAudit(expenses: Expense[]): RecurringItem[] {
  return findRecurring(expenses).filter((item) => item.category === "Subscriptions");
}

/** Total estimated yearly cost of all detected recurring items. */
export function yearlyRecurringCost(items: RecurringItem[]): number {
  return items.reduce((sum, item) => sum + item.yearlyEstimate, 0);
}

export const CATEGORIES = [
  "Food",
  "Travel",
  "Entertainment",
  "Subscriptions",
  "Education",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

/** Simple benchmark: share of the monthly pocket money a category should stay under. */
export const BENCHMARKS: Record<Category, number> = {
  Food: 0.35,
  Travel: 0.15,
  Entertainment: 0.1,
  Subscriptions: 0.05,
  Education: 0.1,
  Other: 0.05,
};

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  note: string;
  /** ISO calendar date, yyyy-mm-dd. */
  date: string;
}

/** A named savings goal, e.g. "New earphones". */
export interface SavingsGoal {
  id: string;
  name: string;
  target: number;
  saved: number;
}

export interface Settings {
  /** Monthly pocket money in rupees. */
  pocketMoney: number;
  /** Amount the student wants to save this month. */
  savingsTarget: number;
  /** Optional per-category spending limits in rupees (0 or missing = no limit). */
  categoryLimits: Partial<Record<Category, number>>;
  /** Optional per-category weekly limits in rupees. */
  weeklyLimits: Partial<Record<Category, number>>;
  /** Longer-term savings goals with their own saved amount. */
  goals: SavingsGoal[];
}

export interface AppData {
  settings: Settings;
  expenses: Expense[];
}

export const DEFAULT_SETTINGS: Settings = {
  pocketMoney: 0,
  savingsTarget: 0,
  categoryLimits: {},
  weeklyLimits: {},
  goals: [],
};

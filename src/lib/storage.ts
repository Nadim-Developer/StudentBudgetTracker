import type { AppData, Expense, Settings } from "./types";
import { CATEGORIES, DEFAULT_SETTINGS } from "./types";
import { isValidISODate } from "./dates";

const STORAGE_KEY = "student-budget-coach:v1";

export const EMPTY_DATA: AppData = { settings: DEFAULT_SETTINGS, expenses: [] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nonNegative(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : 0;
}

function sanitizeSettings(raw: unknown): Settings {
  if (!isRecord(raw)) return { ...DEFAULT_SETTINGS };
  const limits: Settings["categoryLimits"] = {};
  if (isRecord(raw.categoryLimits)) {
    for (const category of CATEGORIES) {
      const limit = raw.categoryLimits[category];
      if (typeof limit === "number" && Number.isFinite(limit) && limit > 0) limits[category] = limit;
    }
  }
  const weekly: Settings["weeklyLimits"] = {};
  if (isRecord(raw.weeklyLimits)) {
    for (const category of CATEGORIES) {
      const limit = raw.weeklyLimits[category];
      if (typeof limit === "number" && Number.isFinite(limit) && limit > 0) weekly[category] = limit;
    }
  }
  const goals: Settings["goals"] = Array.isArray(raw.goals)
    ? raw.goals.flatMap((goal, index) => {
        if (!isRecord(goal)) return [];
        const name = typeof goal.name === "string" ? goal.name.trim().slice(0, 60) : "";
        const target = nonNegative(goal.target);
        if (!name || target <= 0) return [];
        return [
          {
            id: typeof goal.id === "string" && goal.id ? goal.id : `goal-${index}-${Date.now()}`,
            name,
            target,
            saved: Math.min(nonNegative(goal.saved), target),
          },
        ];
      })
    : [];
  return {
    pocketMoney: nonNegative(raw.pocketMoney),
    savingsTarget: nonNegative(raw.savingsTarget),
    categoryLimits: limits,
    weeklyLimits: weekly,
    goals,
  };
}

function sanitizeExpense(raw: unknown): Expense | null {
  if (!isRecord(raw)) return null;
  const category = CATEGORIES.find((c) => c === raw.category);
  const amount = nonNegative(raw.amount);
  if (!category || amount <= 0) return null;
  const date = typeof raw.date === "string" && isValidISODate(raw.date) ? raw.date : null;
  if (!date) return null;
  return {
    id: typeof raw.id === "string" && raw.id ? raw.id : makeId(),
    amount,
    category,
    note: typeof raw.note === "string" ? raw.note.slice(0, 120) : "",
    date,
  };
}

export function sanitizeData(raw: unknown): AppData {
  if (!isRecord(raw)) return { settings: { ...DEFAULT_SETTINGS }, expenses: [] };
  const expenses = Array.isArray(raw.expenses)
    ? raw.expenses.map(sanitizeExpense).filter((e): e is Expense => e !== null)
    : [];
  return { settings: sanitizeSettings(raw.settings), expenses };
}

export function loadData(): AppData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { settings: { ...DEFAULT_SETTINGS }, expenses: [] };
    return sanitizeData(JSON.parse(raw));
  } catch {
    return { settings: { ...DEFAULT_SETTINGS }, expenses: [] };
  }
}

export function saveData(data: AppData): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function clearData(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage unavailable (private mode, quota). The in-memory reset still applies.
  }
}

export function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

import type { AppData, Expense } from "./types";
import { DEFAULT_SETTINGS } from "./types";
import { makeId } from "./storage";
import { toISODate } from "./dates";

interface Seed {
  amount: number;
  category: Expense["category"];
  note: string;
  day: number;
}

/** The user story: Rs 3,000 pocket money, heavy spends, Rs 500 goal. */
const SEEDS: Seed[] = [
  { amount: 450, category: "Food", note: "College canteen lunches", day: 2 },
  { amount: 220, category: "Travel", note: "Metro card recharge", day: 3 },
  { amount: 299, category: "Subscriptions", note: "Streaming plan", day: 3 },
  { amount: 380, category: "Food", note: "Snacks with friends", day: 5 },
  { amount: 150, category: "Entertainment", note: "Movie ticket", day: 6 },
  { amount: 199, category: "Subscriptions", note: "Music app", day: 7 },
  { amount: 500, category: "Food", note: "Weekend biryani", day: 9 },
  { amount: 180, category: "Travel", note: "Auto rides", day: 10 },
  { amount: 250, category: "Education", note: "Notebook and pens", day: 12 },
  { amount: 320, category: "Entertainment", note: "Gaming top-up", day: 14 },
  { amount: 420, category: "Food", note: "Dinner out", day: 16 },
  { amount: 120, category: "Other", note: "Phone cover", day: 17 },
  { amount: 240, category: "Travel", note: "Bus to hometown", day: 18 },
  { amount: 149, category: "Subscriptions", note: "Cloud storage", day: 19 },
  { amount: 331, category: "Food", note: "Cafe study session", day: 20 },
];

/** 15 made-up expenses dated inside the current month, so the demo always looks live. */
export function sampleData(now: Date = new Date()): AppData {
  const year = now.getFullYear();
  const month = now.getMonth();
  const lastDay = new Date(year, month + 1, 0).getDate();
  const expenses: Expense[] = SEEDS.map((seed) => ({
    id: makeId(),
    amount: seed.amount,
    category: seed.category,
    note: seed.note,
    date: toISODate(new Date(year, month, Math.min(seed.day, lastDay))),
  }));
  return {
    settings: {
      ...DEFAULT_SETTINGS,
      pocketMoney: 3000,
      savingsTarget: 500,
      categoryLimits: { Food: 2000, Entertainment: 500, Subscriptions: 400 },
      weeklyLimits: { Food: 600, Entertainment: 250 },
    },
    expenses,
  };
}

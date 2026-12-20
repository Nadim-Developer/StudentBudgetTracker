import type { Category } from "./types";
import { BENCHMARKS } from "./types";
import { formatINR, roundRupees } from "./money";
import type { Summary } from "./summary";

export interface Tip {
  id: string;
  title: string;
  detail: string;
  tone: "green" | "amber" | "red";
}

export interface LargestCategory {
  category: Category;
  amount: number;
  share: number;
}

export function largestCategory(summary: Summary): LargestCategory | null {
  let best: LargestCategory | null = null;
  for (const entry of summary.byCategory) {
    if (entry.amount <= 0) continue;
    if (!best || entry.amount > best.amount) {
      best = {
        category: entry.category,
        amount: entry.amount,
        share: summary.totalSpent > 0 ? entry.amount / summary.totalSpent : 0,
      };
    }
  }
  return best;
}

/** How much a category exceeds its benchmark of the pocket money (0 when under). */
export function benchmarkOvershoot(summary: Summary, category: Category): number {
  const spent = summary.byCategory.find((c) => c.category === category)?.amount ?? 0;
  const benchmark = summary.pocketMoney * BENCHMARKS[category];
  return Math.max(0, spent - benchmark);
}

/**
 * Rule-based coach tips: largest category, benchmark comparison, and the
 * rupee amount needed to hit the savings target.
 */
export function buildTips(summary: Summary): Tip[] {
  const tips: Tip[] = [];
  const goal = summary.savingsTarget;
  const goalLabel = formatINR(goal);

  if (summary.pocketMoney <= 0) {
    return [
      {
        id: "setup",
        title: "Start with your pocket money",
        detail: "Enter your monthly pocket money and savings target so the coach can plan with real numbers.",
        tone: "amber",
      },
      {
        id: "log",
        title: "Log your first expense",
        detail: "Add what you spend on food, travel or subscriptions. Even small amounts matter.",
        tone: "green",
      },
      {
        id: "habit",
        title: "Use the 24-hour rule",
        detail: "Before any non-essential buy, wait a day. Most impulse spends disappear on their own.",
        tone: "green",
      },
    ];
  }

  const largest = largestCategory(summary);
  if (largest) {
    const over = benchmarkOvershoot(summary, largest.category);
    if (over > 0) {
      tips.push({
        id: "largest",
        title: `${largest.category} is your biggest spend`,
        detail: `${formatINR(largest.amount)} on ${largest.category} is ${formatINR(roundRupees(over))} above the healthy benchmark of ${formatINR(roundRupees(summary.pocketMoney * BENCHMARKS[largest.category]))}. Trim it first: that is where the money is.`,
        tone: "red",
      });
    } else {
      tips.push({
        id: "largest",
        title: `${largest.category} is your biggest spend`,
        detail: `${formatINR(largest.amount)} on ${largest.category}, still inside its benchmark. Keep it there and watch it weekly.`,
        tone: "amber",
      });
    }
  }

  if (summary.savingsShortfall > 0) {
    const fromLargest = largest ? Math.min(summary.savingsShortfall, largest.amount) : 0;
    tips.push({
      id: "goal-gap",
      title: `You are ${formatINR(summary.savingsShortfall)} short of your goal`,
      detail: largest && fromLargest > 0
        ? `Cut ${largest.category} by ${formatINR(roundRupees(fromLargest))} to reach your ${goalLabel} goal. That is ${formatINR(roundRupees(fromLargest / Math.max(1, summary.daysLeft)))} per day for the rest of the month.`
        : `Spend at most ${formatINR(roundRupees(summary.dailyAllowance))} per day for the remaining ${summary.daysLeft} days to reach your ${goalLabel} goal.`,
      tone: "red",
    });
  } else if (goal > 0) {
    tips.push({
      id: "goal-ok",
      title: `On track for ${goalLabel}`,
      detail: `You can still save ${formatINR(summary.projectedSavings)}. Keep daily spending under ${formatINR(roundRupees(summary.dailyAllowance))} to stay safe.`,
      tone: "green",
    });
  }

  const overBudget = summary.byCategory
    .filter((c) => c.amount > 0 && c.amount > summary.pocketMoney * BENCHMARKS[c.category])
    .filter((c) => c.category !== largest?.category)
    .sort((a, b) => (b.amount - summary.pocketMoney * BENCHMARKS[b.category]) - (a.amount - summary.pocketMoney * BENCHMARKS[a.category]));

  if (overBudget.length > 0) {
    const next = overBudget[0];
    const over = roundRupees(next.amount - summary.pocketMoney * BENCHMARKS[next.category]);
    tips.push({
      id: "benchmark",
      title: `${next.category} is ${formatINR(over)} over benchmark`,
      detail: `You spent ${formatINR(next.amount)} on ${next.category}. Bring it back near ${formatINR(roundRupees(summary.pocketMoney * BENCHMARKS[next.category]))}.`,
      tone: "amber",
    });
  }

  const fallbacks: Tip[] = [
    {
      id: "subscriptions",
      title: "Audit your subscriptions",
      detail: "List every recurring app or OTT plan and cancel one you did not open this month. Even one plan is real money back.",
      tone: "green",
    },
    {
      id: "food",
      title: "Pack food twice a week",
      detail: "Two home-packed days can save a few hundred rupees a month without touching your fun budget.",
      tone: "green",
    },
    {
      id: "weekly",
      title: "Check in every Sunday",
      detail: "A 2-minute weekly review catches overspending early, while you can still change the rest of the week.",
      tone: "green",
    },
  ];

  for (const fallback of fallbacks) {
    if (tips.length >= 3) break;
    tips.push(fallback);
  }

  return tips.slice(0, 3);
}

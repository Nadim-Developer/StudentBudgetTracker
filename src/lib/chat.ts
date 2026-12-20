import { formatINR, parseMoney } from "./money";
import type { Summary } from "./summary";
import { largestCategory } from "./tips";
import { buildSavingsPlan } from "./plan";
import { canAfford } from "./afford";
import type { Category } from "./types";
import { CATEGORIES } from "./types";

export interface RuleAnswer {
  title: string;
  detail: string;
}

const AFFORD_INTENT = /\b(can i afford|afford|should i buy|buy a|worth it)\b/i;
const SAVE_INTENT = /\b(save|goal|target|reach)\b/i;
const BIGGEST_INTENT = /\b(biggest|most|largest|where.*(?:spend|going)|top)\b/i;

function amountIn(question: string): number | null {
  const match = /(?:rs\.?|inr|₹)?\s*([\d,]+(?:\.\d{1,2})?)/i.exec(question.replace(/\bthis week\b/i, ""));
  if (!match) return null;
  const value = parseMoney(match[1].replace(/,/g, ""));
  return value !== null && value > 0 ? value : null;
}

function categoryIn(question: string): Category | "None" {
  const lower = question.toLowerCase();
  return CATEGORIES.find((c) => lower.includes(c.toLowerCase())) ?? "None";
}

/**
 * Offline answers for free text questions. Always answers one of:
 * afford check, save goal, or biggest category.
 */
export function answerQuestion(
  question: string,
  summary: Summary,
  categoryLimits: Partial<Record<Category, number>> = {},
): RuleAnswer {
  const text = question.trim();

  if (AFFORD_INTENT.test(text)) {
    const amount = amountIn(text);
    if (amount === null) {
      return {
        title: "Which amount?",
        detail: `Tell me the price, e.g. "Can I afford a Rs 500 movie this week?", and I'll check it against your ${formatINR(summary.remaining)} remaining.`,
      };
    }
    const result = canAfford(amount, categoryIn(text), summary, categoryLimits);
    return {
      title: `${result.verdict === "Yes" ? "Yes" : result.verdict === "Careful" ? "Careful" : "No"}: ${formatINR(amount)}`,
      detail: `${result.suggestion} After buying it you would have ${formatINR(result.remainingAfter)} left.`,
    };
  }

  if (BIGGEST_INTENT.test(text)) {
    const largest = largestCategory(summary);
    if (!largest) {
      return { title: "Nothing logged yet", detail: "Add an expense and I'll tell you where your money goes." };
    }
    const share = Math.round(largest.share * 100);
    return {
      title: `Your biggest spend: ${largest.category}`,
      detail: `${formatINR(largest.amount)} on ${largest.category}, about ${share}% of everything you spent this month. Trim it first: that is where the money is.`,
    };
  }

  if (SAVE_INTENT.test(text)) {
    const target = amountIn(text) ?? summary.savingsTarget;
    const plan = buildSavingsPlan(summary, target);
    if (plan.gap === 0) {
      return {
        title: `You're already set for ${formatINR(target)}`,
        detail: `You have ${formatINR(plan.alreadySafe)} left over. Keep daily spending under ${formatINR(Math.floor(summary.dailyAllowance))} and you'll stay on track.`,
      };
    }
    const first = plan.steps[0];
    return {
      title: first
        ? `To save ${formatINR(target)}: cut ${first.category} by ${formatINR(first.cut)} first`
        : `To save ${formatINR(target)}: log your spending first`,
      detail: first
        ? `You need ${formatINR(plan.gap)} more. Cutting ${first.category} to ${formatINR(first.after)} covers ${formatINR(Math.min(plan.gap, first.cut))} of it. ${plan.feasible ? "That reaches your goal." : "Even that is not enough: consider a smaller goal."}`
        : `Add your expenses and pocket money, then I can plan the exact cuts for ${formatINR(target)}.`,
    };
  }

  const largest = largestCategory(summary);
  return {
    title: "Ask me about money, savings or a purchase",
    detail: largest
      ? `For example: "How can I save Rs 500?" or "Can I afford a Rs 300 outing?". Right now your biggest category is ${largest.category} at ${formatINR(largest.amount)}.`
      : `For example: "How can I save Rs 500?" or "Can I afford a Rs 300 outing?".`,
  };
}

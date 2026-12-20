import type { AppData } from "@/lib/types";

/** Shape used by the optional AI coach. Personal notes and expense dates never leave the browser. */
export interface AiCoachInput {
  summary: {
    pocketMoney: number;
    savingsTarget: number;
    totalSpent: number;
    remaining: number;
    daysLeft: number;
    byCategory: { category: string; amount: number }[];
  };
  question?: string;
  fallbackTips: { title: string; detail: string }[];
}

export interface AiCoachOutput {
  tips: { title: string; detail: string }[];
  mode: "ai" | "offline";
}

export function buildCoachPayload(
  input: AiCoachInput,
): AiCoachInput {
  return input;
}

export function hasData(data: AppData): boolean {
  return data.expenses.length > 0 || data.settings.pocketMoney > 0;
}

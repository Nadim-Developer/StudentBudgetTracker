import type { Settings } from "./types";
import { roundRupees } from "./money";

export interface BudgetTemplate {
  id: string;
  name: string;
  pocketMoney: number;
  savingsTarget: number;
  /** Share of pocket money per category, sums to <= 1. */
  shares: Record<string, number>;
}

/** Simple 50/20/30-style starter presets in rupees. */
export const TEMPLATES: BudgetTemplate[] = [
  {
    id: "balanced",
    name: "Balanced student",
    pocketMoney: 3000,
    savingsTarget: 500,
    shares: { Food: 0.35, Travel: 0.15, Entertainment: 0.1, Subscriptions: 0.05, Education: 0.1, Other: 0.05 },
  },
  {
    id: "saver",
    name: "Save-first",
    pocketMoney: 3000,
    savingsTarget: 800,
    shares: { Food: 0.3, Travel: 0.1, Entertainment: 0.07, Subscriptions: 0.03, Education: 0.1, Other: 0.03 },
  },
  {
    id: "lean",
    name: "Tight month",
    pocketMoney: 2000,
    savingsTarget: 400,
    shares: { Food: 0.35, Travel: 0.1, Entertainment: 0.05, Subscriptions: 0.03, Education: 0.15, Other: 0.02 },
  },
];

/** Turns a template into category limits rounded to whole rupees. */
export function templateSettings(template: BudgetTemplate): Pick<Settings, "pocketMoney" | "savingsTarget" | "categoryLimits"> {
  const categoryLimits: Settings["categoryLimits"] = {};
  for (const [category, share] of Object.entries(template.shares)) {
    categoryLimits[category as keyof Settings["categoryLimits"]] = roundRupees(template.pocketMoney * share);
  }
  return {
    pocketMoney: template.pocketMoney,
    savingsTarget: template.savingsTarget,
    categoryLimits,
  };
}

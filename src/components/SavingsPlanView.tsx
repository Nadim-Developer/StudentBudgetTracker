import { formatINR } from "@/lib/money";
import type { SavingsPlan } from "@/lib/plan";
import { Card, CardTitle } from "./Card";

export function SavingsPlanView({ plan }: { plan: SavingsPlan }) {
  return (
    <Card tone="green">
      <CardTitle hint={`Goal ${formatINR(plan.target)} this month`}>Your saving plan</CardTitle>
      {plan.gap === 0 ? (
        <p className="mt-2 text-[15px]">
          You already have {formatINR(plan.alreadySafe)} left over, so your {formatINR(plan.target)} goal is
          covered. Keep spending under your daily allowance and it stays that way.
        </p>
      ) : plan.steps.length === 0 ? (
        <p className="mt-2 text-[15px]">
          No expenses to cut yet. Log your spending first, then I can suggest exact cuts.
        </p>
      ) : (
        <>
          <p className="mt-1 text-[15px]">
            You have {formatINR(plan.alreadySafe)} safe and need {formatINR(plan.gap)} more. Cut like this:
          </p>
          <ol className="mt-3 space-y-2">
            {plan.steps.map((step, index) => (
              <li key={step.category} className="flex items-start gap-3 rounded-xl bg-white/80 p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
                  {index + 1}
                </span>
                <p className="text-[15px]">
                  Cut <strong>{step.category}</strong> by <strong>{formatINR(step.cut)}</strong>
                  <span className="text-slate-600"> (keep it at {formatINR(step.after)} or less)</span>
                </p>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-[15px] font-semibold">
            {plan.feasible
              ? `Total cut ${formatINR(plan.covered)} → you reach ${formatINR(plan.target)}.`
              : `Total cut ${formatINR(plan.covered)}, still ${formatINR(plan.impossibleBy)} short even if you spend nothing else. Try a smaller goal.`}
          </p>
        </>
      )}
    </Card>
  );
}

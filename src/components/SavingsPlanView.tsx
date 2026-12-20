import { formatINR } from "@/lib/money";
import type { SavingsPlan } from "@/lib/plan";
import { t } from "@/lib/i18n";
import type { L10nProps } from "./l10n";
import { Card, CardTitle } from "./Card";

export function SavingsPlanView({ plan, prefs }: { plan: SavingsPlan } & L10nProps) {
  const { lang } = prefs;
  return (
    <Card tone="green">
      <CardTitle hint={t(lang, "plan.goal", { amount: formatINR(plan.target) })}>{t(lang, "plan.title")}</CardTitle>
      {plan.gap === 0 ? (
        <p className="mt-2 text-[15px]">
          {t(lang, "plan.already", { safe: formatINR(plan.alreadySafe), goal: formatINR(plan.target) })}
        </p>
      ) : plan.steps.length === 0 ? (
        <p className="mt-2 text-[15px]">{t(lang, "plan.nothing")}</p>
      ) : (
        <>
          <p className="mt-1 text-[15px]">
            {t(lang, "plan.needMore", { safe: formatINR(plan.alreadySafe), more: formatINR(plan.gap) })}
          </p>
          <ol className="mt-3 space-y-2">
            {plan.steps.map((step, index) => (
              <li key={step.category} className="flex items-start gap-3 rounded-xl bg-white/80 p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
                  {index + 1}
                </span>
                <p className="text-[15px]">
                  {t(lang, "plan.cutLine", {
                    category: step.category,
                    cut: formatINR(step.cut),
                    after: formatINR(step.after),
                  })}
                </p>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-[15px] font-semibold">
            {plan.feasible
              ? t(lang, "plan.covered", { cut: formatINR(plan.covered), goal: formatINR(plan.target) })
              : t(lang, "plan.short", { cut: formatINR(plan.covered), missing: formatINR(plan.impossibleBy) })}
          </p>
        </>
      )}
    </Card>
  );
}

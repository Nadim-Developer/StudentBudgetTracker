import type { Expense } from "@/lib/types";
import { findRecurring, yearlyRecurringCost } from "@/lib/recurring";
import { formatINR } from "@/lib/money";
import { t } from "@/lib/i18n";
import type { L10nProps } from "./l10n";
import { Card, CardTitle } from "./Card";

export function SubscriptionAudit({ expenses, prefs }: { expenses: Expense[] } & L10nProps) {
  const { lang } = prefs;
  const items = findRecurring(expenses);
  return (
    <Card>
      <CardTitle hint={t(lang, "audit.hint")}>{t(lang, "audit.title")}</CardTitle>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-slate-600">{t(lang, "audit.empty")}</p>
      ) : (
        <>
          <p className="mt-2 rounded-xl bg-violet-50 p-3 text-sm font-semibold text-violet-900">
            {t(lang, "audit.yearly", { amount: formatINR(yearlyRecurringCost(items)) })}
          </p>
          <ul className="mt-2 divide-y divide-slate-100">
            {items.slice(0, 6).map((item) => (
              <li key={item.key} className="flex items-center justify-between gap-2 py-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{item.label}</p>
                  <p className="text-sm text-slate-600">
                    {t(lang, "audit.times", { count: item.count, amount: formatINR(item.averageAmount) })}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-bold text-violet-800">
                  {formatINR(item.yearlyEstimate)}/yr
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}

import { formatINR } from "@/lib/money";
import type { Summary } from "@/lib/summary";
import { t } from "@/lib/i18n";
import type { L10nProps } from "./l10n";
import { Card, CardTitle } from "./Card";
import { ProgressBar } from "./ProgressBar";
import { TONE_CLASSES } from "./tone";

function Stat({
  label,
  value,
  hint,
  tone = "green",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: keyof typeof TONE_CLASSES;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <p className={`mt-1 text-xl font-bold ${TONE_CLASSES[tone].text}`}>{value}</p>
      {hint ? <p className="mt-1 text-sm text-slate-600">{hint}</p> : null}
    </div>
  );
}

export function DashboardCards({ summary, prefs }: { summary: Summary } & L10nProps) {
  const { lang } = prefs;
  const savingsTone = summary.onTrack ? "green" : "red";
  const remainingTone = summary.remaining <= 0 ? "red" : summary.remaining < summary.savingsTarget ? "amber" : "green";

  return (
    <Card>
      <CardTitle hint={t(lang, "dash.hint")}>{t(lang, "dash.title")}</CardTitle>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Stat label={t(lang, "dash.totalSpent")} value={formatINR(summary.totalSpent)} tone="amber" />
        <Stat label={t(lang, "dash.remaining")} value={formatINR(summary.remaining)} tone={remainingTone} />
        <Stat
          label={t(lang, "dash.savings")}
          value={summary.onTrack ? t(lang, "dash.onTrack") : t(lang, "dash.shortBy", { amount: formatINR(summary.savingsShortfall) })}
          hint={t(lang, "dash.goal", { amount: formatINR(summary.savingsTarget) })}
          tone={savingsTone}
        />
        <Stat
          label={t(lang, "dash.daysLeft")}
          value={String(summary.daysLeft)}
          hint={t(lang, "dash.perDay", { amount: formatINR(Math.floor(summary.dailyAllowance)) })}
          tone="green"
        />
      </div>
      <div className="mt-4">
        <ProgressBar percent={summary.budgetUsedPercent} label={t(lang, "dash.pocketUsed")} />
        <p className="mt-1 text-sm text-slate-600">
          {t(lang, "dash.of", { spent: formatINR(summary.totalSpent), total: formatINR(summary.pocketMoney) })}
        </p>
      </div>
    </Card>
  );
}

import { formatINR } from "@/lib/money";
import type { Summary } from "@/lib/summary";
import { t } from "@/lib/i18n";
import type { L10nProps } from "./l10n";
import { ProgressBar } from "./ProgressBar";
import { Section, StatTile } from "./Section";

export function DashboardCards({ summary, prefs }: { summary: Summary } & L10nProps) {
  const { lang } = prefs;
  const savingsTone = summary.onTrack ? "green" : "red";
  const remainingTone = summary.remaining <= 0 ? "red" : summary.remaining < summary.savingsTarget ? "amber" : "green";

  return (
    <Section title={t(lang, "dash.title")} hint={t(lang, "dash.hint")} icon="wallet">
      {/* The four numbers a student checks first. */}
      <div className="grid grid-cols-2 gap-3">
        <StatTile
          label={t(lang, "dash.totalSpent")}
          value={formatINR(summary.totalSpent)}
          tone="amber"
          icon="chart"
        />
        <StatTile
          label={t(lang, "dash.remaining")}
          value={formatINR(summary.remaining)}
          tone={remainingTone}
          icon="wallet"
        />
        <StatTile
          label={t(lang, "dash.savings")}
          value={
            summary.onTrack
              ? t(lang, "dash.onTrack")
              : t(lang, "dash.shortBy", { amount: formatINR(summary.savingsShortfall) })
          }
          hint={t(lang, "dash.goal", { amount: formatINR(summary.savingsTarget) })}
          tone={savingsTone}
          icon="target"
        />
        <StatTile
          label={t(lang, "dash.daysLeft")}
          value={String(summary.daysLeft)}
          hint={t(lang, "dash.perDay", { amount: formatINR(Math.floor(summary.dailyAllowance)) })}
          tone="neutral"
          icon="calendar"
        />
      </div>
      <div className="mt-4">
        <ProgressBar percent={summary.budgetUsedPercent} label={t(lang, "dash.pocketUsed")} />
        <p className="mt-1 text-sm text-slate-600">
          {t(lang, "dash.of", { spent: formatINR(summary.totalSpent), total: formatINR(summary.pocketMoney) })}
        </p>
      </div>
    </Section>
  );
}

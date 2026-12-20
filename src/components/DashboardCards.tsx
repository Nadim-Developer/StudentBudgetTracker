import { formatINR } from "@/lib/money";
import type { Summary } from "@/lib/summary";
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

export function DashboardCards({ summary }: { summary: Summary }) {
  const savingsTone = summary.onTrack ? "green" : "red";
  const remainingTone = summary.remaining <= 0 ? "red" : summary.remaining < summary.savingsTarget ? "amber" : "green";

  return (
    <Card>
      <CardTitle hint="This month at a glance">Dashboard</CardTitle>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Stat label="Total spent" value={formatINR(summary.totalSpent)} tone="amber" />
        <Stat label="Remaining" value={formatINR(summary.remaining)} tone={remainingTone} />
        <Stat
          label="Savings target"
          value={summary.onTrack ? "On track" : `Short by ${formatINR(summary.savingsShortfall)}`}
          hint={`Goal ${formatINR(summary.savingsTarget)}`}
          tone={savingsTone}
        />
        <Stat
          label="Days left"
          value={String(summary.daysLeft)}
          hint={`Spend ${formatINR(Math.floor(summary.dailyAllowance))}/day`}
          tone="green"
        />
      </div>
      <div className="mt-4">
        <ProgressBar percent={summary.budgetUsedPercent} label="Pocket money used" />
        <p className="mt-1 text-sm text-slate-600">
          {formatINR(summary.totalSpent)} of {formatINR(summary.pocketMoney)}
        </p>
      </div>
    </Card>
  );
}

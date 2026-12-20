import type { Summary } from "@/lib/summary";
import type { Expense } from "@/lib/types";
import { forecastMonth } from "@/lib/forecast";
import { compareMonths, dailySpend } from "@/lib/insights";
import { buildReportCard } from "@/lib/reportCard";
import { formatINR } from "@/lib/money";
import { t } from "@/lib/i18n";
import type { L10nProps } from "./l10n";
import { Card, CardTitle } from "./Card";

const GRADE_STYLE = {
  A: "bg-emerald-600",
  B: "bg-emerald-500",
  C: "bg-amber-500",
  D: "bg-red-600",
} as const;

/** Calendar heatmap of the month: one cell per day, darker = more spent. */
function Heatmap({ expenses, lang }: { expenses: Expense[]; lang: "en" | "hi" }) {
  const days = dailySpend(expenses);
  const max = Math.max(1, ...days.map((d) => d.amount));
  return (
    <div>
      <p className="text-sm font-semibold">{t(lang, "smart.heatmap")}</p>
      <div className="mt-2 grid grid-cols-7 gap-1" role="img" aria-label={t(lang, "smart.heatmap")}>
        {days.map((d) => {
          const level = d.amount === 0 ? 0 : Math.max(1, Math.ceil((d.amount / max) * 4));
          const colors = ["#e2e8f0", "#a7f3d0", "#34d399", "#059669", "#065f46"];
          return (
            <span
              key={d.day}
              title={`${d.day}: ${formatINR(d.amount)}`}
              className="flex h-8 items-center justify-center rounded-md text-xs font-semibold"
              style={{ backgroundColor: colors[level], color: level >= 3 ? "#fff" : "#0f172a" }}
            >
              {d.day}
            </span>
          );
        })}
      </div>
      <p className="mt-1 text-xs text-slate-500">{t(lang, "smart.heatLegend")}</p>
    </div>
  );
}

export function SmartInsights({ summary, expenses, prefs }: { summary: Summary; expenses: Expense[] } & L10nProps) {
  const { lang } = prefs;
  const forecast = forecastMonth(summary);
  const compare = compareMonths(expenses);
  const report = buildReportCard(summary, forecast);

  return (
    <Card>
      <CardTitle hint={t(lang, "smart.hint")}>{t(lang, "smart.title")}</CardTitle>

      <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <p className="font-semibold">{t(lang, "smart.forecast")}</p>
        <p className="mt-1 text-[15px]">{t(lang, "smart.projectedSpend", { amount: formatINR(forecast.projectedSpend) })}</p>
        <p className="text-[15px]">{t(lang, "smart.projectedSaving", { amount: formatINR(forecast.projectedSavings) })}</p>
        <p className={`mt-1 text-sm font-semibold ${forecast.missesGoal ? "text-red-700" : "text-emerald-700"}`}>
          {forecast.missesGoal
            ? t(lang, "smart.missGoal", { amount: formatINR(forecast.shortfall) })
            : t(lang, "smart.meetGoal")}
        </p>
      </div>

      <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <p className="font-semibold">{t(lang, "smart.vsLastMonth", { month: compare.previousLabel })}</p>
        {compare.previousTotal === 0 ? (
          <p className="mt-1 text-sm text-slate-600">{t(lang, "smart.noLastMonth")}</p>
        ) : (
          <>
            <p className="mt-1 text-[15px]">
              {compare.delta >= 0
                ? t(lang, "smart.more", { amount: formatINR(compare.delta) })
                : t(lang, "smart.less", { amount: formatINR(Math.abs(compare.delta)) })}
              {compare.percentChange !== null ? ` (${compare.percentChange > 0 ? "+" : ""}${compare.percentChange}%)` : ""}
            </p>
            {compare.risers[0] ? (
              <p className="text-sm text-slate-600">
                {t(lang, "smart.riser", { category: compare.risers[0].category, amount: formatINR(compare.risers[0].delta) })}
              </p>
            ) : null}
          </>
        )}
      </div>

      <div className="mt-2 flex gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <span
          aria-hidden
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xl font-extrabold text-white ${GRADE_STYLE[report.letter]}`}
        >
          {report.letter}
        </span>
        <div>
          <p className="font-semibold">{t(lang, "smart.report")}</p>
          <p className="text-sm">{t(lang, "smart.score", { score: report.score, grade: report.letter })}</p>
          <p className="mt-1 text-sm text-slate-600">{report.lines[0]}</p>
        </div>
      </div>

      <div className="mt-3">
        <Heatmap expenses={expenses} lang={lang} />
      </div>
    </Card>
  );
}

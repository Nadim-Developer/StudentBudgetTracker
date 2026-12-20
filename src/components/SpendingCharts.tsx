"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Summary } from "@/lib/summary";
import { formatINR } from "@/lib/money";
import { t } from "@/lib/i18n";
import type { L10nProps } from "./l10n";
import { Card, CardTitle } from "./Card";

export const CATEGORY_COLORS: Record<string, string> = {
  Food: "#059669",
  Travel: "#0284c7",
  Entertainment: "#d97706",
  Subscriptions: "#7c3aed",
  Education: "#db2777",
  Other: "#64748b",
};

function tooltipMoney(value: unknown): string {
  return formatINR(Number(value) || 0);
}

export function SpendingCharts({ summary, prefs }: { summary: Summary } & L10nProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const pieData = summary.byCategory.filter((c) => c.amount > 0);
  const barData = summary.byWeek;

  return (
    <Card>
      <CardTitle hint={t(prefs.lang, "charts.hint")}>{t(prefs.lang, "charts.title")}</CardTitle>

      {summary.totalSpent === 0 ? (
        <p className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-slate-600">
          {t(prefs.lang, "charts.empty")}
        </p>
      ) : (
        <>
          <div className="mt-3 h-64 w-full" aria-label="Spending by category chart">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="amount"
                    nameKey="category"
                    innerRadius="52%"
                    outerRadius="80%"
                    paddingAngle={2}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category] ?? "#64748b"} />
                    ))}
                  </Pie>
                  <Tooltip formatter={tooltipMoney} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 13 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full animate-pulse rounded-xl bg-slate-100" />
            )}
          </div>

          <div className="mt-2 h-56 w-full" aria-label="Spending per week chart">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={13} />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                    width={48}
                    tickFormatter={(v: number) => (v >= 1000 ? `${v / 1000}k` : String(v))}
                  />
                  <Tooltip formatter={tooltipMoney} cursor={{ fill: "#f1f5f9" }} />
                  <Bar dataKey="amount" name="Spent" radius={[8, 8, 0, 0]} fill="#059669" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full animate-pulse rounded-xl bg-slate-100" />
            )}
          </div>
        </>
      )}
    </Card>
  );
}

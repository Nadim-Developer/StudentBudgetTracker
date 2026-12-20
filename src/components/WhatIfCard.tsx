"use client";

import { useState } from "react";
import type { Summary } from "@/lib/summary";
import { safeToSpendExtra, simulateExtraSpend } from "@/lib/whatif";
import { formatINR, parseMoney } from "@/lib/money";
import { t } from "@/lib/i18n";
import type { L10nProps } from "./l10n";
import { Card, CardTitle } from "./Card";

const VERDICT_STYLE = {
  Yes: "bg-emerald-100 text-emerald-900",
  Careful: "bg-amber-100 text-amber-900",
  No: "bg-red-100 text-red-900",
} as const;

export function WhatIfCard({ summary, prefs }: { summary: Summary } & L10nProps) {
  const { lang } = prefs;
  const [value, setValue] = useState("");
  const extra = parseMoney(value);
  const result = extra !== null ? simulateExtraSpend(summary, extra) : null;

  return (
    <Card>
      <CardTitle hint={t(lang, "whatif.hint")}>{t(lang, "whatif.title")}</CardTitle>
      <p className="mt-2 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
        {t(lang, "whatif.safe", { amount: formatINR(safeToSpendExtra(summary)) })}
      </p>
      <label className="mb-1 mt-3 block text-sm font-semibold" htmlFor="whatif-extra">
        {t(lang, "whatif.extra")}
      </label>
      <input
        id="whatif-extra"
        type="number"
        inputMode="numeric"
        min="0"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="800"
        className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2.5 text-base outline-none focus:border-emerald-600"
      />
      {result ? (
        <div aria-live="polite" className="mt-3 space-y-1">
          <span className={`inline-block rounded-full px-3 py-1 font-bold ${VERDICT_STYLE[result.verdict]}`}>
            {result.verdict === "Yes"
              ? t(lang, "afford.yes")
              : result.verdict === "Careful"
                ? t(lang, "afford.careful")
                : t(lang, "afford.no")}
          </span>
          <p className="text-[15px]">{t(lang, "whatif.leftAfter", { amount: formatINR(result.remaining) })}</p>
          {result.shortfall > 0 ? (
            <p className="text-sm text-red-700">{t(lang, "whatif.shortfall", { amount: formatINR(result.shortfall) })}</p>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}

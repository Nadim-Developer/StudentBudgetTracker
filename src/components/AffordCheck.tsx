"use client";

import { useState } from "react";
import type { Category } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { canAfford } from "@/lib/afford";
import { parseMoney, formatINR } from "@/lib/money";
import type { Summary } from "@/lib/summary";
import { t } from "@/lib/i18n";
import type { L10nProps } from "./l10n";
import { Card, CardTitle } from "./Card";

const VERDICT_STYLE = {
  Yes: "bg-emerald-100 text-emerald-900 border-emerald-300",
  Careful: "bg-amber-100 text-amber-900 border-amber-300",
  No: "bg-red-100 text-red-900 border-red-300",
} as const;

export function AffordCheck({
  summary,
  categoryLimits,
  prefs,
}: { summary: Summary; categoryLimits: Partial<Record<Category, number>> } & L10nProps) {
  const { lang } = prefs;
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<Category | "None">("None");
  const [checked, setChecked] = useState<{ amount: number; category: Category | "None" } | null>(null);

  const price = parseMoney(amount);
  const result = checked ? canAfford(checked.amount, checked.category, summary, categoryLimits) : null;
  const verdictLabel = result
    ? result.verdict === "Yes"
      ? t(lang, "afford.yes")
      : result.verdict === "Careful"
        ? t(lang, "afford.careful")
        : t(lang, "afford.no")
    : "";

  return (
    <Card>
      <CardTitle hint={t(lang, "afford.hint")}>{t(lang, "afford.title")}</CardTitle>
      <form
        className="mt-3 space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (price !== null && price > 0) setChecked({ amount: price, category });
        }}
      >
        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-700" htmlFor="afford-amount">
            {t(lang, "afford.amount")}
          </label>
          <input
            id="afford-amount"
            type="number"
            inputMode="decimal"
            min="1"
            step="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2.5 text-base outline-none focus:border-emerald-600"
            placeholder="500"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-700" htmlFor="afford-category">
            {t(lang, "afford.category")}
          </label>
          <select
            id="afford-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as Category | "None")}
            className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2.5 text-base outline-none focus:border-emerald-600"
          >
            <option value="None">{t(lang, "afford.none")}</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={price === null || price <= 0}
          className="w-full rounded-xl bg-emerald-700 px-4 py-3 font-bold text-white active:bg-emerald-800 disabled:opacity-50"
        >
          {t(lang, "afford.check")}
        </button>
      </form>

      {result ? (
        <div aria-live="polite" className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className={`inline-block rounded-full border px-3 py-1 font-bold ${VERDICT_STYLE[result.verdict]}`}>
            {verdictLabel}
          </p>
          <p className="mt-2 text-[15px]">{result.suggestion}</p>
          <p className="mt-1 text-sm text-slate-600">
            {t(lang, "afford.leftAfter", { amount: formatINR(result.remainingAfter) })}
          </p>
          {result.savingsImpact > 0 ? (
            <p className="text-sm text-slate-600">
              {t(lang, "afford.savingsImpact", { amount: formatINR(result.savingsImpact) })}
            </p>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}

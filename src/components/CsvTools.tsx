"use client";

import { useRef, useState } from "react";
import type { Expense } from "@/lib/types";
import { csvToExpenses, expensesToCsv } from "@/lib/csv";
import { t } from "@/lib/i18n";
import type { L10nProps } from "./l10n";

export function CsvTools({
  expenses,
  prefs,
  onImport,
}: {
  expenses: Expense[];
  onImport: (imported: Expense[], errors: string[]) => void;
} & L10nProps) {
  const { lang } = prefs;
  const fileRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<string[]>([]);

  const exportCsv = () => {
    const csv = expensesToCsv(expenses);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "student-budget-coach.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const importCsv = async (file: File) => {
    const text = await file.text();
    const result = csvToExpenses(text);
    setErrors(result.errors.slice(0, 5));
    onImport(result.expenses, result.errors);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={exportCsv}
        disabled={expenses.length === 0}
        className="w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3 font-semibold active:bg-slate-50 disabled:opacity-50"
      >
        {t(lang, "setup.exportCsv")}
      </button>
      <label className="block">
        <span className="sr-only">{t(lang, "setup.importCsv")}</span>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void importCsv(file);
          }}
          className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-3 text-base file:mr-3 file:rounded-lg file:border-0 file:bg-slate-800 file:px-3 file:py-2 file:font-semibold file:text-white"
        />
        <span className="mt-1 block text-sm text-slate-600">{t(lang, "setup.importCsv")} (date,category,amount,note)</span>
      </label>
      {errors.length > 0 ? (
        <ul role="alert" className="rounded-lg bg-red-50 p-2 text-sm text-red-700">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

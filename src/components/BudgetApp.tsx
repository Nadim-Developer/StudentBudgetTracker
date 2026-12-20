"use client";

import { useMemo, useState } from "react";
import type { AppData, Category, Expense, Settings } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { formatINR, parseMoney } from "@/lib/money";
import { isValidISODate, formatDate, daysLeftInMonth, todayISO } from "@/lib/dates";
import { makeId } from "@/lib/storage";
import { summarize } from "@/lib/summary";
import { buildAlerts } from "@/lib/alerts";
import { buildTips } from "@/lib/tips";
import { buildSavingsPlan } from "@/lib/plan";
import { sampleData } from "@/lib/sample";
import { AlertsBanner } from "./AlertsBanner";
import { CoachTips } from "./CoachTips";
import { DashboardCards } from "./DashboardCards";
import { SavingsPlanView } from "./SavingsPlanView";
import { SpendingCharts } from "./SpendingCharts";
import { AiCoach } from "./AiCoach";

type Tab = "home" | "expenses" | "settings";

const inputClass =
  "w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2.5 text-base outline-none focus:border-emerald-600";
const labelClass = "mb-1 block text-sm font-semibold text-slate-700";
const buttonPrimary =
  "w-full rounded-xl bg-emerald-700 px-4 py-3 text-base font-bold text-white active:bg-emerald-800 disabled:opacity-50";
const buttonSecondary =
  "w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-base font-semibold text-slate-800 active:bg-slate-50";

interface Props {
  initial: AppData;
  storageOk: boolean;
  onChange: (data: AppData) => void;
  onReset: () => void;
}

export function BudgetApp({ initial, storageOk, onChange, onReset }: Props) {
  const [data, setData] = useState<AppData>(initial);
  const [tab, setTab] = useState<Tab>("home");
  const [planOpen, setPlanOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ amount: string; category: Category; note: string; date: string }>({
    amount: "",
    category: "Food",
    note: "",
    date: todayISO(),
  });
  const [formError, setFormError] = useState<string | null>(null);

  const update = (next: AppData) => {
    setData(next);
    onChange(next);
  };

  const flash = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  };

  const summary = useMemo(() => summarize(data), [data]);
  const alerts = useMemo(() => buildAlerts(summary, data.settings.categoryLimits), [summary, data.settings.categoryLimits]);
  const tips = useMemo(() => buildTips(summary), [summary]);
  const plan = useMemo(() => buildSavingsPlan(summary, data.settings.savingsTarget), [summary, data.settings.savingsTarget]);

  const updateSettings = (patch: Partial<Settings>) => {
    update({ ...data, settings: { ...data.settings, ...patch } });
  };

  const updateLimit = (category: Category, value: string) => {
    const limits = { ...data.settings.categoryLimits };
    const parsed = parseMoney(value);
    if (value.trim() === "" || parsed === null || parsed === 0) {
      delete limits[category];
    } else {
      limits[category] = parsed;
    }
    updateSettings({ categoryLimits: limits });
  };

  const addExpense = (event: React.FormEvent) => {
    event.preventDefault();
    const amount = parseMoney(draft.amount);
    if (amount === null || amount <= 0) {
      setFormError("Enter an amount greater than 0.");
      return;
    }
    if (!isValidISODate(draft.date)) {
      setFormError("Pick a valid date.");
      return;
    }
    const expense: Expense = {
      id: makeId(),
      amount,
      category: draft.category,
      note: draft.note.trim().slice(0, 120),
      date: draft.date,
    };
    update({ ...data, expenses: [expense, ...data.expenses] });
    setDraft({ amount: "", category: draft.category, note: "", date: draft.date });
    setFormError(null);
    flash("Expense added");
  };

  const deleteExpense = (id: string) => {
    update({ ...data, expenses: data.expenses.filter((e) => e.id !== id) });
    flash("Expense deleted");
  };

  const loadSample = () => {
    const sample = sampleData();
    update(sample);
    setPlanOpen(false);
    setTab("home");
    flash("Sample data loaded");
  };

  const resetAll = () => {
    setData({ settings: { pocketMoney: 0, savingsTarget: 0, categoryLimits: {} }, expenses: [] });
    setConfirmReset(false);
    setPlanOpen(false);
    setTab("home");
    onReset();
    flash("All data reset");
  };

  const sortedExpenses = [...data.expenses].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 pb-28 pt-5">
      <header className="mb-4">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Student Budget Coach</p>
        <h1 className="mt-1 text-2xl font-extrabold leading-tight">Your pocket money, planned.</h1>
        <p className="mt-1 text-[15px] text-slate-600">
          {formatINR(summary.pocketMoney)} this month · {daysLeftInMonth()} days left
        </p>
      </header>

      {!storageOk ? (
        <p className="mb-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Your browser is blocking storage, so changes will disappear when you close this page.
        </p>
      ) : null}

      <main className="flex-1 space-y-4">
        {tab === "home" ? (
          <>
            <AlertsBanner alerts={alerts} />
            <DashboardCards summary={summary} />
            <SpendingCharts summary={summary} />
            <CoachTips tips={tips} source="rules" onAskPlan={() => setPlanOpen(true)} />
            <AiCoach summary={summary} ruleTips={tips} />
            {planOpen ? <SavingsPlanView plan={plan} /> : null}
            {data.expenses.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-5 text-center">
                <p className="text-lg font-bold">Nothing here yet</p>
                <p className="mt-1 text-[15px] text-slate-600">
                  Set your pocket money, add an expense, or load sample data to explore instantly.
                </p>
                <div className="mt-3 flex flex-col gap-2">
                  <button type="button" onClick={() => setTab("settings")} className={buttonPrimary}>
                    Set my pocket money
                  </button>
                  <button type="button" onClick={loadSample} className={buttonSecondary}>
                    Load sample data
                  </button>
                </div>
              </div>
            ) : null}
          </>
        ) : null}

        {tab === "expenses" ? (
          <>
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="text-lg font-bold">Add expense</h2>
              <form onSubmit={addExpense} className="mt-3 space-y-3" noValidate>
                <div>
                  <label className={labelClass} htmlFor="amount">
                    Amount (Rs)
                  </label>
                  <input
                    id="amount"
                    inputMode="decimal"
                    type="number"
                    min="1"
                    step="1"
                    placeholder="e.g. 150"
                    value={draft.amount}
                    onChange={(e) => setDraft({ ...draft, amount: e.target.value })}
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="category">
                    Category
                  </label>
                  <select
                    id="category"
                    value={draft.category}
                    onChange={(e) => setDraft({ ...draft, category: e.target.value as Category })}
                    className={inputClass}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass} htmlFor="note">
                    Note <span className="font-normal text-slate-500">(optional)</span>
                  </label>
                  <input
                    id="note"
                    type="text"
                    maxLength={120}
                    placeholder="e.g. Canteen lunch"
                    value={draft.note}
                    onChange={(e) => setDraft({ ...draft, note: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="date">
                    Date
                  </label>
                  <input
                    id="date"
                    type="date"
                    value={draft.date}
                    onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                    className={inputClass}
                    required
                  />
                </div>
                {formError ? (
                  <p role="alert" className="rounded-lg bg-red-50 p-2 text-sm font-medium text-red-700">
                    {formError}
                  </p>
                ) : null}
                <button type="submit" className={buttonPrimary}>
                  Add expense
                </button>
              </form>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-baseline justify-between">
                <h2 className="text-lg font-bold">Expenses</h2>
                <span className="text-sm text-slate-600">{data.expenses.length} logged</span>
              </div>
              {sortedExpenses.length === 0 ? (
                <p className="mt-2 rounded-xl border border-dashed border-slate-300 p-4 text-center text-slate-600">
                  No expenses yet. Add your first one above, or load sample data from the Home tab.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-slate-100">
                  {sortedExpenses.map((expense) => (
                    <li key={expense.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">
                          {expense.category}
                          {expense.note ? <span className="font-normal text-slate-600"> · {expense.note}</span> : null}
                        </p>
                        <p className="text-sm text-slate-500">{formatDate(expense.date)}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-bold">{formatINR(expense.amount)}</span>
                        <button
                          type="button"
                          onClick={() => deleteExpense(expense.id)}
                          aria-label={`Delete ${expense.category} expense of ${formatINR(expense.amount)}`}
                          className="flex h-12 w-12 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-lg text-red-700 active:bg-red-100"
                        >
                          ✕
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        ) : null}

        {tab === "settings" ? (
          <>
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="text-lg font-bold">Setup</h2>
              <p className="text-sm text-slate-600">Saved on this device only. No account needed.</p>
              <div className="mt-3 space-y-3">
                <div>
                  <label className={labelClass} htmlFor="pocket">
                    Monthly pocket money (Rs)
                  </label>
                  <input
                    id="pocket"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    value={data.settings.pocketMoney || ""}
                    placeholder="3000"
                    onChange={(e) => updateSettings({ pocketMoney: parseMoney(e.target.value) ?? 0 })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="target">
                    Savings target (Rs)
                  </label>
                  <input
                    id="target"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    value={data.settings.savingsTarget || ""}
                    placeholder="500"
                    onChange={(e) => updateSettings({ savingsTarget: parseMoney(e.target.value) ?? 0 })}
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="text-lg font-bold">Spending limit per category</h2>
              <p className="text-sm text-slate-600">Optional. Leave blank for no limit.</p>
              <div className="mt-3 space-y-3">
                {CATEGORIES.map((category) => {
                  const spent = summary.byCategory.find((c) => c.category === category)?.amount ?? 0;
                  return (
                    <div key={category}>
                      <label className={labelClass} htmlFor={`limit-${category}`}>
                        {category} <span className="font-normal text-slate-500">· spent {formatINR(spent)}</span>
                      </label>
                      <input
                        id={`limit-${category}`}
                        type="number"
                        inputMode="numeric"
                        min="0"
                        placeholder="No limit"
                        value={data.settings.categoryLimits[category] ?? ""}
                        onChange={(e) => updateLimit(category, e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="text-lg font-bold">Data</h2>
              <div className="mt-3 space-y-2">
                <button type="button" onClick={loadSample} className={buttonSecondary}>
                  Load sample data (15 expenses)
                </button>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="w-full rounded-xl border-2 border-red-300 bg-red-50 px-4 py-3 font-semibold text-red-800 active:bg-red-100"
                  >
                    Reset all data
                  </button>
                ) : (
                  <div className="rounded-xl border-2 border-red-300 bg-red-50 p-3">
                    <p className="font-semibold text-red-900">Delete all expenses and settings?</p>
                    <p className="mt-1 text-sm text-red-800">This cannot be undone.</p>
                    <div className="mt-3 flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={resetAll}
                        className="w-full rounded-xl bg-red-700 px-4 py-3 font-bold text-white active:bg-red-800"
                      >
                        Yes, reset everything
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3 font-semibold active:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </>
        ) : null}
      </main>

      <footer className="mt-6 text-center text-sm text-slate-500">
        Demo uses made-up data. Not financial advice.
      </footer>

      <nav
        aria-label="Main tabs"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 backdrop-blur"
      >
        <div className="mx-auto flex w-full max-w-xl">
          {(
            [
              { id: "home", label: "Home", icon: "⌂" },
              { id: "expenses", label: "Expenses", icon: "₹" },
              { id: "settings", label: "Setup", icon: "⚙" },
            ] as { id: Tab; label: string; icon: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={tab === item.id ? "page" : undefined}
              onClick={() => setTab(item.id)}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-2.5 text-sm font-semibold ${
                tab === item.id ? "text-emerald-700" : "text-slate-500"
              }`}
            >
              <span aria-hidden className="text-xl leading-none">
                {item.icon}
              </span>
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {toast ? (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-30 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-lg"
        >
          {toast}
        </div>
      ) : null}
    </div>
  );
}

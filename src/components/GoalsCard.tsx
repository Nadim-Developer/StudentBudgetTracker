"use client";

import { useState } from "react";
import type { SavingsGoal } from "@/lib/types";
import { addToGoal, createGoal, goalProgress } from "@/lib/goals";
import { formatINR, parseMoney } from "@/lib/money";
import { t } from "@/lib/i18n";
import type { L10nProps } from "./l10n";
import { Card, CardTitle } from "./Card";

const inputClass =
  "w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2.5 text-base outline-none focus:border-emerald-600";

export function GoalsCard({
  goals,
  monthlyTarget,
  prefs,
  onChange,
}: { goals: SavingsGoal[]; monthlyTarget: number; onChange: (goals: SavingsGoal[]) => void } & L10nProps) {
  const { lang } = prefs;
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [depositFor, setDepositFor] = useState<string | null>(null);
  const [deposit, setDeposit] = useState("");

  const addGoal = (event: React.FormEvent) => {
    event.preventDefault();
    const parsedTarget = parseMoney(target);
    if (parsedTarget === null) return;
    const goal = createGoal(name, parsedTarget);
    if (!goal) return;
    onChange([...goals, goal]);
    setName("");
    setTarget("");
  };

  const depositMoney = (goal: SavingsGoal) => {
    const amount = parseMoney(deposit);
    if (amount === null || amount <= 0) return;
    onChange(goals.map((g) => (g.id === goal.id ? addToGoal(g, amount) : g)));
    setDeposit("");
    setDepositFor(null);
  };

  return (
    <Card>
      <CardTitle hint={t(lang, "goals.hint")}>{t(lang, "goals.title")}</CardTitle>

      {goals.length === 0 ? (
        <p className="mt-2 text-sm text-slate-600">{t(lang, "goals.empty")}</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {goals.map((goal) => {
            const progress = goalProgress(goal, monthlyTarget);
            return (
              <li key={goal.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{goal.name}</p>
                    <p className="text-sm text-slate-600">
                      {formatINR(goal.saved)} / {formatINR(goal.target)}
                      {progress.reached ? ` · ${t(lang, "goals.reached")}` : ` · ${t(lang, "goals.left", { amount: formatINR(progress.left) })}`}
                    </p>
                    {!progress.reached && progress.monthsToGo ? (
                      <p className="text-xs text-slate-500">{t(lang, "goals.months", { months: progress.monthsToGo })}</p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => onChange(goals.filter((g) => g.id !== goal.id))}
                    aria-label={t(lang, "goals.delete", { name: goal.name })}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-700"
                  >
                    ✕
                  </button>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-emerald-600" style={{ width: `${progress.percent}%` }} />
                </div>
                {depositFor === goal.id ? (
                  <div className="mt-2 flex gap-2">
                    <input
                      type="number"
                      inputMode="numeric"
                      min="1"
                      value={deposit}
                      onChange={(e) => setDeposit(e.target.value)}
                      aria-label={t(lang, "goals.addMoney")}
                      className={inputClass}
                      placeholder="200"
                    />
                    <button
                      type="button"
                      onClick={() => depositMoney(goal)}
                      className="shrink-0 rounded-xl bg-emerald-700 px-4 font-bold text-white"
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDepositFor(goal.id)}
                    disabled={progress.reached}
                    className="mt-2 w-full rounded-xl border-2 border-emerald-700 px-3 py-2 text-sm font-semibold text-emerald-800 disabled:opacity-40"
                  >
                    {t(lang, "goals.addMoney")}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <form onSubmit={addGoal} className="mt-3 grid grid-cols-2 gap-2">
        <div className="col-span-2 sm:col-span-1">
          <label className="mb-1 block text-sm font-semibold" htmlFor="goal-name">
            {t(lang, "goals.name")}
          </label>
          <input id="goal-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className={inputClass} />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <label className="mb-1 block text-sm font-semibold" htmlFor="goal-target">
            {t(lang, "goals.target")}
          </label>
          <input
            id="goal-target"
            type="number"
            inputMode="numeric"
            min="1"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className={inputClass}
          />
        </div>
        <button
          type="submit"
          disabled={!name.trim() || parseMoney(target) === null}
          className="col-span-2 rounded-xl bg-emerald-700 px-4 py-3 font-bold text-white disabled:opacity-50"
        >
          {t(lang, "goals.add")}
        </button>
      </form>
    </Card>
  );
}

"use client";

import { useMemo, useState } from "react";
import type { AppData, Category, Expense, SavingsGoal, Settings } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { formatINR, parseMoney } from "@/lib/money";
import { isValidISODate, formatDate, daysLeftInMonth, todayISO } from "@/lib/dates";
import { makeId } from "@/lib/storage";
import { summarize } from "@/lib/summary";
import { buildAlerts } from "@/lib/alerts";
import { buildWeeklyAlerts } from "@/lib/weeklyAlerts";
import { buildTips } from "@/lib/tips";
import { buildSavingsPlan } from "@/lib/plan";
import { computeStreak } from "@/lib/streaks";
import { sampleData } from "@/lib/sample";
import { categoryLabel, t } from "@/lib/i18n";
import { applyPreferences, savePreferences, type Preferences } from "@/lib/prefs";
import { AlertsBanner } from "./AlertsBanner";
import { CoachTips } from "./CoachTips";
import { DashboardCards } from "./DashboardCards";
import { SavingsPlanView } from "./SavingsPlanView";
import { SpendingCharts } from "./SpendingCharts";
import { AiCoach } from "./AiCoach";
import { AffordCheck } from "./AffordCheck";
import { SmsPaste, type SmsDraft } from "./SmsPaste";
import { StreakCard } from "./StreakCard";
import { CsvTools } from "./CsvTools";
import { Onboarding } from "./Onboarding";
import { DisplaySettings } from "./DisplaySettings";
import { AboutContent } from "./AboutContent";
import { SmartInsights } from "./SmartInsights";
import { GoalsCard } from "./GoalsCard";
import { WhatIfCard } from "./WhatIfCard";
import { SubscriptionAudit } from "./SubscriptionAudit";
import { TemplatePicker } from "./TemplatePicker";
import { BackupTools } from "./BackupTools";
import { Icon, type IconName } from "./Icon";
import { Logo } from "./Logo";

type Tab = "home" | "expenses" | "settings" | "about";

const inputClass =
  "w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2.5 text-base outline-none focus:border-emerald-600";
const labelClass = "mb-1 block text-sm font-semibold text-slate-700";
const buttonPrimary =
  "w-full rounded-xl bg-emerald-700 px-4 py-3 text-base font-bold text-white active:bg-emerald-800 disabled:opacity-50";
const buttonSecondary =
  "w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-base font-semibold text-slate-800 active:bg-slate-50";

const ONBOARDING_KEY = "student-budget-coach:onboarded";

interface Props {
  initial: AppData;
  storageOk: boolean;
  initialPrefs: Preferences;
  onChange: (data: AppData) => void;
  onReset: () => void;
}

interface Draft {
  amount: string;
  category: Category;
  note: string;
  date: string;
}

export function BudgetApp({ initial, storageOk, initialPrefs, onChange, onReset }: Props) {
  const [data, setData] = useState<AppData>(initial);
  const [prefs, setPrefs] = useState<Preferences>(initialPrefs);
  const [tab, setTab] = useState<Tab>("home");
  const [planOpen, setPlanOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem(ONBOARDING_KEY) !== "1";
    } catch {
      return true;
    }
  });
  const [draft, setDraft] = useState<Draft>({ amount: "", category: "Food", note: "", date: todayISO() });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState<Category | "All">("All");
  const [undoItem, setUndoItem] = useState<Expense | null>(null);

  const lang = prefs.lang;

  const changePrefs = (next: Preferences) => {
    setPrefs(next);
    savePreferences(next);
    applyPreferences(next);
  };

  const dismissOnboarding = () => {
    setShowOnboarding(false);
    try {
      window.localStorage.setItem(ONBOARDING_KEY, "1");
    } catch {
      // Not persisted; it will show again next visit.
    }
  };

  const update = (next: AppData) => {
    setData(next);
    onChange(next);
  };

  const flash = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  };

  const summary = useMemo(() => summarize(data), [data]);
  const alerts = useMemo(
    () => [
      ...buildAlerts(summary, data.settings.categoryLimits),
      ...buildWeeklyAlerts(summary, data.settings.weeklyLimits ?? {}),
    ],
    [summary, data.settings.categoryLimits, data.settings.weeklyLimits],
  );
  const tips = useMemo(() => buildTips(summary), [summary]);
  const plan = useMemo(() => buildSavingsPlan(summary, data.settings.savingsTarget), [summary, data.settings.savingsTarget]);
  const streak = useMemo(
    () => computeStreak(summary.expensesThisMonth, data.settings.pocketMoney, data.settings.savingsTarget, summary.remaining),
    [summary, data.settings.pocketMoney, data.settings.savingsTarget],
  );

  const quickAdds = useMemo(() => {
    const seen = new Set<string>();
    const items: { label: string; expense: Expense }[] = [];
    for (const expense of [...data.expenses].sort((a, b) => (a.date < b.date ? 1 : -1))) {
      const key = `${expense.category}|${expense.note}|${expense.amount}`;
      if (seen.has(key)) continue;
      seen.add(key);
      items.push({ label: `${expense.category} · ${formatINR(expense.amount)}`, expense });
      if (items.length === 4) break;
    }
    return items;
  }, [data.expenses]);

  const filteredExpenses = useMemo(() => {
    const query = search.trim().toLowerCase();
    return [...data.expenses]
      .filter((e) => (filterCategory === "All" ? true : e.category === filterCategory))
      .filter((e) => !query || e.note.toLowerCase().includes(query) || e.category.toLowerCase().includes(query))
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  }, [data.expenses, search, filterCategory]);

  const updateSettings = (patch: Partial<Settings>) => {
    update({ ...data, settings: { ...data.settings, ...patch } });
  };

  const updateLimit = (kind: "categoryLimits" | "weeklyLimits", category: Category, value: string) => {
    const limits = { ...(data.settings[kind] ?? {}) };
    const parsed = parseMoney(value);
    if (value.trim() === "" || parsed === null || parsed === 0) {
      delete limits[category];
    } else {
      limits[category] = parsed;
    }
    updateSettings({ [kind]: limits } as Partial<Settings>);
  };

  const addExpense = (expense: Expense) => {
    update({ ...data, expenses: [expense, ...data.expenses] });
  };

  const submitForm = (event: React.FormEvent) => {
    event.preventDefault();
    const amount = parseMoney(draft.amount);
    if (amount === null || amount <= 0) {
      setFormError(t(lang, "form.amountError"));
      return;
    }
    if (!isValidISODate(draft.date)) {
      setFormError(t(lang, "form.dateError"));
      return;
    }
    const expense: Expense = {
      id: editingId ?? makeId(),
      amount,
      category: draft.category,
      note: draft.note.trim().slice(0, 120),
      date: draft.date,
    };
    if (editingId) {
      update({ ...data, expenses: data.expenses.map((e) => (e.id === editingId ? expense : e)) });
      flash(t(lang, "toast.updated"));
    } else {
      addExpense(expense);
      flash(t(lang, "toast.expenseAdded"));
    }
    setDraft({ amount: "", category: draft.category, note: "", date: draft.date });
    setEditingId(null);
    setFormError(null);
  };

  const startEdit = (expense: Expense) => {
    setEditingId(expense.id);
    setDraft({ amount: String(expense.amount), category: expense.category, note: expense.note, date: expense.date });
    setTab("expenses");
    setFormError(null);
  };

  const addFromSms = (sms: SmsDraft) => {
    addExpense({
      id: makeId(),
      amount: sms.amount,
      category: sms.category,
      note: sms.merchant.slice(0, 120),
      date: sms.date,
    });
    flash(t(lang, "toast.smsAdded"));
  };

  const deleteExpense = (id: string) => {
    const removed = data.expenses.find((e) => e.id === id) ?? null;
    update({ ...data, expenses: data.expenses.filter((e) => e.id !== id) });
    setUndoItem(removed);
    flash(t(lang, "toast.expenseDeleted"));
  };

  const undoDelete = () => {
    if (!undoItem) return;
    update({ ...data, expenses: [undoItem, ...data.expenses] });
    setUndoItem(null);
    flash(t(lang, "toast.expenseAdded"));
  };

  const loadSample = () => {
    update(sampleData());
    setPlanOpen(false);
    setTab("home");
    flash(t(lang, "toast.sampleLoaded"));
  };

  const resetAll = () => {
    setData({
      settings: { pocketMoney: 0, savingsTarget: 0, categoryLimits: {}, weeklyLimits: {}, goals: [] },
      expenses: [],
    });
    setConfirmReset(false);
    setPlanOpen(false);
    setTab("home");
    onReset();
    flash(t(lang, "toast.reset"));
  };

  const importCsv = (imported: Expense[], errors: string[]) => {
    if (imported.length > 0) {
      update({ ...data, expenses: [...imported, ...data.expenses] });
      flash(t(lang, "toast.csvImported", { count: imported.length }));
    }
    if (errors.length > 0) {
      window.setTimeout(() => flash(t(lang, "toast.csvErrors", { count: errors.length })), imported.length > 0 ? 2300 : 0);
    }
  };

  const setGoals = (goals: SavingsGoal[]) => updateSettings({ goals });

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-4 pb-28 pt-5 md:px-8 md:pb-10">
      <header className="mb-4 flex flex-col gap-3 md:mb-6 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <Logo
            size={48}
            withText
            subtitle={t(lang, "subtitle", { money: formatINR(summary.pocketMoney), days: daysLeftInMonth() })}
          />
          <h1 className="mt-3 text-xl font-bold leading-tight text-slate-700 md:text-2xl">{t(lang, "tagline")}</h1>
        </div>
        <p className="hidden shrink-0 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 md:flex">
          <Icon name="calendar" size={16} />
          {new Date().toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", {
            weekday: "short",
            day: "numeric",
            month: "short",
          })}
        </p>
      </header>

      {!storageOk ? (
        <p className="mb-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          {t(lang, "setup.storageWarning")}
        </p>
      ) : null}

      {/* Mobile/tablet: single stacked column. Desktop: masonry-style columns so
          cards pack tightly with a uniform gap and no empty holes under short cards. */}
      <main className="flex-1 space-y-4 lg:columns-2 lg:gap-4 lg:space-y-0 [&>*]:break-inside-avoid [&>*]:mb-4 lg:[&>*:last-child]:mb-0">
        {tab === "home" ? (
          <>
            {/* Hierarchy: status first, then insights, then tools, then secondary. */}
            <AlertsBanner alerts={alerts} lang={lang} />
            <DashboardCards summary={summary} prefs={prefs} />
            <SmartInsights summary={summary} expenses={data.expenses} prefs={prefs} />
            <StreakCard result={streak} prefs={prefs} />
            <SpendingCharts summary={summary} prefs={prefs} />
            <CoachTips tips={tips} source="rules" prefs={prefs} onAskPlan={() => setPlanOpen(true)} />
            {planOpen ? <SavingsPlanView plan={plan} prefs={prefs} /> : null}
            <GoalsCard
              goals={data.settings.goals}
              monthlyTarget={data.settings.savingsTarget}
              prefs={prefs}
              onChange={setGoals}
            />
            <AffordCheck summary={summary} categoryLimits={data.settings.categoryLimits} prefs={prefs} />
            <WhatIfCard summary={summary} prefs={prefs} />
            <AiCoach summary={summary} categoryLimits={data.settings.categoryLimits} prefs={prefs} />
            <SubscriptionAudit expenses={data.expenses} prefs={prefs} />
            {data.expenses.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-5 text-center">
                <p className="text-lg font-bold">{t(lang, "empty.title")}</p>
                <p className="mt-1 text-[15px] text-slate-600">{t(lang, "empty.hint")}</p>
                <div className="mt-3 flex flex-col gap-2">
                  <button type="button" onClick={() => setTab("settings")} className={buttonPrimary}>
                    {t(lang, "empty.setup")}
                  </button>
                  <button type="button" onClick={loadSample} className={buttonSecondary}>
                    {t(lang, "empty.sample")}
                  </button>
                </div>
              </div>
            ) : null}
          </>
        ) : null}

        {tab === "expenses" ? (
          <>
            {quickAdds.length > 0 ? (
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <h2 className="text-sm font-bold uppercase tracking-wide text-slate-600">{t(lang, "smart.quickAdd")}</h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {quickAdds.map(({ label, expense }) => (
                    <button
                      key={`${expense.category}-${expense.note}-${expense.amount}`}
                      type="button"
                      onClick={() => {
                        addExpense({ ...expense, id: makeId(), date: todayISO() });
                        flash(t(lang, "toast.expenseAdded"));
                      }}
                      className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-900 active:bg-emerald-100"
                    >
                      + {label}
                    </button>
                  ))}
                </div>
              </section>
            ) : null}

            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="text-lg font-bold">
                {editingId ? t(lang, "search.editing") : t(lang, "form.addExpense")}
              </h2>
              <form onSubmit={submitForm} className="mt-3 space-y-3" noValidate>
                <div>
                  <label className={labelClass} htmlFor="amount">
                    {t(lang, "form.amount")}
                  </label>
                  <input
                    id="amount"
                    inputMode="decimal"
                    type="number"
                    min="1"
                    step="1"
                    placeholder="150"
                    value={draft.amount}
                    onChange={(e) => setDraft({ ...draft, amount: e.target.value })}
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="category">
                    {t(lang, "form.category")}
                  </label>
                  <select
                    id="category"
                    value={draft.category}
                    onChange={(e) => setDraft({ ...draft, category: e.target.value as Category })}
                    className={inputClass}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {categoryLabel(c, lang)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass} htmlFor="note">
                    {t(lang, "form.note")} <span className="font-normal text-slate-500">{t(lang, "form.optional")}</span>
                  </label>
                  <input
                    id="note"
                    type="text"
                    maxLength={120}
                    placeholder="Canteen lunch"
                    value={draft.note}
                    onChange={(e) => setDraft({ ...draft, note: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="date">
                    {t(lang, "form.date")}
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
                  {editingId ? t(lang, "search.update") : t(lang, "form.save")}
                </button>
                {editingId ? (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setDraft({ amount: "", category: "Food", note: "", date: todayISO() });
                    }}
                    className={buttonSecondary}
                  >
                    {t(lang, "search.cancel")}
                  </button>
                ) : null}
              </form>
            </section>

            <SmsPaste prefs={prefs} onAdd={addFromSms} />

            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-baseline justify-between">
                <h2 className="text-lg font-bold">{t(lang, "list.title")}</h2>
                <span className="text-sm text-slate-600">{t(lang, "list.logged", { count: data.expenses.length })}</span>
              </div>

              <div className="mt-3 space-y-2">
                <label className="sr-only" htmlFor="search">
                  {t(lang, "search.expenses")}
                </label>
                <input
                  id="search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t(lang, "search.placeholder")}
                  className={inputClass}
                />
                <label className="sr-only" htmlFor="filter">
                  {t(lang, "search.filter")}
                </label>
                <select
                  id="filter"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value as Category | "All")}
                  className={inputClass}
                >
                  <option value="All">{t(lang, "search.all")}</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {categoryLabel(c, lang)}
                    </option>
                  ))}
                </select>
              </div>

              {undoItem ? (
                <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-slate-800 p-3 text-white">
                  <p className="text-sm">
                    {undoItem.category} · {formatINR(undoItem.amount)}
                  </p>
                  <button type="button" onClick={undoDelete} className="rounded-lg bg-white px-3 py-2 text-sm font-bold text-slate-900">
                    {t(lang, "search.undo")}
                  </button>
                </div>
              ) : null}

              {filteredExpenses.length === 0 ? (
                <p className="mt-2 rounded-xl border border-dashed border-slate-300 p-4 text-center text-slate-600">
                  {data.expenses.length === 0 ? t(lang, "list.empty") : t(lang, "search.none")}
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-slate-100">
                  {filteredExpenses.map((expense) => (
                    <li key={expense.id} className="flex items-center justify-between gap-2 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">
                          {categoryLabel(expense.category, lang)}
                          {expense.note ? <span className="font-normal text-slate-600"> · {expense.note}</span> : null}
                        </p>
                        <p className="text-sm text-slate-500">{formatDate(expense.date)}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="font-bold">{formatINR(expense.amount)}</span>
                        <button
                          type="button"
                          onClick={() => startEdit(expense)}
                          aria-label={t(lang, "search.edit", {
                            category: categoryLabel(expense.category, lang),
                            amount: formatINR(expense.amount),
                          })}
                          className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100"
                        >
                          <Icon name="pencil" size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteExpense(expense.id)}
                          aria-label={t(lang, "list.delete", {
                            category: categoryLabel(expense.category, lang),
                            amount: formatINR(expense.amount),
                          })}
                          className="flex h-12 w-12 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-700 transition-colors hover:bg-red-100"
                        >
                          <Icon name="trash" size={18} />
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
              <h2 className="text-lg font-bold">{t(lang, "setup.title")}</h2>
              <p className="text-sm text-slate-600">{t(lang, "setup.hint")}</p>
              <div className="mt-3 space-y-3">
                <div>
                  <label className={labelClass} htmlFor="pocket">
                    {t(lang, "setup.pocket")}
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
                    {t(lang, "setup.target")}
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

            <TemplatePicker prefs={prefs} onApply={(patch) => updateSettings(patch)} />

            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="text-lg font-bold">{t(lang, "setup.limits")}</h2>
              <p className="text-sm text-slate-600">{t(lang, "setup.limitsHint")}</p>
              <div className="mt-3 space-y-3">
                {CATEGORIES.map((category) => {
                  const spent = summary.byCategory.find((c) => c.category === category)?.amount ?? 0;
                  return (
                    <div key={category}>
                      <label className={labelClass} htmlFor={`limit-${category}`}>
                        {categoryLabel(category, lang)}{" "}
                        <span className="font-normal text-slate-500">
                          · {t(lang, "setup.spent", { amount: formatINR(spent) })}
                        </span>
                      </label>
                      <input
                        id={`limit-${category}`}
                        type="number"
                        inputMode="numeric"
                        min="0"
                        placeholder={t(lang, "setup.noLimit")}
                        value={data.settings.categoryLimits[category] ?? ""}
                        onChange={(e) => updateLimit("categoryLimits", category, e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="text-lg font-bold">{t(lang, "setup.weekly")}</h2>
              <p className="text-sm text-slate-600">{t(lang, "setup.weeklyHint")}</p>
              <div className="mt-3 space-y-3">
                {CATEGORIES.map((category) => (
                  <div key={category}>
                    <label className={labelClass} htmlFor={`weekly-${category}`}>
                      {categoryLabel(category, lang)}
                    </label>
                    <input
                      id={`weekly-${category}`}
                      type="number"
                      inputMode="numeric"
                      min="0"
                      placeholder={t(lang, "setup.noLimit")}
                      value={data.settings.weeklyLimits?.[category] ?? ""}
                      onChange={(e) => updateLimit("weeklyLimits", category, e.target.value)}
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>
            </section>

            <DisplaySettings prefs={prefs} onPrefsChange={changePrefs} />

            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="text-lg font-bold">{t(lang, "setup.data")}</h2>
              <div className="mt-3 space-y-2">
                <button type="button" onClick={loadSample} className={buttonSecondary}>
                  {t(lang, "setup.loadSample")}
                </button>
                <CsvTools expenses={data.expenses} prefs={prefs} onImport={importCsv} />
                <BackupTools data={data} summary={summary} prefs={prefs} onRestore={update} onToast={flash} />
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="w-full rounded-xl border-2 border-red-300 bg-red-50 px-4 py-3 font-semibold text-red-800 active:bg-red-100"
                  >
                    {t(lang, "setup.reset")}
                  </button>
                ) : (
                  <div className="rounded-xl border-2 border-red-300 bg-red-50 p-3">
                    <p className="font-semibold text-red-900">{t(lang, "setup.resetConfirm")}</p>
                    <p className="mt-1 text-sm text-red-800">{t(lang, "setup.resetWarning")}</p>
                    <div className="mt-3 flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={resetAll}
                        className="w-full rounded-xl bg-red-700 px-4 py-3 font-bold text-white active:bg-red-800"
                      >
                        {t(lang, "setup.resetYes")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3 font-semibold active:bg-slate-50"
                      >
                        {t(lang, "setup.cancel")}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </>
        ) : null}

        {tab === "about" ? <AboutContent prefs={prefs} /> : null}
      </main>

      <footer className="mt-6 text-center text-sm text-slate-500">{t(lang, "footer.note")}</footer>

      {/* Mobile: bottom tab bar. Desktop (md+): pill tab bar at the top of the page. */}
      <nav
        aria-label="Main tabs"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 backdrop-blur md:static md:order-first md:mb-5 md:rounded-2xl md:border md:p-1.5 md:shadow-sm"
      >
        <div className="mx-auto flex w-full max-w-6xl gap-1 md:justify-start">
          {(
            [
              { id: "home", label: "nav.home", icon: "home" },
              { id: "expenses", label: "nav.expenses", icon: "wallet" },
              { id: "settings", label: "nav.setup", icon: "settings" },
              { id: "about", label: "nav.about", icon: "info" },
            ] as { id: Tab; label: string; icon: IconName }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={tab === item.id ? "page" : undefined}
              onClick={() => setTab(item.id)}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl py-2.5 text-sm font-semibold transition-colors md:flex-none md:flex-row md:gap-2 md:px-5 ${
                tab === item.id
                  ? "text-emerald-700 md:bg-emerald-50 md:text-emerald-900"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon name={item.icon} size={22} className="md:hidden" />
              <Icon name={item.icon} size={18} className="hidden md:block" />
              {t(lang, item.label)}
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

      {showOnboarding ? <Onboarding prefs={prefs} onDone={dismissOnboarding} /> : null}
    </div>
  );
}

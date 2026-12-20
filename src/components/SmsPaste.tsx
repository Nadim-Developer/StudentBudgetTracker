"use client";

import { useState } from "react";
import type { Category } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { SAMPLE_SMS, parseSms, type ParsedSms } from "@/lib/smsParser";
import { todayISO } from "@/lib/dates";
import { t } from "@/lib/i18n";
import type { L10nProps } from "./l10n";

export interface SmsDraft extends ParsedSms {
  category: Category;
}

const inputClass =
  "w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2.5 text-base outline-none focus:border-emerald-600";
const labelClass = "mb-1 block text-sm font-semibold text-slate-700";

export function SmsPaste({
  prefs,
  onAdd,
}: { onAdd: (draft: SmsDraft) => void } & L10nProps) {
  const { lang } = prefs;
  const [message, setMessage] = useState("");
  const [parsed, setParsed] = useState<SmsDraft | null>(null);
  const [error, setError] = useState(false);

  const read = (text: string) => {
    const result = parseSms(text, todayISO());
    if (!result) {
      setParsed(null);
      setError(true);
      return;
    }
    setParsed({ ...result, category: result.suggestedCategory });
    setError(false);
  };

  const submit = () => {
    if (!parsed) return;
    onAdd(parsed);
    setMessage("");
    setParsed(null);
    setError(false);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-lg font-bold">{t(lang, "sms.title")}</h2>
      <p className="text-sm text-slate-600">{t(lang, "sms.hint")}</p>

      <label className={`${labelClass} mt-3`} htmlFor="sms-input">
        {t(lang, "sms.title")}
      </label>
      <textarea
        id="sms-input"
        rows={3}
        maxLength={500}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={t(lang, "sms.placeholder")}
        className={`${inputClass} min-h-24`}
        aria-describedby={error ? "sms-error" : undefined}
      />

      <div className="mt-2 flex flex-wrap gap-2">
        {SAMPLE_SMS.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => {
              setMessage(sample.message);
              read(sample.message);
            }}
            className="rounded-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium active:bg-slate-100"
          >
            {sample.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => read(message)}
        className="mt-3 w-full rounded-xl bg-slate-800 px-4 py-3 font-semibold text-white active:bg-slate-900"
      >
        {t(lang, "sms.parse")}
      </button>

      {error ? (
        <p id="sms-error" role="alert" className="mt-2 rounded-lg bg-red-50 p-2 text-sm font-medium text-red-700">
          {t(lang, "sms.error")}
        </p>
      ) : null}

      {parsed ? (
        <div className="mt-3 space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
          <p className="text-sm font-semibold text-emerald-900">
            {t(lang, "sms.amount")}: {parsed.amount} · {t(lang, "sms.merchant")}: {parsed.merchant} · {t(lang, "sms.date")}: {parsed.date}
          </p>
          <div>
            <label className={labelClass} htmlFor="sms-category">
              {t(lang, "sms.category")}
            </label>
            <select
              id="sms-category"
              value={parsed.category}
              onChange={(e) => setParsed({ ...parsed, category: e.target.value as Category })}
              className={inputClass}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={submit}
            className="w-full rounded-xl bg-emerald-700 px-4 py-3 font-bold text-white active:bg-emerald-800"
          >
            {t(lang, "sms.confirm")}
          </button>
        </div>
      ) : null}
    </section>
  );
}

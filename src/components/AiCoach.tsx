"use client";

import { useState } from "react";
import type { Category } from "@/lib/types";
import { toCoachSummary, type Summary } from "@/lib/summary";
import { answerQuestion, type RuleAnswer } from "@/lib/chat";
import { t } from "@/lib/i18n";
import type { L10nProps } from "./l10n";
import { Card, CardTitle } from "./Card";

interface CoachResponse {
  tips: { title: string; detail: string }[];
  mode: "ai" | "offline";
}

export function AiCoach({
  summary,
  categoryLimits,
  prefs,
}: { summary: Summary; categoryLimits: Partial<Record<Category, number>> } & L10nProps) {
  const { lang } = prefs;
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"ai" | "offline">("offline");
  const [answers, setAnswers] = useState<RuleAnswer[]>([]);

  const ask = async (event: React.FormEvent) => {
    event.preventDefault();
    const text = question.trim();
    if (!text) return;

    // Offline answer is computed immediately and shown no matter what.
    const local = answerQuestion(text, summary, categoryLimits);
    setAnswers((prev) => [local, ...prev].slice(0, 3));
    setQuestion("");
    setLoading(true);

    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 9000);
      const response = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          summary: toCoachSummary(summary),
          question: text,
          fallbackTips: [{ title: local.title, detail: local.detail }],
        }),
      });
      window.clearTimeout(timeout);
      const data = (await response.json()) as CoachResponse;
      if (data.mode === "ai" && Array.isArray(data.tips) && data.tips.length > 0) {
        setMode("ai");
        setAnswers((prev) => [data.tips[0], ...prev].slice(0, 3));
      } else {
        setMode("offline");
      }
    } catch {
      // Silent fallback: the offline answer is already on screen.
      setMode("offline");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <div className="flex items-start justify-between gap-2">
        <CardTitle hint={t(lang, "chat.hint")}>{t(lang, "chat.title")}</CardTitle>
        <span
          className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${
            mode === "ai" ? "bg-violet-100 text-violet-800" : "bg-slate-100 text-slate-700"
          }`}
        >
          {mode === "ai" ? t(lang, "tips.ai") : t(lang, "tips.offline")}
        </span>
      </div>
      <form onSubmit={ask} className="mt-3 flex flex-col gap-2">
        <label className="sr-only" htmlFor="coach-question">
          {t(lang, "chat.title")}
        </label>
        <input
          id="coach-question"
          type="text"
          maxLength={300}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={t(lang, "chat.placeholder")}
          className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2.5 text-base outline-none focus:border-emerald-600"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3 font-semibold active:bg-slate-50 disabled:opacity-50"
        >
          {loading ? t(lang, "chat.thinking") : t(lang, "chat.ask")}
        </button>
      </form>
      <ul aria-live="polite" className="mt-3 space-y-2">
        {answers.map((answer, index) => (
          <li key={`${answer.title}-${index}`} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="font-semibold">{answer.title}</p>
            <p className="mt-1 text-[15px] text-slate-700">{answer.detail}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}

"use client";

import { useState } from "react";
import type { Summary } from "@/lib/summary";
import { toCoachSummary } from "@/lib/summary";
import type { Tip } from "@/lib/tips";
import { Card, CardTitle } from "./Card";

interface CoachResponse {
  tips: { title: string; detail: string }[];
  mode: "ai" | "offline";
}

export function AiCoach({ summary, ruleTips }: { summary: Summary; ruleTips: Tip[] }) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CoachResponse | null>(null);

  const ask = async (event: React.FormEvent) => {
    event.preventDefault();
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
          question: question.trim(),
          fallbackTips: ruleTips.map((t) => ({ title: t.title, detail: t.detail })),
        }),
      });
      window.clearTimeout(timeout);
      const data = (await response.json()) as CoachResponse;
      if (Array.isArray(data.tips) && data.tips.length > 0) {
        setResult({ tips: data.tips, mode: data.mode === "ai" ? "ai" : "offline" });
      } else {
        setResult(null);
      }
    } catch {
      // Silent fallback: the rule-based tips above already cover the user.
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <div className="flex items-start justify-between gap-2">
        <CardTitle hint="Ask about your own numbers">Ask the coach</CardTitle>
        <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
          {result?.mode === "ai" ? "Smart tips (AI)" : "Smart tips (offline mode)"}
        </span>
      </div>
      <form onSubmit={ask} className="mt-3 flex flex-col gap-2">
        <label className="sr-only" htmlFor="coach-question">
          Your question
        </label>
        <input
          id="coach-question"
          type="text"
          maxLength={300}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Can I afford a Rs 500 movie this week?"
          className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2.5 text-base outline-none focus:border-emerald-600"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3 font-semibold active:bg-slate-50 disabled:opacity-50"
        >
          {loading ? "Thinking…" : "Ask"}
        </button>
      </form>
      {result ? (
        <ul className="mt-3 space-y-2">
          {result.tips.map((tip, index) => (
            <li key={`${tip.title}-${index}`} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="font-semibold">{tip.title}</p>
              <p className="mt-1 text-[15px] text-slate-700">{tip.detail}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </Card>
  );
}

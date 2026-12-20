"use client";

import { useState } from "react";
import { t } from "@/lib/i18n";
import type { L10nProps } from "./l10n";

/** 3-step first-time walkthrough. Shown once (dismissal is stored by the parent). */
export function Onboarding({ prefs, onDone }: { onDone: () => void } & L10nProps) {
  const { lang } = prefs;
  const [step, setStep] = useState(0);
  const steps = [
    { title: t(lang, "onboarding.step1Title"), body: t(lang, "onboarding.step1Body") },
    { title: t(lang, "onboarding.step2Title"), body: t(lang, "onboarding.step2Body") },
    { title: t(lang, "onboarding.step3Title"), body: t(lang, "onboarding.step3Body") },
  ];
  const current = steps[step];
  const last = step === steps.length - 1;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="onboarding-title">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
        <p className="text-sm font-semibold text-emerald-700">
          {t(lang, "onboarding.title")} {step + 1}/{steps.length}
        </p>
        <h2 id="onboarding-title" className="mt-1 text-xl font-extrabold">
          {current.title}
        </h2>
        <p className="mt-2 text-[15px] text-slate-700">{current.body}</p>
        <div aria-hidden className="mt-4 flex gap-1.5">
          {steps.map((_, index) => (
            <span
              key={index}
              className={`h-1.5 flex-1 rounded-full ${index <= step ? "bg-emerald-600" : "bg-slate-200"}`}
            />
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={onDone} className="rounded-xl px-4 py-3 font-semibold text-slate-600">
            {t(lang, "onboarding.skip")}
          </button>
          <button
            type="button"
            onClick={() => (last ? onDone() : setStep(step + 1))}
            className="flex-1 rounded-xl bg-emerald-700 px-4 py-3 font-bold text-white active:bg-emerald-800"
          >
            {last ? t(lang, "onboarding.done") : t(lang, "onboarding.next")}
          </button>
        </div>
      </div>
    </div>
  );
}

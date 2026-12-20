"use client";

import { TEMPLATES } from "@/lib/template";
import type { Settings } from "@/lib/types";
import { t } from "@/lib/i18n";
import type { L10nProps } from "./l10n";

export function TemplatePicker({
  prefs,
  onApply,
}: { onApply: (patch: Pick<Settings, "pocketMoney" | "savingsTarget" | "categoryLimits">) => void } & L10nProps) {
  const { lang } = prefs;
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-lg font-bold">{t(lang, "template.title")}</h2>
      <p className="text-sm text-slate-600">{t(lang, "template.hint")}</p>
      <p className="mt-1 text-xs font-medium text-amber-800">{t(lang, "template.warning")}</p>
      <ul className="mt-3 space-y-2">
        {TEMPLATES.map((template) => (
          <li key={template.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
            <div>
              <p className="font-semibold">{template.name}</p>
              <p className="text-sm text-slate-600">
                ₹{template.pocketMoney} · goal ₹{template.savingsTarget}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onApply({
                  pocketMoney: template.pocketMoney,
                  savingsTarget: template.savingsTarget,
                  categoryLimits: Object.fromEntries(
                    Object.entries(template.shares).map(([c, share]) => [c, Math.round(template.pocketMoney * share)]),
                  ),
                })
              }
              className="shrink-0 rounded-xl bg-slate-800 px-4 py-2.5 font-semibold text-white"
            >
              {t(lang, "template.apply")}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

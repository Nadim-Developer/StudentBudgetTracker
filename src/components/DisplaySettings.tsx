"use client";

import { LANG_LABELS, t, type Lang } from "@/lib/i18n";
import type { Preferences } from "@/lib/prefs";
import type { L10nProps } from "./l10n";

function Toggle({
  id,
  label,
  on,
  onChange,
  onLabel,
  offLabel,
}: {
  id: string;
  label: string;
  on: boolean;
  onChange: () => void;
  onLabel: string;
  offLabel: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <span id={`${id}-label`} className="font-semibold">
        {label}
      </span>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={`${id}-label`}
        onClick={onChange}
        className={`min-w-24 rounded-full px-4 py-2.5 text-sm font-bold ${
          on ? "bg-emerald-700 text-white" : "bg-slate-200 text-slate-700"
        }`}
      >
        {on ? onLabel : offLabel}
      </button>
    </div>
  );
}

export function DisplaySettings({ prefs, onPrefsChange }: L10nProps & { onPrefsChange: (p: Preferences) => void }) {
  const { lang } = prefs;
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-lg font-bold">{t(lang, "prefs.title")}</h2>
      <div className="mt-2">
        <p id="lang-label" className="font-semibold">
          {t(lang, "prefs.language")}
        </p>
        <div role="group" aria-labelledby="lang-label" className="mt-2 grid grid-cols-2 gap-2">
          {(["en", "hi"] as Lang[]).map((code) => (
            <button
              key={code}
              type="button"
              aria-pressed={lang === code}
              onClick={() => onPrefsChange({ ...prefs, lang: code })}
              className={`rounded-xl border-2 px-4 py-3 font-semibold ${
                lang === code ? "border-emerald-700 bg-emerald-50 text-emerald-900" : "border-slate-300 bg-white"
              }`}
            >
              {LANG_LABELS[code]}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 divide-y divide-slate-100">
        <Toggle
          id="large-text"
          label={t(lang, "prefs.largeText")}
          on={prefs.largeText}
          onLabel={t(lang, "prefs.on")}
          offLabel={t(lang, "prefs.off")}
          onChange={() => onPrefsChange({ ...prefs, largeText: !prefs.largeText })}
        />
        <Toggle
          id="high-contrast"
          label={t(lang, "prefs.highContrast")}
          on={prefs.highContrast}
          onLabel={t(lang, "prefs.on")}
          offLabel={t(lang, "prefs.off")}
          onChange={() => onPrefsChange({ ...prefs, highContrast: !prefs.highContrast })}
        />
        <Toggle
          id="dark-mode"
          label={t(lang, "prefs.dark")}
          on={prefs.darkMode}
          onLabel={t(lang, "prefs.on")}
          offLabel={t(lang, "prefs.off")}
          onChange={() => onPrefsChange({ ...prefs, darkMode: !prefs.darkMode })}
        />
      </div>
    </section>
  );
}

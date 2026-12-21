import type { StreakResult } from "@/lib/streaks";
import { formatINR } from "@/lib/money";
import { t } from "@/lib/i18n";
import type { L10nProps } from "./l10n";
import { Section } from "./Section";
import { Icon } from "./Icon";

export function StreakCard({ result, prefs }: { result: StreakResult } & L10nProps) {
  const { lang } = prefs;
  return (
    <Section title={t(lang, "streaks.title")} hint={t(lang, "streaks.hint")} icon="flame">
      <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
        <span
          aria-hidden
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
            result.streak >= 3 ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-600"
          }`}
        >
          <Icon name="flame" size={24} />
        </span>
        <div>
          <p className="text-xl font-extrabold">{t(lang, "streaks.count", { days: result.streak })}</p>
          <p className="text-sm text-slate-600">{t(lang, "streaks.dailySafe", { amount: formatINR(result.dailySafe) })}</p>
        </div>
      </div>
      <ul className="mt-3 flex flex-wrap gap-2">
        {result.badges.map((badge) => (
          <li
            key={badge.id}
            className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${
              badge.earned
                ? "border-emerald-300 bg-emerald-100 text-emerald-900"
                : "border-slate-200 bg-white text-slate-500"
            }`}
          >
            {badge.earned ? "★ " : "☆ "}
            {badge.id === "three-day"
              ? t(lang, "streaks.count", { days: 3 })
              : badge.id === "seven-day"
                ? t(lang, "streaks.count", { days: 7 })
                : badge.label}
            <span className="ml-1 text-xs font-normal">
              {badge.earned ? t(lang, "streaks.earned") : t(lang, "streaks.locked")}
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

import type { Tip } from "@/lib/tips";
import { t } from "@/lib/i18n";
import type { L10nProps } from "./l10n";
import { Card, CardTitle } from "./Card";
import { TONE_CLASSES } from "./tone";

export function CoachTips({
  tips,
  source,
  onAskPlan,
  prefs,
}: {
  tips: Tip[];
  source: "rules" | "ai";
  onAskPlan?: () => void;
} & L10nProps) {
  const { lang } = prefs;
  return (
    <Card>
      <div className="flex items-start justify-between gap-2">
        <CardTitle hint={t(lang, "tips.hint")}>{t(lang, "tips.title")}</CardTitle>
        <span
          className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${
            source === "ai" ? "bg-violet-100 text-violet-800" : "bg-slate-100 text-slate-700"
          }`}
        >
          {source === "ai" ? t(lang, "tips.ai") : t(lang, "tips.offline")}
        </span>
      </div>
      <ul className="mt-3 space-y-3">
        {tips.map((tip) => (
          <li key={tip.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="flex items-center gap-2 font-semibold">
              <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${TONE_CLASSES[tip.tone].dot}`} />
              {tip.title}
            </p>
            <p className="mt-1 text-[15px] text-slate-700">{tip.detail}</p>
          </li>
        ))}
      </ul>
      {onAskPlan ? (
        <button
          type="button"
          onClick={onAskPlan}
          className="mt-3 w-full rounded-xl border-2 border-emerald-700 px-4 py-3 font-semibold text-emerald-800 active:bg-emerald-50"
        >
          {t(lang, "tips.askPlan")}
        </button>
      ) : null}
    </Card>
  );
}

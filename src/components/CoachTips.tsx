import type { Tip } from "@/lib/tips";
import { t } from "@/lib/i18n";
import type { L10nProps } from "./l10n";
import { Section } from "./Section";
import { BUTTON } from "./ui";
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
    <Section
      title={t(lang, "tips.title")}
      hint={t(lang, "tips.hint")}
      icon="sparkle"
      action={
        <span
          className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${
            source === "ai" ? "bg-violet-100 text-violet-800" : "bg-slate-100 text-slate-700"
          }`}
        >
          {source === "ai" ? t(lang, "tips.ai") : t(lang, "tips.offline")}
        </span>
      }
    >
      <ul className="space-y-3">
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
        <button type="button" onClick={onAskPlan} className={`${BUTTON.secondary} mt-3 border-emerald-700 text-emerald-800`}>
          {t(lang, "tips.askPlan")}
        </button>
      ) : null}
    </Section>
  );
}

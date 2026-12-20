import type { BudgetAlert } from "@/lib/alerts";
import type { Lang } from "@/lib/i18n";

const SUFFIX = {
  over: { en: " Slow down for the rest of the month.", hi: " महीने के बाकी दिनों में खर्च कम करें।" },
  warning: { en: " Plan the rest of the month carefully.", hi: " महीने के बाकी दिन सोच-समझ कर खर्च करें।" },
} as const;

export function AlertsBanner({ alerts, lang = "en" }: { alerts: BudgetAlert[]; lang?: Lang }) {
  if (alerts.length === 0) return null;
  return (
    <div role="status" aria-live="polite" className="space-y-2">
      {alerts.map((alert) => {
        const over = alert.level === "over";
        return (
          <div
            key={alert.id}
            className={`flex items-start gap-3 rounded-xl border p-3 text-[15px] font-medium ${
              over ? "border-red-300 bg-red-50 text-red-900" : "border-amber-300 bg-amber-50 text-amber-900"
            }`}
          >
            <span aria-hidden className="mt-0.5 text-lg leading-none">
              !
            </span>
            <p>
              <span className="sr-only">{over ? (lang === "hi" ? "बजट से ऊपर: " : "Over budget: ") : lang === "hi" ? "चेतावनी: " : "Warning: "}</span>
              {alert.message}
              {SUFFIX[over ? "over" : "warning"][lang]}
            </p>
          </div>
        );
      })}
    </div>
  );
}

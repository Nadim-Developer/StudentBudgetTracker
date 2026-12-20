import type { BudgetAlert } from "@/lib/alerts";

export function AlertsBanner({ alerts }: { alerts: BudgetAlert[] }) {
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
              {over ? "!" : "!"}
            </span>
            <p>
              <span className="sr-only">{over ? "Over budget: " : "Warning: "}</span>
              {alert.message}
              {over ? " Slow down for the rest of the month." : " Plan the rest of the month carefully."}
            </p>
          </div>
        );
      })}
    </div>
  );
}

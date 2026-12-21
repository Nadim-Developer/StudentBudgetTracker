import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

/** A titled page section with a consistent header and optional action. */
export function Section({
  title,
  hint,
  icon,
  action,
  children,
  className = "",
}: {
  title: string;
  hint?: string;
  icon?: IconName;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5 ${className}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-lg font-bold leading-tight">
            {icon ? <Icon name={icon} size={18} className="shrink-0 text-emerald-700" /> : null}
            {title}
          </h2>
          {hint ? <p className="mt-0.5 text-sm text-slate-600">{hint}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

const TONES = {
  green: "border-emerald-200 bg-emerald-50 text-emerald-900",
  amber: "border-amber-200 bg-amber-50 text-amber-900",
  red: "border-red-200 bg-red-50 text-red-900",
  neutral: "border-slate-200 bg-white text-slate-900",
} as const;

/** A compact key number, used in the dashboard top row. */
export function StatTile({
  label,
  value,
  hint,
  tone = "neutral",
  icon,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: keyof typeof TONES;
  icon?: IconName;
}) {
  return (
    <div className={`rounded-xl border p-3 ${TONES[tone]}`}>
      <p className="flex items-center gap-1.5 text-sm font-medium opacity-80">
        {icon ? <Icon name={icon} size={15} /> : null}
        {label}
      </p>
      <p className="mt-1 text-stat font-extrabold leading-tight">{value}</p>
      {hint ? <p className="mt-0.5 text-sm opacity-80">{hint}</p> : null}
    </div>
  );
}

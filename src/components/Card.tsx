import type { ReactNode } from "react";

const TONES = {
  green: "border-emerald-200 bg-emerald-50 text-emerald-900",
  amber: "border-amber-200 bg-amber-50 text-amber-900",
  red: "border-red-200 bg-red-50 text-red-900",
  neutral: "border-slate-200 bg-white text-slate-900",
} as const;

export type CardTone = keyof typeof TONES;

export function Card({
  children,
  tone = "neutral",
  className = "",
}: {
  children: ReactNode;
  tone?: CardTone;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border p-4 shadow-sm ${TONES[tone]} ${className}`}>
      {children}
    </section>
  );
}

export function CardTitle({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <h2 className="text-lg font-bold leading-tight">
      {children}
      {hint ? <span className="block text-sm font-normal opacity-70">{hint}</span> : null}
    </h2>
  );
}

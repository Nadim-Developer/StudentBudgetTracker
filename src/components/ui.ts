/** Shared class strings so buttons and cards look identical everywhere. */

export const BUTTON = {
  primary:
    "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-base font-bold text-white transition-colors hover:bg-emerald-800 active:bg-emerald-900 disabled:opacity-50 disabled:hover:bg-emerald-700",
  secondary:
    "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-base font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:bg-slate-100 disabled:opacity-50",
  danger:
    "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-red-300 bg-red-50 px-4 py-3 font-semibold text-red-800 transition-colors hover:bg-red-100 active:bg-red-200",
  dangerSolid:
    "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-red-700 px-4 py-3 font-bold text-white transition-colors hover:bg-red-800",
  ghost:
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold text-slate-600 transition-colors hover:bg-slate-100",
  icon:
    "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-50",
  iconDanger:
    "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-700 transition-colors hover:bg-red-100",
  chip:
    "inline-flex min-h-12 items-center rounded-full border border-emerald-300 bg-emerald-50 px-4 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-100",
} as const;

export const INPUT =
  "w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2.5 text-base outline-none transition-colors focus:border-emerald-600";

export const LABEL = "mb-1 block text-sm font-semibold text-slate-700";

export const CARD = "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5";

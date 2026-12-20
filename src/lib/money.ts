/** Rupee formatter. Whole rupees by default, Indian digit grouping (en-IN). */
export function formatINR(amount: number, fractionDigits = 0): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(safe);
}

/** Rounds to whole rupees, half away from zero. */
export function roundRupees(amount: number): number {
  return Math.round(amount);
}

/** Clamps a percentage to 0..100 for progress bars. */
export function clampPercent(percent: number): number {
  if (!Number.isFinite(percent)) return 0;
  return Math.min(100, Math.max(0, percent));
}

/** Parses a money input string; returns null when it is not a valid non-negative number. */
export function parseMoney(input: string): number | null {
  const trimmed = input.trim();
  if (trimmed === "") return null;
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value < 0) return null;
  return value;
}

export type Tone = "green" | "amber" | "red";

/** Green under 80%, amber from 80%, red from 100%. */
export function toneForPercent(percent: number): Tone {
  if (percent >= 100) return "red";
  if (percent >= 80) return "amber";
  return "green";
}

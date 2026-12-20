/** Local-date helpers. All dates are ISO calendar days (yyyy-mm-dd), no times, no time zones. */

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Parses yyyy-mm-dd into a local Date at midnight. Returns null for bad input. */
export function fromISODate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [, y, m, d] = match;
  const date = new Date(Number(y), Number(m) - 1, Number(d));
  if (
    date.getFullYear() !== Number(y) ||
    date.getMonth() !== Number(m) - 1 ||
    date.getDate() !== Number(d)
  ) {
    return null;
  }
  return date;
}

export function isValidISODate(value: string): boolean {
  return fromISODate(value) !== null;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

/** Days left in the month, today included (>= 1). */
export function daysLeftInMonth(today: Date = new Date()): number {
  return daysInMonth(today.getFullYear(), today.getMonth()) - today.getDate() + 1;
}

/** First and last ISO day of the month containing `day`. */
export function monthRange(day: string): { start: string; end: string } {
  const date = fromISODate(day) ?? new Date();
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  return { start: toISODate(start), end: toISODate(end) };
}

/** 1-based day of the month for an ISO date. */
export function dayOfMonth(day: string): number {
  const date = fromISODate(day);
  return date ? date.getDate() : 1;
}

/** Human label like "20 Dec 2026". */
export function formatDate(day: string): string {
  const date = fromISODate(day);
  if (!date) return day;
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

import type { Lang } from "./i18n";

export interface Preferences {
  lang: Lang;
  largeText: boolean;
  highContrast: boolean;
  darkMode: boolean;
}

export const DEFAULT_PREFERENCES: Preferences = { lang: "en", largeText: false, highContrast: false, darkMode: false };

const PREFS_KEY = "student-budget-coach:prefs";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function sanitizePreferences(raw: unknown): Preferences {
  if (!isRecord(raw)) return { ...DEFAULT_PREFERENCES };
  return {
    lang: raw.lang === "hi" ? "hi" : "en",
    largeText: raw.largeText === true,
    highContrast: raw.highContrast === true,
    darkMode: raw.darkMode === true,
  };
}

export function loadPreferences(): Preferences {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    return raw ? sanitizePreferences(JSON.parse(raw)) : { ...DEFAULT_PREFERENCES };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(prefs: Preferences): void {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Preferences simply won't persist; the app still works.
  }
}

/** Applies display preferences to the <html> element via data attributes. */
export function applyPreferences(prefs: Preferences): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.largeText = prefs.largeText ? "true" : "false";
  root.dataset.highContrast = prefs.highContrast ? "true" : "false";
  root.dataset.darkMode = prefs.darkMode ? "true" : "false";
  root.lang = prefs.lang === "hi" ? "hi-IN" : "en-IN";
}
